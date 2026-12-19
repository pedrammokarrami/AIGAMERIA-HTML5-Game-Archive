const EXTENSIONS = {
  nes: { format: 'nes', console_id: 'nes', kind: 'rom', header_required: true, cores: ['fceumm', 'nestopia'] },
  unf: { format: 'unf', console_id: 'nes', kind: 'rom', header_required: false, cores: ['fceumm', 'nestopia'] },
  fds: { format: 'fds', console_id: 'nes', kind: 'disk', header_required: false, cores: ['fceumm'] },
  sfc: { format: 'sfc', console_id: 'snes', kind: 'rom', header_required: false, cores: ['snes9x'] },
  smc: { format: 'smc', console_id: 'snes', kind: 'rom', header_required: false, cores: ['snes9x'] },
  gb: { format: 'gb', console_id: 'game-boy', kind: 'rom', header_required: false, cores: ['gambatte', 'mgba'] },
  gbc: { format: 'gbc', console_id: 'game-boy-color', kind: 'rom', header_required: false, cores: ['gambatte', 'mgba'] },
  gba: { format: 'gba', console_id: 'game-boy-advance', kind: 'rom', header_required: false, cores: ['mgba'] },
  nds: { format: 'nds', console_id: 'nintendo-ds', kind: 'rom', header_required: false, cores: ['melonds', 'desmume'] },
  z64: { format: 'z64', console_id: 'nintendo-64', kind: 'rom', header_required: true, cores: ['mupen64plus-next'] },
  n64: { format: 'n64', console_id: 'nintendo-64', kind: 'rom', header_required: true, cores: ['mupen64plus-next'] },
  v64: { format: 'v64', console_id: 'nintendo-64', kind: 'rom', header_required: true, cores: ['mupen64plus-next'] },
  md: { format: 'md', console_id: 'mega-drive', kind: 'rom', header_required: false, cores: ['genesis-plus-gx', 'picodrive'] },
  gen: { format: 'gen', console_id: 'mega-drive', kind: 'rom', header_required: false, cores: ['genesis-plus-gx', 'picodrive'] },
  sms: { format: 'sms', console_id: 'master-system', kind: 'rom', header_required: false, cores: ['genesis-plus-gx', 'picodrive'] },
  gg: { format: 'gg', console_id: 'game-gear', kind: 'rom', header_required: false, cores: ['genesis-plus-gx'] },
  '32x': { format: '32x', console_id: 'sega-32x', kind: 'rom', header_required: false, cores: ['picodrive'] },
  iso: { format: 'iso', console_id: 'generic-disc', kind: 'disc', header_required: false, cores: ['pcsx-rearmed', 'mednafen-saturn', 'mednafen-pce', 'genesis-plus-gx'] },
  chd: { format: 'chd', console_id: 'generic-disc', kind: 'disc', header_required: true, cores: ['pcsx-rearmed', 'mednafen-saturn', 'mednafen-pce'] },
  cue: { format: 'cue', console_id: 'generic-disc', kind: 'disc-sheet', header_required: false, cores: ['pcsx-rearmed', 'mednafen-saturn', 'mednafen-pce', 'genesis-plus-gx'] },
  bin: { format: 'bin', console_id: 'generic-disc', kind: 'disc-track', header_required: false, cores: ['pcsx-rearmed', 'mednafen-saturn', 'mednafen-pce', 'genesis-plus-gx'] },
  pbp: { format: 'pbp', console_id: 'playstation', kind: 'disc', header_required: true, cores: ['pcsx-rearmed'] },
  pce: { format: 'pce', console_id: 'pc-engine', kind: 'rom', header_required: false, cores: ['mednafen-pce'] },
  a26: { format: 'a26', console_id: 'atari-2600', kind: 'rom', header_required: false, cores: ['stella'] },
  a78: { format: 'a78', console_id: 'atari-7800', kind: 'rom', header_required: false, cores: ['prosystem'] },
  lnx: { format: 'lnx', console_id: 'atari-lynx', kind: 'rom', header_required: false, cores: ['handy'] },
  '3ds': { format: '3ds', console_id: 'nintendo-3ds', kind: 'rom', header_required: false, cores: [] },
  wad: { format: 'wad', console_id: 'pc-game-data', kind: 'game-data', header_required: true, cores: ['js-dos'] },
  pak: { format: 'pak', console_id: 'pc-game-data', kind: 'game-data', header_required: true, cores: ['xash3d-fwgs', 'ioquake3'] },
  mpq: { format: 'mpq', console_id: 'pc-game-data', kind: 'game-data', header_required: true, cores: ['devilutionx', 'js-dos'] },
  pk3: { format: 'pk3', console_id: 'pc-game-data', kind: 'game-data', header_required: true, cores: ['ioquake3', 'iortcw'] },
  pk4: { format: 'pk4', console_id: 'pc-game-data', kind: 'game-data', header_required: true, cores: ['js-dos'] },
  wl6: { format: 'wl6', console_id: 'pc-game-data', kind: 'game-data', header_required: false, cores: ['js-dos'] },
  zip: { format: 'zip', console_id: null, kind: 'archive', header_required: false, cores: [] }
};

