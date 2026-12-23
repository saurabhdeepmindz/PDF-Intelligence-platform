/**
 * @file    source-region.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the rule for the source of a section: only a real place is given, nothing is guessed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-007
 * @ac       AC-REV-30, AC-REV-32
 * @contract API-REV-02
 * @subtask  ST-REV01-007-BE-05
 */



import { sourceStatus, verifiedSource } from './source-region';

const BOX = { x: 10, y: 20, width: 100, height: 12 };
describe('verifiedSource', () => {
  it('gives a real place as it is, as a copy', () => {
    const src = { page: 2, bbox: BOX };
    const out = verifiedSource(src, 3);
    expect(out).toEqual(src);
    expect(out!.bbox).not.toBe(BOX);
  });
  it.each([
    [null], [undefined], [{ page: 0, bbox: BOX }], [{ page: 4, bbox: BOX }], [{ page: 1.5, bbox: BOX }], [{ page: Number.NaN, bbox: BOX }],
    [{ page: 1, bbox: { ...BOX, width: 0 } }], [{ page: 1, bbox: { ...BOX, height: -1 } }], [{ page: 1, bbox: { ...BOX, x: -1 } }], [{ page: 1, bbox: { ...BOX, y: Number.POSITIVE_INFINITY } }], [{ page: 1, bbox: { ...BOX, x: Number.NaN } }], [{ page: 1 }],
  ])('gives nothing for %j', (src) => { expect(verifiedSource(src as never, 3)).toBeNull(); });
});
describe('sourceStatus', () => {
  it('says found, added or none', () => {
    expect(sourceStatus({ source: { page: 1, bbox: BOX } })).toBe('found');
    expect(sourceStatus({ source: null, added: true })).toBe('added');
    expect(sourceStatus({ source: null })).toBe('none');
    expect(sourceStatus({ source: null, added: false })).toBe('none');
  });
});
