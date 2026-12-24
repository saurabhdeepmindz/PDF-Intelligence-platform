/**
 * @file    zip-store.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the ZIP writer. In plain words: these tests prove that the check numbers are the standard ones and that the container can be read back, file by file, with its sizes and names.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/zip-store.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-05
 */


import { crc32, zipStore } from './zip-store';

describe('zip-store (US-GEN01-001)', () => {
  it('gives the standard CRC-32 check numbers', () => {
    expect(crc32(Buffer.from('123456789'))).toBe(0xcbf43926);
    expect(crc32(Buffer.alloc(0))).toBe(0);
  });
  it('writes a container that can be read back through its central directory', () => {
    const files = [{ name: 'a.txt', data: Buffer.from('hello') }, { name: 'dir/ü.xml', data: Buffer.from([0, 1, 2, 255]) }];
    const z = zipStore(files, new Date('2026-12-24T10:20:30Z'));
    const end = z.length - 22;
    expect(z.readUInt32LE(end)).toBe(0x06054b50);
    expect(z.readUInt16LE(end + 10)).toBe(2);
    let p = z.readUInt32LE(end + 16);
    const seen: string[] = [];
    for (let i = 0; i < 2; i += 1) {
      expect(z.readUInt32LE(p)).toBe(0x02014b50);
      const crc = z.readUInt32LE(p + 16); const size = z.readUInt32LE(p + 24); const nl = z.readUInt16LE(p + 28); const off = z.readUInt32LE(p + 42);
      const name = z.subarray(p + 46, p + 46 + nl).toString('utf8');
      expect(z.readUInt32LE(off)).toBe(0x04034b50);
      const data = z.subarray(off + 30 + nl, off + 30 + nl + size);
      expect(crc32(data)).toBe(crc);
      expect(data.equals(files[i].data)).toBe(true);
      seen.push(name); p += 46 + nl;
    }
    expect(seen).toEqual(['a.txt', 'dir/ü.xml']);
  });
});
