/**
 * @file    gf-rs.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the Reed-Solomon code. In plain words: the check codewords of a known QR example, repair of wrong codewords, and a refusal when too many are wrong.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/barcodes/gf-rs.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23, AC-RCH-24
 * @contract API-CNT-04
 * @subtask  ST-RCH01-006-BE-05
 */


import { rsCorrect, rsEncode } from './gf-rs';

const DATA = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17];
const EC = [196, 35, 39, 119, 235, 215, 231, 226, 93, 23];

describe('Reed-Solomon (US-RCH01-006)', () => {
  it('gives the check codewords of the published QR example "HELLO WORLD" 1-M (AC-RCH-23)', () => {
    expect(rsEncode(DATA, 10)).toEqual(EC);
  });
  it('leaves a clean block as it is', () => {
    expect(rsCorrect([...DATA, ...EC], 10)).toEqual({ codewords: [...DATA, ...EC], fixed: 0 });
  });
  it('repairs up to half of the check codewords wrong, in data or in check bytes (AC-RCH-24)', () => {
    const good = [...DATA, ...EC];
    for (const wrong of [[0], [3, 20], [5, 9, 25], [1, 7, 12, 24, 25], [25]]) {
      const bad = good.slice();
      wrong.forEach((i, k) => { bad[i] ^= 17 + k * 40; });
      expect(rsCorrect(bad, 10)).toEqual({ codewords: good, fixed: wrong.length });
    }
  });
  it('says it cannot when more are wrong than can be repaired', () => {
    const bad = [...DATA, ...EC];
    [0, 2, 4, 6, 8, 10].forEach((i) => { bad[i] ^= 99; });
    expect(rsCorrect(bad, 10)).toBeNull();
  });
});
