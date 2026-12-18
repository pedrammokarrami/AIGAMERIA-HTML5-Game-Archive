#define _POSIX_C_SOURCE 200809L
#include <dlfcn.h>
#include <errno.h>
#include <stdbool.h>
#include <stdarg.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <time.h>
#include <unistd.h>

#define MAX_PATH_LEN 4096
#define MAX_GAME_BYTES (64u * 1024u * 1024u)
#define MAX_STATE_BYTES (64u * 1024u * 1024u)
#define MAX_FRAMES_PER_RUN 600

struct retro_game_info {
    const char *path;
    const void *data;
    size_t size;
    const char *meta;
};

struct retro_system_info {
    const char *library_name;
    const char *library_version;
    const char *valid_extensions;
    bool need_fullpath;
    bool block_extract;
};

struct retro_game_geometry {
    unsigned base_width;
    unsigned base_height;
    unsigned max_width;
    unsigned max_height;
    float aspect_ratio;
};

struct retro_system_timing {
    double fps;
    double sample_rate;
};

struct retro_system_av_info {
    struct retro_game_geometry geometry;
    struct retro_system_timing timing;
};

enum retro_pixel_format {
    RETRO_PIXEL_FORMAT_0RGB1555 = 0,
    RETRO_PIXEL_FORMAT_XRGB8888 = 1,
    RETRO_PIXEL_FORMAT_RGB565 = 2
};

struct retro_variable {
    const char *key;
    const char *value;
};

struct retro_log_callback;

typedef void (*retro_log_printf_t)(int level, const char *fmt, ...);
struct retro_log_callback {
    retro_log_printf_t log;
};

typedef bool (*env_cb_t)(unsigned cmd, void *data);
typedef void (*video_refresh_cb_t)(const void *data, unsigned width, unsigned height, size_t pitch);
typedef void (*audio_sample_cb_t)(int16_t left, int16_t right);
typedef size_t (*audio_sample_batch_cb_t)(const int16_t *data, size_t frames);
typedef void (*input_poll_cb_t)(void);
typedef int16_t (*input_state_cb_t)(unsigned port, unsigned device, unsigned index, unsigned id);

struct retro_api {
    unsigned (*api_version)(void);
    void (*init)(void);
    void (*deinit)(void);
    void (*get_system_info)(struct retro_system_info *info);
    void (*get_system_av_info)(struct retro_system_av_info *info);
    void (*set_environment)(env_cb_t cb);
    void (*set_video_refresh)(video_refresh_cb_t cb);
    void (*set_audio_sample)(audio_sample_cb_t cb);
    void (*set_audio_sample_batch)(audio_sample_batch_cb_t cb);
    void (*set_input_poll)(input_poll_cb_t cb);
    void (*set_input_state)(input_state_cb_t cb);
    void (*set_controller_port_device)(unsigned port, unsigned device);
    void (*reset)(void);
    void (*run)(void);
    bool (*load_game)(const struct retro_game_info *game);
    void (*unload_game)(void);
    size_t (*serialize_size)(void);
    bool (*serialize)(void *data, size_t size);
    bool (*unserialize)(const void *data, size_t size);
    void *(*get_memory_data)(unsigned id);
    size_t (*get_memory_size)(unsigned id);
};

static void *g_handle = NULL;
static struct retro_api g_api;
static bool g_core_inited = false;
static bool g_loaded = false;
static bool g_paused = false;
static bool g_running = false;
static bool g_stopped = false;
static bool g_shutdown_requested = false;

static char g_system_dir[MAX_PATH_LEN] = ".";
static char g_save_dir[MAX_PATH_LEN] = ".";
static char g_core_assets_dir[MAX_PATH_LEN] = ".";
static char g_rom_path[MAX_PATH_LEN] = "";
static char g_library_name[256] = "UNKNOWN";
static char g_library_version[256] = "UNKNOWN";
static char g_valid_extensions[512] = "";
static bool g_need_fullpath = false;
static bool g_block_extract = false;

static unsigned g_width = 0;
static unsigned g_height = 0;
static size_t g_pitch = 0;
static enum retro_pixel_format g_pixel_format = RETRO_PIXEL_FORMAT_0RGB1555;
static struct retro_system_av_info g_av_info;
static bool g_have_av_info = false;