function startsWith(bytes, pattern) {
  if (bytes.length < pattern.length) return false;
  return pattern.every((value, index) => bytes[index] === value);
}

function hasTextAt(bytes, offset, text) {
  const pattern = [...text].map((character) => character.charCodeAt(0));
  if (bytes.length < offset + pattern.length) return false;
  return pattern.every((value, index) => bytes[offset + index] === value);
}

function asciiBytes(text) {
  return [...text].map((character) => character.charCodeAt(0));
}

function readUint32LE(bytes, offset) {
  if (bytes.length < offset + 4) return null;
  return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0;
}

function readAscii(bytes, offset, length) {
  if (length <= 0 || offset < 0 || bytes.length < offset + length) return '';
  let text = '';
  for (let index = 0; index < length; index += 1) {
    const code = bytes[offset + index];
    if (code === 0) break;
    if (code < 32 || code > 126) return '';
    text += String.fromCharCode(code);
  }
  return text;
}

function zipEntryName(bytes) {
  if (!startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]) || bytes.length < 30) return null;
  const nameLength = bytes[26] | (bytes[27] << 8);
  if (nameLength <= 0 || nameLength > 256 || bytes.length < 30 + nameLength) return null;
  const name = readAscii(bytes, 30, nameLength);
  return name || null;
}

function wadLumpNames(bytes) {
  if (!startsWith(bytes, asciiBytes('IWAD')) && !startsWith(bytes, asciiBytes('PWAD'))) return [];
  const numLumps = readUint32LE(bytes, 4);
  const directoryOffset = readUint32LE(bytes, 8);
  if (numLumps === null || directoryOffset === null) return [];
  if (numLumps <= 0 || numLumps > 4096 || directoryOffset < 12 || directoryOffset + numLumps * 16 > bytes.length) return [];
  const names = [];
  for (let index = 0; index < Math.min(numLumps, 64); index += 1) {
    const name = readAscii(bytes, directoryOffset + index * 16 + 8, 8);
    if (name.trim()) names.push(name.trim());
  }
  return names;
}

function pakFileNames(bytes) {
  if (!startsWith(bytes, asciiBytes('PACK'))) return [];
  const directoryOffset = readUint32LE(bytes, 4);
  const directoryLength = readUint32LE(bytes, 8);
  if (directoryOffset === null || directoryLength === null) return [];
  if (directoryOffset < 12 || directoryLength < 64 || directoryOffset + directoryLength > bytes.length) return [];
  const count = Math.floor(directoryLength / 64);
  const names = [];
  for (let index = 0; index < Math.min(count, 64); index += 1) {
    const name = readAscii(bytes, directoryOffset + index * 64, 56);
    if (name.trim()) names.push(name.trim());
  }
  return names;
}

