/**
 * @file    compression-rules.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The rules of compression and optimisation. In plain words: the caller picks a quality level (low, medium or high), whether to prepare the file for fast viewing on the web, and whether the result replaces the original; nothing else is accepted.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/operations/compression-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-003
 * @ac       AC-OPS-09, AC-OPS-10, AC-OPS-11, AC-OPS-12, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-21
 * @subtask  ST-OPS01-003-BE-01
 */


import type { FieldRule, RequestValidator } from '@pdf/security';

export const QUALITY_LEVELS = ['low', 'medium', 'high'] as const;
export type QualityLevel = (typeof QUALITY_LEVELS)[number];
export interface CompressRequest { quality: QualityLevel; webOptimise: boolean; replaceOriginal: boolean }

const RULES: Readonly<Record<string, FieldRule>> = {
  quality: { type: 'enum', values: QUALITY_LEVELS },
  web_optimise: { type: 'bool', optional: true },
  replace_original: { type: 'bool', optional: true },
};

/** Checks the body: a quality level is needed; the web view defaults to on and replacing the original to off. */
export function checkCompress(validator: RequestValidator, input: unknown): CompressRequest {
  const body = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
  const v = validator.validate(RULES, body) as { quality: QualityLevel; web_optimise?: boolean; replace_original?: boolean };
  return { quality: v.quality, webOptimise: v.web_optimise ?? true, replaceOriginal: v.replace_original ?? false };
}