static uint64_t g_run_frames = 0;
static uint64_t g_video_frames = 0;
static uint64_t g_audio_frames = 0;
static uint64_t g_reset_count = 0;
static uint64_t g_save_count = 0;
static uint64_t g_load_state_count = 0;
static uint64_t g_input_poll_count = 0;
static int16_t g_input_state[2][8][16];

static void json_write_string(FILE *out, const char *value) {
    fputc('"', out);
    if (value) {
        for (const unsigned char *p = (const unsigned char *)value; *p; p++) {
            switch (*p) {
                case '"': fputs("\\\"", out); break;
                case '\\': fputs("\\\\", out); break;
                case '\b': fputs("\\b", out); break;
                case '\f': fputs("\\f", out); break;
                case '\n': fputs("\\n", out); break;
                case '\r': fputs("\\r", out); break;
                case '\t': fputs("\\t", out); break;
                default:
                    if (*p < 0x20) fprintf(out, "\\u%04x", *p);
                    else fputc(*p, out);
            }
        }
    }
    fputc('"', out);
}

static void emit_error(const char *code, const char *message) {
    printf("{\"ok\":false,\"error\":{\"code\":");
    json_write_string(stdout, code);
    fputs(",\"message\":", stdout);
    json_write_string(stdout, message);
    fputs("}}\n", stdout);
    fflush(stdout);
}

static void log_cb(int level, const char *fmt, ...) {
    static const char *names[] = {"DEBUG", "INFO", "WARN", "ERROR"};
    const char *name = (level >= 0 && level <= 3) ? names[level] : "LOG";
    fprintf(stderr, "[core:%s] ", name);
    va_list args;
    va_start(args, fmt);
    vfprintf(stderr, fmt ? fmt : "", args);
    va_end(args);
    if (!fmt || !strchr(fmt, '\n')) fputc('\n', stderr);
    fflush(stderr);
}

static bool env_cb(unsigned cmd, void *data) {
    switch (cmd) {
        case 1: /* SET_ROTATION */
            return true;
        case 2: /* GET_OVERSCAN */
            if (data) *(bool *)data = false;
            return true;
        case 3: /* GET_CAN_DUPE */
            if (data) *(bool *)data = true;
            return true;
        case 6: /* SET_MESSAGE */
            return true;
        case 7: /* SHUTDOWN */
            g_shutdown_requested = true;
            return true;
        case 8: /* SET_PERFORMANCE_LEVEL */
            return true;
        case 9: /* GET_SYSTEM_DIRECTORY */
            if (data) *(const char **)data = g_system_dir;
            return true;
        case 10: { /* SET_PIXEL_FORMAT */
            if (!data) return false;
            enum retro_pixel_format fmt = *(const enum retro_pixel_format *)data;
            if (fmt < RETRO_PIXEL_FORMAT_0RGB1555 || fmt > RETRO_PIXEL_FORMAT_RGB565) return false;
            g_pixel_format = fmt;
            return true;
        }
        case 11: /* SET_INPUT_DESCRIPTORS */
            return true;
        case 15: /* GET_VARIABLE */
            return false;
        case 16: /* SET_VARIABLES */
            return true;
        case 17: /* GET_VARIABLE_UPDATE */
            if (data) *(bool *)data = false;
            return true;
        case 18: /* SET_SUPPORT_NO_GAME */
            return true;
        case 27: /* GET_LOG_INTERFACE */
            if (!data) return false;
            ((struct retro_log_callback *)data)->log = log_cb;
            return true;
        case 30: /* GET_CORE_ASSETS_DIRECTORY */
            if (data) *(const char **)data = g_core_assets_dir;
            return true;
        case 31: /* GET_SAVE_DIRECTORY */
            if (data) *(const char **)data = g_save_dir;
            return true;
        case 35: /* SET_CONTROLLER_INFO */
            return true;
        default:
            return false;
    }
}

static void video_refresh_cb(const void *data, unsigned width, unsigned height, size_t pitch) {
    if (width > 0) g_width = width;
    if (height > 0) g_height = height;
    if (pitch > 0) g_pitch = pitch;
    if (data) {
        g_video_frames += 1;
    }
}

static void audio_sample_cb(int16_t left, int16_t right) {
    (void)left;
    (void)right;
    g_audio_frames += 1;
}

static size_t audio_sample_batch_cb(const int16_t *data, size_t frames) {
    (void)data;
    g_audio_frames += frames;
    return frames;
}

static void input_poll_cb(void) {
    g_input_poll_count += 1;
}