export function detectByoFile(fileName, input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input || []);
  const safeName = String(fileName || '');
  const extension = safeName.includes('.') ? safeName.split('.').pop().toLowerCase() : '';
  const entry = EXTENSIONS[extension] || null;
  const result = {
    file_name: safeName,
    extension,
    format: entry ? entry.format : null,
    console_id: entry ? entry.console_id : null,
    kind: entry ? entry.kind : 'unknown',
    valid: Boolean(entry),
    size_bytes: bytes.length,
    header_checked: false,
    reasons: [],
    recommended_cores: entry ? [...entry.cores] : [],
    identity_hints: [],
    local_only: true
  };

  if (!entry) {
    result.reasons.push('Unknown extension; select the console manually in the player.');
    return result;
  }
  result.header_checked = true;

  if (extension === 'nes') {
    if (!startsWith(bytes, [0x4e, 0x45, 0x53, 0x1a]) || bytes.length < 16) {
      result.valid = false;
      result.reasons.push('Expected iNES header magic NES\\x1a and at least 16 bytes.');
    }
  } else if (['z64', 'n64', 'v64'].includes(extension)) {
    const magic = startsWith(bytes, [0x80, 0x37, 0x12, 0x40]) || startsWith(bytes, [0x37, 0x80, 0x40, 0x12]) || startsWith(bytes, [0x40, 0x12, 0x37, 0x80]);
    if (!magic) {
      result.valid = false;
      result.reasons.push('Expected one of the three N64 byte-order magics (z64/n64/v64).');
    }
  } else if (extension === 'iso') {
    if (!hasTextAt(bytes, 0x8001, 'CD001')) {
      result.valid = false;
      result.reasons.push('Expected ISO9660 CD001 at byte offset 0x8001; generic ISO files may still be valid but are not auto-confirmed here.');
    }
  } else if (extension === 'chd') {
    if (!startsWith(bytes, [...'MComprHD'].map((character) => character.charCodeAt(0)))) {
      result.valid = false;
      result.reasons.push('Expected CHD MComprHD magic.');
    }
  } else if (extension === 'pbp') {
    if (!startsWith(bytes, [0x00, 0x50, 0x42, 0x50])) {
      result.valid = false;
      result.reasons.push('Expected PBP \\x00PBP magic.');
    }
  } else if (extension === 'zip') {
    if (!startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) {
      result.valid = false;
      result.reasons.push('Expected ZIP local-file header PK\\x03\\x04.');
    } else {
      result.reasons.push('ZIP is an archive, not a playable ROM; extract files when the selected core cannot read the archive directly.');
    }
  } else if (extension === 'wad') {
    if (!startsWith(bytes, [...'IWAD'].map((character) => character.charCodeAt(0))) &&
        !startsWith(bytes, [...'PWAD'].map((character) => character.charCodeAt(0)))) {
      result.valid = false;
      result.reasons.push('Expected a WAD header (IWAD or PWAD) for Doom engine game data.');
    }
  } else if (extension === 'pak') {
    if (!startsWith(bytes, [...'PACK'].map((character) => character.charCodeAt(0)))) {
      result.valid = false;
      result.reasons.push('Expected a Quake PACK header for PAK game data.');
    }
  } else if (extension === 'mpq') {
    if (!startsWith(bytes, [0x4d, 0x50, 0x51, 0x1a])) {
      result.valid = false;
      result.reasons.push('Expected the MPQ\\x1a header for Blizzard game data.');
    }
  } else if (extension === 'pk3' || extension === 'pk4') {
    if (!startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) {
      result.valid = false;
      result.reasons.push('Expected a ZIP local-file header PK\\x03\\x04 for the PK3/PK4 game pack.');
    } else {
      result.reasons.push(`${extension.toUpperCase()} is a game data pack, not a standalone ROM; the compatible source port reads it.`);
    }
  } else if (extension === 'cue') {
    result.reasons.push('CUE is a disc sheet; pair it with its BIN track and select a compatible core.');
  } else if (extension === 'bin') {
    result.reasons.push('.bin is ambiguous (disc track or other binary); pair with .cue or select the console manually.');
  } else {
    result.reasons.push('Format detected by extension; this review did not parse the full game header.');
  }

  if (result.console_id === 'generic-disc') {
    result.reasons.push('Generic disc image; console is not inferred automatically. Use the selected core/platform to disambiguate.');
  }

  if (result.valid) {
    if (extension === 'wad') {
      result.identity_hints = wadLumpNames(bytes);
    } else if (extension === 'pak') {
      result.identity_hints = pakFileNames(bytes);
    } else if (extension === 'pk3' || extension === 'pk4' || extension === 'zip') {
      const entryName = zipEntryName(bytes);
      if (entryName) result.identity_hints = [entryName];
    }
    if (result.identity_hints.length > 0) {
      result.reasons.push(`Internal identifiers found: ${result.identity_hints.slice(0, 5).join(', ')}.`);
    }
  }

  return result;
}

export function formatDetection(result) {
  return `${result.file_name}: format=${result.format ?? 'unknown'} console=${result.console_id ?? 'unknown'} valid=${result.valid ? 'yes' : 'no'} size=${result.size_bytes}`;
}
