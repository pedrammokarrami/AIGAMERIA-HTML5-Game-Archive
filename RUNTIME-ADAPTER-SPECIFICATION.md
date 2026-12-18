# Runtime Adapter Specification

## Common interface

All adapters implement only operations genuinely supported by the runtime. The base contract defines: `initialize`, `configure`, `loadGame`, `start`, `pause`, `resume`, `stop`, `reset`, `saveState`, `loadState`, `getStatus`, `getCapabilities`, `shutdown`. Runtime entries may expose additional optional operations (for example `step` and `setInput` on the libretro host adapter) but must list them in capabilities.

| Operation | Contract | FCEUmm libretro host |
| --- | --- | --- |
| initialize | Create runtime process/context; verify binaries; no game loaded. | Spawns native host, dlopens core, calls retro_set_* + retro_init. |
| configure | Apply input/profile/config without shelling out. | Stores normalized input profile; host remains isolated. |
| loadGame | Load a validated user-supplied game file. | Sends `load-game <safe path>`; calls retro_load_game with in-memory fixture bytes. |
| start | Enter running state; starts frame execution. | Resumes if stopped and executes one frame through `run 1`. |
| pause | Stop advancing frames; preserve state. | Sends `pause`; host refuses run until resume. |
| resume | Continue from paused state. | Sends `resume`, then step invokes `run N`. |
| stop | Stop execution; preserve save namespace. | Sends `stop`; host marks stopped. |
| reset | Reset emulated machine where core exposes retro_reset. | Sends `reset`; capability is queried before the catalog exposes it. |
| saveState | Write a serialized state under the isolated save directory. | Sends `save-state <path>`; core retro_serialize is bounded to 64 MiB. |
| loadState | Read and restore a state from the isolated save directory. | Sends `load-state <path>`; checks size against core serialize_size. |
| getStatus | Report live state and frame counters. | Sends `status`; returns loaded/state/frames/resets/save counts. |
| getCapabilities | Report actual operations and limits. | Sends `capabilities`; reports symbols/serialize/reset/memory/input/video/audio support. |
| shutdown | Release process and resources; be idempotent. | Sends `shutdown`; unloads game, deinitializes core, closes handle, exits. |


## Lifecycle state machine

`NEW -> INITIALIZED -> CONFIGURED -> GAME_LOADED -> RUNNING <-> PAUSED -> STOPPED -> SHUTDOWN`. Invalid transitions return a structured `INVALID_STATE` error. Errors terminate/cleanup the child and record evidence; no operation is reported successful unless the host returns `ok: true` and exit status is recorded.

## Libretro native host protocol

The native host (`runtime/native/libretro-host.c`) exposes newline-delimited JSON on stdout and accepts commands on stdin. Implemented commands: `load-game`, `run`, `pause`, `resume`, `stop`, `reset`, `save-state`, `load-state`, `status`, `capabilities`, `input`, `shutdown`. Core log output goes to stderr and is copied into the adapter JSONL log. The host validates symbol presence with `dlsym` and reports missing capabilities honestly.

## Isolation, limits and input

- One child process per session; cwd is a temporary session workspace; minimal PATH/HOME/LANG environment; no shell interpolation.
- Optional Linux `prlimit --cpu=60 --as=1GiB --core=0`; if prlimit is unavailable the runtime records that honestly.
- Game/save files are validated under fixed directories; state and ROM files are capped at 64 MiB; frames per command are capped at 600.
- Input profiles normalize keyboard, touch, gamepad, Bluetooth-gamepad and virtual controls into a common action set; libretro button IDs are passed through `input` commands. Physical hardware testing is not claimed.

## Operation exposure rules

- Only libretro core entries have an implemented adapter in this slice. All other catalog entries are marked `NOT_IMPLEMENTED` and are not launchable.
- For cores other than FCEUmm, `reset`, `saveState` and `loadState` are conditional operations until the core is built and its capabilities are queried; only FCEUmm has runtime evidence in this run.
- A frontend is not a core; an imported source snapshot is not an adapter. The catalog does not claim otherwise.

## Verified adapter evidence

| Metric | Actual result |
| --- | --- |
| Result | PASS |
| Runtime / source | libretro-libretro-fceumm / libretro/libretro-fceumm |
| Adapter / platform | libretro-native-host / linux-x86_64 |
| Frames / video / audio | 9 / 9 / 7187 |
| Save state bytes | 13758 |
| Log | [runtime/evidence/logs/adapter-fceumm.log.jsonl](runtime/evidence/logs/adapter-fceumm.log.jsonl) |


## Planned adapters (not implemented)

- Browser/WebAssembly adapter for browser-source projects: requires browser execution and COOP/COEP checks; no browser adapter evidence exists yet.
- Standalone emulator process adapter: requires per-emulator argv/stdout contracts and platform builds.
- PC compatibility layer adapter (Wine/Proton/Box64/FEX): requires runtime image/runner isolation and license distribution policy.
- Game port/engine adapter: BYO game-file mapping and per-engine process lifecycle.
- AI Gaming adapter: permission-controlled observation/input actions over the same lifecycle boundary; no unrestricted host access.