static int16_t input_state_cb(unsigned port, unsigned device, unsigned index, unsigned id) {
    (void)device;
    if (port < 2 && index < 8 && id < 16) {
        return g_input_state[port][index][id];
    }
    return 0;
}

static void clear_api(void) {
    memset(&g_api, 0, sizeof(g_api));
}

static bool load_symbol(const char *name, void **slot, bool required) {
    dlerror();
    void *value = dlsym(g_handle, name);
    const char *error = dlerror();
    if (error || (!value && required)) {
        if (required) {
            fprintf(stderr, "[libretro-host] missing required symbol %s: %s\n", name, error ? error : "null");
            return false;
        }
        return true;
    }
    *slot = value;
    return true;
}

static bool resolve_core_symbols(void) {
    clear_api();
#define LOAD_REQUIRED(field, name) \
    do { \
        if (!load_symbol(name, (void **)(&g_api.field), true)) return false; \
    } while (0)
#define LOAD_OPTIONAL(field, name) \
    do { \
        if (!load_symbol(name, (void **)(&g_api.field), false)) return false; \
    } while (0)

    LOAD_REQUIRED(api_version, "retro_api_version");
    LOAD_REQUIRED(init, "retro_init");
    LOAD_REQUIRED(deinit, "retro_deinit");
    LOAD_REQUIRED(get_system_info, "retro_get_system_info");
    LOAD_REQUIRED(get_system_av_info, "retro_get_system_av_info");
    LOAD_REQUIRED(set_environment, "retro_set_environment");
    LOAD_REQUIRED(set_video_refresh, "retro_set_video_refresh");
    LOAD_REQUIRED(set_audio_sample, "retro_set_audio_sample");
    LOAD_REQUIRED(set_audio_sample_batch, "retro_set_audio_sample_batch");
    LOAD_REQUIRED(set_input_poll, "retro_set_input_poll");
    LOAD_REQUIRED(set_input_state, "retro_set_input_state");
    LOAD_REQUIRED(run, "retro_run");
    LOAD_REQUIRED(load_game, "retro_load_game");
    LOAD_REQUIRED(unload_game, "retro_unload_game");
    LOAD_OPTIONAL(set_controller_port_device, "retro_set_controller_port_device");
    LOAD_OPTIONAL(reset, "retro_reset");
    LOAD_OPTIONAL(serialize_size, "retro_serialize_size");
    LOAD_OPTIONAL(serialize, "retro_serialize");
    LOAD_OPTIONAL(unserialize, "retro_unserialize");
    LOAD_OPTIONAL(get_memory_data, "retro_get_memory_data");
    LOAD_OPTIONAL(get_memory_size, "retro_get_memory_size");
#undef LOAD_REQUIRED
#undef LOAD_OPTIONAL
    return true;
}

static unsigned char *read_file_bytes(const char *path, size_t *size_out, size_t max_bytes) {
    *size_out = 0;
    if (!path || !path[0]) return NULL;
    FILE *file = fopen(path, "rb");
    if (!file) return NULL;
    if (fseek(file, 0, SEEK_END) != 0) {
        fclose(file);
        return NULL;
    }
    long length = ftell(file);
    if (length < 0 || (size_t)length > max_bytes) {
        fclose(file);
        errno = EFBIG;
        return NULL;
    }
    if (fseek(file, 0, SEEK_SET) != 0) {
        fclose(file);
        return NULL;
    }
    unsigned char *buffer = malloc((size_t)length > 0 ? (size_t)length : 1);
    if (!buffer) {
        fclose(file);
        return NULL;
    }
    size_t read = length > 0 ? fread(buffer, 1, (size_t)length, file) : 0;
    fclose(file);
    if (read != (size_t)length) {
        free(buffer);
        return NULL;
    }
    *size_out = (size_t)length;
    return buffer;
}

static const char *pixel_format_name(void) {
    switch (g_pixel_format) {
        case RETRO_PIXEL_FORMAT_XRGB8888: return "XRGB8888";
        case RETRO_PIXEL_FORMAT_RGB565: return "RGB565";
        default: return "0RGB1555";
    }
}

static const char *host_state_name(void) {
    if (!g_loaded) return "unloaded";
    if (g_paused) return "paused";
    if (g_stopped) return "stopped";
    if (g_running) return "running";
    return "ready";
}

