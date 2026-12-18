export function makeHomebrewNesRom() {
  const prg = new Uint8Array(16 * 1024);
  const chr = new Uint8Array(8 * 1024);
  const header = Buffer.alloc(16);
  header.write('NES\u001a', 0, 'binary');
  header[4] = 1;
  header[5] = 1;
  header[6] = 0;
  header[7] = 0;

  // Minimal homebrew test program: SEI; CLD; JMP $8000.
  prg[0] = 0x78;
  prg[1] = 0xd8;
  prg[2] = 0x4c;
  prg[3] = 0x00;
  prg[4] = 0x80;
  // Vectors: NMI, RESET, IRQ -> $8000.
  for (const offset of [0x3ffa, 0x3ffc, 0x3ffe]) {
    prg[offset] = 0x00;
    prg[offset + 1] = 0x80;
  }
  return Buffer.concat([header, Buffer.from(prg), Buffer.from(chr)]);
}
