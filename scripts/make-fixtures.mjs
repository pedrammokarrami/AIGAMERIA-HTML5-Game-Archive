import fs from 'node:fs/promises';
import path from 'node:path';
import { writeText, ROOT } from './lib.mjs';

const dir = path.join(ROOT, 'byo-fixtures');
await fs.mkdir(dir, { recursive: true });

function zeroes(length) { return Buffer.alloc(length, 0); }
function withMagic(magic, length = 1024) {
  const buffer = zeroes(length);
  Buffer.from(magic).copy(buffer, 0);
  return buffer;
}

const files = {
  'sample.nes': Buffer.concat([Buffer.from([0x4e, 0x45, 0x53, 0x1a, 0x01, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]), zeroes(16 * 1024)]),
  'sample.sfc': zeroes(1024),
  'sample.gb': zeroes(1024),
  'sample.gbc': zeroes(1024),
  'sample.gba': zeroes(1024),
  'sample.nds': zeroes(1024),
  'sample.z64': withMagic([0x80, 0x37, 0x12, 0x40]),
  'sample.v64': withMagic([0x37, 0x80, 0x40, 0x12]),
  'sample.md': zeroes(1024),
  'sample.32x': zeroes(1024),
  'sample.pce': zeroes(1024),
  'sample.cue': Buffer.from('FILE "sample.bin" BINARY\n  TRACK 01 MODE1/2352\n    INDEX 01 00:00:00\n', 'utf8'),
  'sample.bin': zeroes(4096),
  'sample.chd': withMagic('MComprHD', 1024),
  'sample.pbp': withMagic([0x00, 0x50, 0x42, 0x50]),
  'sample.iso': (() => {
    const buffer = Buffer.alloc(0x8001 + 5 + 1024, 0);
    Buffer.from('CD001', 'ascii').copy(buffer, 0x8001);
    return buffer;
  })(),
  'sample.zip': withMagic([0x50, 0x4b, 0x03, 0x04]),
  'sample.3ds': zeroes(1024),
  'sample.a26': zeroes(1024),
  'doom.wad': withMagic('IWAD', 1024),
  'doom-3.pk4': withMagic([0x50, 0x4b, 0x03, 0x04], 1024),
  'quake.pak': withMagic('PACK', 1024),
  'quake-iii-arena.pk3': withMagic([0x50, 0x4b, 0x03, 0x04], 1024),
  'diablo.mpq': withMagic([0x4d, 0x50, 0x51, 0x1a], 1024),
  'wolfenstein-3d.wl6': zeroes(1024)
};

for (const [name, bytes] of Object.entries(files)) {
  await fs.writeFile(path.join(dir, name), bytes);
}

await writeText('byo-fixtures/README.md', `# Legal BYO file fixtures

These are **synthetic zero-filled test fixtures created for this repository**, not commercial ROMs, ISOs, BIOS files or game data. They contain only enough header bytes to test local file detection and the browser import workflow.

- They are never uploaded by the demo page; files are read locally with FileReader.
- They are not playable games and must not be presented as game content.
- No copyrighted ROM, BIOS, ISO, asset or binary is included.

Regenerate with \`node scripts/make-fixtures.mjs\`.
`);