static void print_capabilities_object(void) {
    bool save_supported = (g_api.serialize_size && g_api.serialize && g_api.unserialize) ? true : false;
    bool reset_supported = g_api.reset ? true : false;
    bool memory_access = (g_api.get_memory_data && g_api.get_memory_size) ? true : false;
    printf("{\"ok\":true,\"op\":\"capabilities\",\"adapter\":\"libretro-native-host\",\"api_version\":%u,\"library_name\":",
           g_api.api_version ? g_api.api_version() : 0);
    json_write_string(stdout, g_library_name);
    fputs(",\"library_version\":", stdout);
    json_write_string(stdout, g_library_version);
    fputs(",\"valid_extensions\":", stdout);
    json_write_string(stdout, g_valid_extensions);
    printf(",\"need_fullpath\":%s,\"block_extract\":%s,\"loaded\":%s,\"state\":",
           g_need_fullpath ? "true" : "false",
           g_block_extract ? "true" : "false",
           g_loaded ? "true" : "false");
    json_write_string(stdout, host_state_name());
    printf(",\"video_format\":", stdout);
    json_write_string(stdout, pixel_format_name());
    fputs(",\"operations\":{", stdout);
    fputs("\"initialize\":true,\"configure\":true,\"loadGame\":true,\"start\":true,\"pause\":true,", stdout);
    printf("\"resume\":true,\"stop\":true,\"reset\":%s,\"saveState\":%s,\"loadState\":%s,",
           reset_supported ? "true" : "false",
           save_supported ? "true" : "false",
           save_supported ? "true" : "false");
    printf("\"getStatus\":true,\"getCapabilities\":true,\"shutdown\":true,\"inputEvents\":true},\"save_state_supported\":%s,\"reset_supported\":%s,\"memory_access_supported\":%s,\"serialized_size\":%zu,\"input_supported\":true,\"video_callback\":true,\"audio_callback\":true}\n",
           save_supported ? "true" : "false",
           reset_supported ? "true" : "false",
           memory_access ? "true" : "false",
           (save_supported && g_loaded) ? g_api.serialize_size() : 0);
    fflush(stdout);
}

static void print_status_object(void) {
    size_t save_ram = 0;
    size_t system_ram = 0;
    size_t video_ram = 0;
    if (g_loaded && g_api.get_memory_size) {
        save_ram = g_api.get_memory_size(0);
        system_ram = g_api.get_memory_size(2);
        video_ram = g_api.get_memory_size(3);
    }
    printf("{\"ok\":true,\"op\":\"status\",\"loaded\":%s,\"state\":", g_loaded ? "true" : "false");
    json_write_string(stdout, host_state_name());
    printf(",\"paused\":%s,\"running\":%s,\"stopped\":%s,\"frames_executed\":%llu,\"video_frames\":%llu,\"audio_frames\":%llu,\"input_polls\":%llu,\"resets\":%llu,\"save_states_written\":%llu,\"save_states_loaded\":%llu,\"width\":%u,\"height\":%u,\"pitch\":%zu,\"video_format\":",
           g_paused ? "true" : "false",
           g_running ? "true" : "false",
           g_stopped ? "true" : "false",
           (unsigned long long)g_run_frames,
           (unsigned long long)g_video_frames,
           (unsigned long long)g_audio_frames,
           (unsigned long long)g_input_poll_count,
           (unsigned long long)g_reset_count,
           (unsigned long long)g_save_count,
           (unsigned long long)g_load_state_count,
           g_width,
           g_height,
           g_pitch);
    json_write_string(stdout, pixel_format_name());
    printf(",\"serialize_size\":%zu,\"system_ram_bytes\":%zu,\"save_ram_bytes\":%zu,\"video_ram_bytes\":%zu,\"fps\":%.6f,\"sample_rate\":%.3f}\n",
           (g_loaded && g_api.serialize_size) ? g_api.serialize_size() : 0,
           system_ram,
           save_ram,
           video_ram,
           g_have_av_info ? g_av_info.timing.fps : 0.0,
           g_have_av_info ? g_av_info.timing.sample_rate : 0.0);
    fflush(stdout);
}

