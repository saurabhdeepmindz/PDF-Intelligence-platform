/**
 * @file    resumable-rules.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Rules of the resumable upload. In plain words: how large a file may be, how it is cut into numbered parts, how long an upload stays open and how many may be open at once.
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


import type { FieldProblem, FieldRule } from '@pdf/security';

export const PLATFORM_MAX_FILE_BYTES = 500 * 1024 * 1024;
export const DEFAULT_PART_BYTES = 8 * 1024 * 1024;
export const MIN_PART_BYTES = 256 * 1024;
export const MAX_PART_BYTES = 8 * 1024 * 1024;
export const UPLOAD_LIFETIME_HOURS = 24;
export const MAX_OPEN_UPLOADS = 20;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const RESUMABLE_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  start: {
    file_name: { type: 'string', min: 1, max: 200 },
    size_bytes: { type: 'int', min: 1, max: PLATFORM_MAX_FILE_BYTES },
    part_size_bytes: { type: 'int', min: MIN_PART_BYTES, max: MAX_PART_BYTES, optional: true },
    sha256: { type: 'string', min: 64, max: 64, pattern: /^[0-9a-f]{64}$/, optional: true },
  },
  upload: { upload_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  part: { upload_id: { type: 'string', min: 36, max: 36, pattern: UUID }, part_number: { type: 'int', min: 1, max: 10000 } },
};

export const totalPartsOf = (sizeBytes: number, partSizeBytes: number): number => Math.ceil(sizeBytes / partSizeBytes);

/** Every part has the part size except the last, which holds what is left. */
export const expectedPartSize = (partNumber: number, totalParts: number, sizeBytes: number, partSizeBytes: number): number =>
  partNumber < totalParts ? partSizeBytes : sizeBytes - (totalParts - 1) * partSizeBytes;

export const expiryOf = (now: Date): Date => new Date(now.getTime() + UPLOAD_LIFETIME_HOURS * 3_600_000);

/** The part numbers still to send, as a readable list for a refusal (at most 20 are named). */
export function missingParts(total: number, have: readonly number[]): number[] {
  const got = new Set(have);
  const out: number[] = [];
  for (let n = 1; n <= total && out.length < 20; n++) if (!got.has(n)) out.push(n);
  return out;
}

export const firstMissing = (total: number, have: readonly number[]): number | null => missingParts(total, have)[0] ?? null;

export const tooLarge = (field: string, limit: number): FieldProblem => ({ field, problem: `is larger than the ${Math.floor(limit / (1024 * 1024))} MB this tenant may send` });
