export const INPUT_SOURCES = Object.freeze(['keyboard', 'touch', 'gamepad', 'bluetooth_gamepad', 'virtual_controls']);

export const DEFAULT_INPUT_PROFILE = Object.freeze({
  name: 'default-gamepad',
  keyboard: {
    ArrowUp: { id: 'up', value: 1 },
    ArrowDown: { id: 'down', value: 1 },
    ArrowLeft: { id: 'left', value: 1 },
    ArrowRight: { id: 'right', value: 1 },
    KeyZ: { id: 'a', value: 1 },
    KeyX: { id: 'b', value: 1 },
    Enter: { id: 'start', value: 1 },
    ShiftRight: { id: 'select', value: 1 },
  },
  gamepad: {
    0: { id: 'b', value: 1 },
    1: { id: 'a', value: 1 },
    8: { id: 'select', value: 1 },
    9: { id: 'start', value: 1 },
    12: { id: 'up', value: 1 },
    13: { id: 'down', value: 1 },
    14: { id: 'left', value: 1 },
    15: { id: 'right', value: 1 },
  },
  touch: {
    dpad_up: { id: 'up', value: 1 },
    dpad_down: { id: 'down', value: 1 },
    dpad_left: { id: 'left', value: 1 },
    dpad_right: { id: 'right', value: 1 },
    button_a: { id: 'a', value: 1 },
    button_b: { id: 'b', value: 1 },
    menu: { id: 'start', value: 1 },
  },
});

export const RETRO_BUTTON_IDS = Object.freeze({
  b: 0, y: 1, select: 2, start: 3, up: 4, down: 5, left: 6, right: 7,
  a: 8, x: 9, l: 10, r: 11, l2: 12, r2: 13, l3: 14, r3: 15,
});

function normalizeButtonId(value) {
  const key = String(value || '').toLowerCase();
  if (Object.prototype.hasOwnProperty.call(RETRO_BUTTON_IDS, key)) return RETRO_BUTTON_IDS[key];
  return null;
}

export function validateInputProfile(profile) {
  if (!profile || typeof profile !== 'object') throw new Error('Input profile must be an object.');
  const name = String(profile.name || 'default');
  if (!/^[a-z0-9][a-z0-9._-]{0,63}$/.test(name)) throw new Error('Input profile name is invalid.');
  const normalized = { name, keyboard: {}, gamepad: {}, touch: {} };
  for (const [source, key] of [['keyboard', 'keyboard'], ['gamepad', 'gamepad'], ['touch', 'touch']]) {
    const map = profile[key] || {};
    for (const [code, action] of Object.entries(map)) {
      const id = normalizeButtonId(action?.id || action);
      if (id === null) throw new Error(`Unknown input action for ${source}: ${code}`);
      normalized[key][String(code)] = { id, value: Number(action?.value ?? 1) ? 1 : 0 };
    }
  }
  return normalized;
}

export function createInputProfile(overrides = {}) {
  return validateInputProfile({
    ...DEFAULT_INPUT_PROFILE,
    ...overrides,
    keyboard: { ...DEFAULT_INPUT_PROFILE.keyboard, ...(overrides.keyboard || {}) },
    gamepad: { ...DEFAULT_INPUT_PROFILE.gamepad, ...(overrides.gamepad || {}) },
    touch: { ...DEFAULT_INPUT_PROFILE.touch, ...(overrides.touch || {}) },
  });
}

export function createInputState() {
  return { buttons: new Map(), sources: new Set(), updatedAt: null };
}

export function updateInputState(state, source, events, profile = DEFAULT_INPUT_PROFILE) {
  if (!INPUT_SOURCES.includes(source)) throw new Error(`Unsupported input source: ${source}`);
  if (!state || !(state.buttons instanceof Map)) throw new Error('Invalid input state.');
  if (!Array.isArray(events)) throw new Error('Input events must be an array.');
  const mapping = profile[source] || profile.keyboard || {};
  for (const event of events.slice(0, 64)) {
    const code = String(event?.code ?? event?.button ?? '');
    if (!code) continue;
    const action = mapping[code] || mapping[String(code).toLowerCase()];
    if (!action) continue;
    const value = Number(event?.value ?? event?.pressed ?? 1) ? 1 : 0;
    const key = action.id;
    if (value) state.buttons.set(key, value);
    else state.buttons.delete(key);
  }
  state.sources.add(source);
  state.updatedAt = new Date().toISOString();
  return state;
}

export function toLibretroInputCommands(state, port = 0) {
  if (!state || !(state.buttons instanceof Map)) throw new Error('Invalid input state.');
  const commands = [];
  for (const [id, value] of state.buttons.entries()) {
    const buttonId = normalizeButtonId(id);
    if (buttonId === null) continue;
    commands.push({ port, device: 1, index: 0, id: buttonId, value: value ? 1 : 0 });
  }
  return commands;
}

export function inputCapabilitiesForAdapter(adapter = {}) {
  return {
    supported: Boolean(adapter.input_supported),
    sources: adapter.input_supported ? ['keyboard', 'touch', 'gamepad', 'bluetooth_gamepad', 'virtual_controls'] : [],
    libretro_input_events: Boolean(adapter.input_events),
    note: 'The input abstraction normalizes events; actual physical device support depends on the host platform and adapter.',
  };
}