static bool run_frames(unsigned frames, uint64_t *duration_ms_out) {
    struct timespec start_ts;
    struct timespec end_ts;
    clock_gettime(CLOCK_MONOTONIC, &start_ts);
    for (unsigned i = 0; i < frames; i++) {
        if (g_paused || g_stopped) break;
        input_poll_cb();
        g_run_frames += 1;
        if (g_api.run) g_api.run();
        if (g_shutdown_requested) break;
    }
    clock_gettime(CLOCK_MONOTONIC, &end_ts);
    long long elapsed_ms = (long long)(end_ts.tv_sec - start_ts.tv_sec) * 1000LL
        + (long long)(end_ts.tv_nsec - start_ts.tv_nsec) / 1000000LL;
    if (elapsed_ms < 0) elapsed_ms = 0;
    if (duration_ms_out) *duration_ms_out = (uint64_t)elapsed_ms;
    return true;
}

static void cleanup_core(void) {
    if (g_handle) {
        if (g_loaded && g_api.unload_game) g_api.unload_game();
        if (g_core_inited && g_api.deinit) g_api.deinit();
        dlclose(g_handle);
    }
    g_handle = NULL;
    g_loaded = false;
    g_core_inited = false;
    clear_api();
}

static char *trim_line(char *line) {
    size_t length = strlen(line);
    while (length > 0 && (line[length - 1] == '\n' || line[length - 1] == '\r' || line[length - 1] == ' ' || line[length - 1] == '\t')) {
        line[--length] = '\0';
    }
    return line;
}

static bool parse_nonnegative_int(const char *text, long *value) {
    if (!text || !*text) return false;
    char *end = NULL;
    errno = 0;
    long parsed = strtol(text, &end, 10);
    if (errno != 0 || !end || *end != '\0' || parsed < 0) return false;
    *value = parsed;
    return true;
}

static void handle_load_game(const char *path) {
    if (g_loaded) {
        emit_error("ALREADY_LOADED", "A game is already loaded in this host session.");
        return;
    }
    if (!path || !path[0] || strlen(path) >= MAX_PATH_LEN) {
        emit_error("INVALID_GAME_PATH", "A valid ROM/game path is required.");
        return;
    }
    size_t rom_size = 0;
    unsigned char *rom_data = read_file_bytes(path, &rom_size, MAX_GAME_BYTES);
    if (!rom_data) {
        emit_error(errno == EFBIG ? "GAME_FILE_TOO_LARGE" : "GAME_FILE_UNREADABLE",
                   errno == EFBIG ? "Game file exceeds 64 MiB host limit." : "Could not read game file.");
        return;
    }
    struct retro_game_info info;
    memset(&info, 0, sizeof(info));
    info.path = path;
    info.data = rom_data;
    info.size = rom_size;
    info.meta = NULL;
    bool loaded = g_api.load_game(&info);
    free(rom_data);
    if (!loaded) {
        emit_error("CORE_LOAD_GAME_FAILED", "retro_load_game returned false.");
        return;
    }
    g_loaded = true;
    g_paused = false;
    g_running = false;
    g_stopped = false;
    g_shutdown_requested = false;
    memset(&g_av_info, 0, sizeof(g_av_info));
    g_have_av_info = false;
    if (g_api.get_system_av_info) {
        g_api.get_system_av_info(&g_av_info);
        g_have_av_info = true;
        if (g_av_info.geometry.base_width > 0) g_width = g_av_info.geometry.base_width;
        if (g_av_info.geometry.base_height > 0) g_height = g_av_info.geometry.base_height;
    }
    if (g_api.set_controller_port_device) g_api.set_controller_port_device(0, 1);
    size_t serialize_size = (g_api.serialize_size) ? g_api.serialize_size() : 0;
    printf("{\"ok\":true,\"op\":\"loadGame\",\"loaded\":true,\"state\":\"ready\",\"rom_bytes\":%zu,\"width\":%u,\"height\":%u,\"fps\":%.6f,\"sample_rate\":%.3f,\"serialize_size\":%zu}\n",
           rom_size, g_width, g_height, g_av_info.timing.fps, g_av_info.timing.sample_rate, serialize_size);
    fflush(stdout);
}

