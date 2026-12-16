/**
 * @file    resumable-rules.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the resumable upload rules. In plain words: parts add up to the file, the last part holds the rest, and the missing parts are named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-003
 * @ac       AC-ING-11, AC-ING-12, AC-ING-13, AC-ING-14, AC-ING-15, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-02, API-DOC-03, API-DOC-04
 * @subtask  ST-ING01-003-BE-02
 */


import { MAX_PART_BYTES, MIN_PART_BYTES, RESUMABLE_RULES, expectedPartSize, expiryOf, firstMissing, missingParts, totalPartsOf } from './resumable-rules';

describe('parts', () => {
  it('cuts a file into parts of the part size and a last part with the rest', () => {
    expect(totalPartsOf(10, 4)).toBe(3);
    expect([1, 2, 3].map((n) => expectedPartSize(n, 3, 10, 4))).toEqual([4, 4, 2]);
    expect(totalPartsOf(8, 4)).toBe(2);
    expect([1, 2].map((n) => expectedPartSize(n, 2, 8, 4))).toEqual([4, 4]);
    expect(totalPartsOf(1, MAX_PART_BYTES)).toBe(1);
  });
  it('names the parts still missing, at most twenty, and the first one to send', () => {
    expect(missingParts(5, [1, 3, 5])).toEqual([2, 4]);
    expect(firstMissing(5, [1, 2, 3, 4, 5])).toBeNull();
    expect(firstMissing(5, [2, 3])).toBe(1);
    expect(missingParts(100, [])).toHaveLength(20);
  });
  it('gives an upload a day', () => {
    expect(expiryOf(new Date('2026-12-17T10:00:00Z')).toISOString()).toBe('2026-12-18T10:00:00.000Z');
  });
  it('keeps the part size and the file size inside their limits', () => {
    expect(RESUMABLE_RULES.start.part_size_bytes).toMatchObject({ min: MIN_PART_BYTES, max: MAX_PART_BYTES });
    expect(RESUMABLE_RULES.start.size_bytes).toMatchObject({ min: 1 });
  });
});