static void handle_save_state(const char *path) {
    if (!g_loaded) {
        emit_error("NO_GAME_LOADED", "Load a game before saving state.");
        return;
    }
    if (!path || !path[0] || strlen(path) >= MAX_PATH_LEN) {
        emit_error("INVALID_STATE_PATH", "A valid state path is required.");
        return;
    }
    if (!g_api.serialize_size || !g_api.serialize) {
        emit_error("SAVE_STATE_UNSUPPORTED", "This core does not expose save-state serialization.");
        return;
    }
    size_t size = g_api.serialize_size();
    if (size == 0 || size > MAX_STATE_BYTES) {
        emit_error(size > MAX_STATE_BYTES ? "STATE_TOO_LARGE" : "SAVE_STATE_EMPTY",
                   size > MAX_STATE_BYTES ? "Serialized state exceeds 64 MiB limit." : "Core reported a zero-byte state size.");
        return;
    }
    void *buffer = malloc(size);
    if (!buffer) {
        emit_error("OUT_OF_MEMORY", "Could not allocate state buffer.");
        return;
    }
    if (!g_api.serialize(buffer, size)) {
        free(buffer);
        emit_error("SERIALIZE_FAILED", "retro_serialize returned false.");
        return;
    }
    FILE *file = fopen(path, "wb");
    if (!file) {
        free(buffer);
        emit_error("STATE_WRITE_FAILED", "Could not open state file for writing.");
        return;
    }
    size_t written = fwrite(buffer, 1, size, file);
    fclose(file);
    free(buffer);
    if (written != size) {
        emit_error("STATE_WRITE_FAILED", "Could not write the complete state file.");
        return;
    }
    g_save_count += 1;
    printf("{\"ok\":true,\"op\":\"saveState\",\"bytes\":%zu,\"serialize_size\":%zu}\n", written, size);
    fflush(stdout);
}

static void handle_load_state(const char *path) {
    if (!g_loaded) {
        emit_error("NO_GAME_LOADED", "Load a game before loading state.");
        return;
    }
    if (!path || !path[0] || strlen(path) >= MAX_PATH_LEN) {
        emit_error("INVALID_STATE_PATH", "A valid state path is required.");
        return;
    }
    if (!g_api.unserialize) {
        emit_error("LOAD_STATE_UNSUPPORTED", "This core does not expose save-state unserialization.");
        return;
    }
    size_t size = 0;
    unsigned char *buffer = read_file_bytes(path, &size, MAX_STATE_BYTES);
    if (!buffer) {
        emit_error(errno == EFBIG ? "STATE_TOO_LARGE" : "STATE_READ_FAILED", "Could not read state file.");
        return;
    }
    size_t expected = g_api.serialize_size ? g_api.serialize_size() : 0;
    if (expected > 0 && size != expected) {
        free(buffer);
        emit_error("STATE_SIZE_MISMATCH", "State file size does not match this core snapshot.");
        return;
    }
    bool restored = g_api.unserialize(buffer, size);
    free(buffer);
    if (!restored) {
        emit_error("UNSERIALIZE_FAILED", "retro_unserialize returned false.");
        return;
    }
    g_load_state_count += 1;
    printf("{\"ok\":true,\"op\":\"loadState\",\"bytes\":%zu,\"serialize_size\":%zu}\n", size, expected);
    fflush(stdout);
}

static void handle_ready(void) {
    struct retro_system_info info;
    memset(&info, 0, sizeof(info));
    g_api.get_system_info(&info);
    g_library_name[0] = '\0';
    g_library_version[0] = '\0';
    g_valid_extensions[0] = '\0';
    if (info.library_name) snprintf(g_library_name, sizeof(g_library_name), "%s", info.library_name);
    if (info.library_version) snprintf(g_library_version, sizeof(g_library_version), "%s", info.library_version);
    if (info.valid_extensions) snprintf(g_valid_extensions, sizeof(g_valid_extensions), "%s", info.valid_extensions);
    g_need_fullpath = info.need_fullpath;
    g_block_extract = info.block_extract;
    unsigned api_version = g_api.api_version ? g_api.api_version() : 0;
    printf("{\"ok\":true,\"op\":\"ready\",\"adapter\":\"libretro-native-host\",\"api_version\":%u,\"library_name\":",
           api_version);
    json_write_string(stdout, g_library_name);
    fputs(",\"library_version\":", stdout);
    json_write_string(stdout, g_library_version);
    fputs(",\"valid_extensions\":", stdout);
    json_write_string(stdout, g_valid_extensions);
    printf(",\"need_fullpath\":%s,\"block_extract\":%s,\"loaded\":false,\"state\":\"ready\",\"video_format\":", 
           g_need_fullpath ? "true" : "false", g_block_extract ? "true" : "false");
    json_write_string(stdout, pixel_format_name());
    fputs(",\"input_supported\":true,\"video_callback\":true,\"audio_callback\":true}\n", stdout);
    fflush(stdout);
}

int main(int argc, char **argv) {
    setvbuf(stdout, NULL, _IOLBF, 0);
    setvbuf(stderr, NULL, _IONBF, 0);
    memset(g_input_state, 0, sizeof(g_input_state));

    const char *core_path = NULL;
    for (int i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--core") == 0 && i + 1 < argc) core_path = argv[++i];
        else if (strcmp(argv[i], "--system-dir") == 0 && i + 1 < argc) snprintf(g_system_dir, sizeof(g_system_dir), "%s", argv[++i]);
        else if (strcmp(argv[i], "--save-dir") == 0 && i + 1 < argc) snprintf(g_save_dir, sizeof(g_save_dir), "%s", argv[++i]);
        else if (strcmp(argv[i], "--core-assets-dir") == 0 && i + 1 < argc) snprintf(g_core_assets_dir, sizeof(g_core_assets_dir), "%s", argv[++i]);
        else {
            emit_error("INVALID_ARGS", "Usage: libretro-host --core <path> [--system-dir <dir>] [--save-dir <dir>]");
            return 2;
        }
    }
    if (!core_path) {
        emit_error("INVALID_ARGS", "Missing --core <path>.");
        return 2;
    }

    g_handle = dlopen(core_path, RTLD_NOW | RTLD_LOCAL);
    if (!g_handle) {
        const char *dl_error = dlerror();
        emit_error("CORE_DLOPEN_FAILED", dl_error ? dl_error : "dlopen failed");
        return 1;
    }
    if (!resolve_core_symbols()) {
        emit_error("CORE_SYMBOL_MISSING", "Required libretro symbols are missing from the core.");
        cleanup_core();
        return 1;
    }

    g_api.set_environment(env_cb);
    g_api.set_video_refresh(video_refresh_cb);
    g_api.set_audio_sample(audio_sample_cb);
    g_api.set_audio_sample_batch(audio_sample_batch_cb);
    g_api.set_input_poll(input_poll_cb);
    g_api.set_input_state(input_state_cb);
    g_api.init();
    g_core_inited = true;
    g_loaded = false;
    handle_ready();

    char *line = NULL;
    size_t line_capacity = 0;
    ssize_t line_length;
    bool quitting = false;
    while (!quitting && (line_length = getline(&line, &line_capacity, stdin)) >= 0) {
        (void)line_length;
        trim_line(line);
        if (!line[0]) continue;
        char *saveptr = NULL;
        char *command = strtok_r(line, " \t", &saveptr);
        if (!command) continue;

        if (strcmp(command, "shutdown") == 0 || strcmp(command, "quit") == 0) {
            g_running = false;
            g_paused = false;
            g_stopped = true;
            printf("{\"ok\":true,\"op\":\"shutdown\",\"frames_executed\":%llu,\"video_frames\":%llu,\"audio_frames\":%llu}\n",
                   (unsigned long long)g_run_frames, (unsigned long long)g_video_frames, (unsigned long long)g_audio_frames);
            fflush(stdout);
            quitting = true;
            break;
        } else if (strcmp(command, "status") == 0) {
            print_status_object();
        } else if (strcmp(command, "capabilities") == 0) {
            print_capabilities_object();
        } else if (strcmp(command, "load-game") == 0) {
            char *path = strtok_r(NULL, "\t", &saveptr);
            if (!path) { emit_error("INVALID_COMMAND", "Usage: load-game <path>"); continue; }
            if (strlen(path) >= MAX_PATH_LEN) { emit_error("INVALID_GAME_PATH", "Game path is too long."); continue; }
            handle_load_game(path);
        } else if (strcmp(command, "run") == 0) {
            char *frames_text = strtok_r(NULL, " \t", &saveptr);
            long frames = 1;
            if (frames_text && !parse_nonnegative_int(frames_text, &frames)) {
                emit_error("INVALID_COMMAND", "run frames must be a non-negative integer.");
                continue;
            }
            if (frames < 1 || frames > MAX_FRAMES_PER_RUN) {
                emit_error("INVALID_COMMAND", "run frames must be between 1 and 600.");
                continue;
            }
            if (!g_loaded) { emit_error("NO_GAME_LOADED", "Load a game before running."); continue; }
            if (g_paused) { emit_error("RUNTIME_PAUSED", "Resume before running frames."); continue; }
            if (g_stopped) { emit_error("RUNTIME_STOPPED", "Start or resume before running frames."); continue; }
            g_running = true;
            uint64_t duration_ms = 0;
            uint64_t before = g_run_frames;
            run_frames((unsigned)frames, &duration_ms);
            g_running = g_shutdown_requested ? false : true;
            double measured_fps = duration_ms > 0 ? ((double)(g_run_frames - before) * 1000.0) / (double)duration_ms : 0.0;
            printf("{\"ok\":true,\"op\":\"run\",\"frames_executed\":%llu,\"frames_this_run\":%llu,\"video_frames\":%llu,\"audio_frames\":%llu,\"duration_ms\":%llu,\"measured_fps\":%.3f,\"state\":\"running\"}\n",
                   (unsigned long long)g_run_frames,
                   (unsigned long long)(g_run_frames - before),
                   (unsigned long long)g_video_frames,
                   (unsigned long long)g_audio_frames,
                   (unsigned long long)duration_ms,
                   measured_fps);
            fflush(stdout);
        } else if (strcmp(command, "pause") == 0) {
            if (!g_loaded) { emit_error("NO_GAME_LOADED", "Load a game before pause."); continue; }
            g_paused = true;
            g_running = false;
            g_stopped = false;
            printf("{\"ok\":true,\"op\":\"pause\",\"state\":\"paused\",\"frames_executed\":%llu}\n", (unsigned long long)g_run_frames);
            fflush(stdout);
        } else if (strcmp(command, "resume") == 0) {
            if (!g_loaded) { emit_error("NO_GAME_LOADED", "Load a game before resume."); continue; }
            g_paused = false;
            g_stopped = false;
            g_running = true;
            printf("{\"ok\":true,\"op\":\"resume\",\"state\":\"running\",\"frames_executed\":%llu}\n", (unsigned long long)g_run_frames);
            fflush(stdout);
        } else if (strcmp(command, "stop") == 0) {
            if (!g_loaded) { emit_error("NO_GAME_LOADED", "Load a game before stop."); continue; }
            g_running = false;
            g_paused = false;
            g_stopped = true;
            printf("{\"ok\":true,\"op\":\"stop\",\"state\":\"stopped\",\"frames_executed\":%llu}\n", (unsigned long long)g_run_frames);
            fflush(stdout);
        } else if (strcmp(command, "reset") == 0) {
            if (!g_loaded) { emit_error("NO_GAME_LOADED", "Load a game before reset."); continue; }
            if (!g_api.reset) { emit_error("RESET_UNSUPPORTED", "This core does not expose retro_reset."); continue; }
            g_api.reset();
            g_reset_count += 1;
            printf("{\"ok\":true,\"op\":\"reset\",\"resets\":%llu,\"state\":", (unsigned long long)g_reset_count);
            json_write_string(stdout, host_state_name());
            fputs("}\n", stdout);
            fflush(stdout);
        } else if (strcmp(command, "save-state") == 0) {
            char *path = strtok_r(NULL, "\t", &saveptr);
            handle_save_state(path);
        } else if (strcmp(command, "load-state") == 0) {
            char *path = strtok_r(NULL, "\t", &saveptr);
            handle_load_state(path);
        } else if (strcmp(command, "input") == 0) {
            char *port_text = strtok_r(NULL, " \t", &saveptr);
            char *device_text = strtok_r(NULL, " \t", &saveptr);
            char *index_text = strtok_r(NULL, " \t", &saveptr);
            char *id_text = strtok_r(NULL, " \t", &saveptr);
            char *value_text = strtok_r(NULL, " \t", &saveptr);
            long port, device, index, id, value;
            if (!port_text || !device_text || !index_text || !id_text || !value_text ||
                !parse_nonnegative_int(port_text, &port) || !parse_nonnegative_int(device_text, &device) ||
                !parse_nonnegative_int(index_text, &index) || !parse_nonnegative_int(id_text, &id) ||
                !parse_nonnegative_int(value_text, &value) || port > 1 || index > 7 || id > 15 || value > 32767) {
                emit_error("INVALID_COMMAND", "Usage: input <port 0-1> <device> <index 0-7> <id 0-15> <value>");
                continue;
            }
            (void)device;
            g_input_state[port][index][id] = (int16_t)value;
            printf("{\"ok\":true,\"op\":\"input\",\"port\":%ld,\"index\":%ld,\"id\":%ld,\"value\":%ld}\n", port, index, id, value);
            fflush(stdout);
        } else {
            emit_error("UNKNOWN_COMMAND", "Unknown host command.");
        }
    }
    free(line);
    cleanup_core();
    return 0;
}
