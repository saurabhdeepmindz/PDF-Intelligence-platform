/**
 * @file    regeneration-rules.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The request of a re-generation. In plain words: checks the body (pages or one section, optionally another profile or model) and says what is wrong in plain words; at most one of pages and section may be given.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/structuring/regeneration-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-009
 * @ac       AC-STR-33, AC-STR-34, AC-STR-35, AC-STR-36
 * @contract API-CNT-07
 * @subtask  ST-STR01-009-BE-02
 */


import { PROFILE_CODES } from '@pdf/tenancy';
import type { FieldRule, RequestValidator } from '@pdf/security';

export const MODEL_CHOICES = ['rules', 'stand-in-structure-1'] as const;
export interface RegenerateRequest { pages: string | null; sectionId: string | null; profile: string | null; model: string | null; typeProfile: string | null }

const RULES: Readonly<Record<string, FieldRule>> = {
  pages: { type: 'string', min: 1, max: 12, optional: true },
  section_id: { type: 'string', min: 2, max: 8, pattern: /^s\d{1,6}$/, optional: true },
  profile: { type: 'enum', values: [...PROFILE_CODES], optional: true },
  model: { type: 'enum', values: [...MODEL_CHOICES], optional: true },
  type_profile: { type: 'string', min: 3, max: 40, pattern: /^[a-z][a-z0-9-]{1,38}[a-z0-9]$/, optional: true },
};

/** Checks the body. Every part is optional: an empty body builds the whole document again with the settings of the tenant. */
export function checkRegenerate(validator: RequestValidator, input: unknown): RegenerateRequest {
  if (input !== undefined && input !== null && (typeof input !== 'object' || Array.isArray(input))) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'body', problem: 'send a JSON object, or no body' }] });
  const body = (input ?? {}) as Record<string, unknown>;
  const v = validator.validate(RULES, body) as { pages?: string; section_id?: string; profile?: string; model?: string; type_profile?: string };
  if (v.pages !== undefined && v.section_id !== undefined) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'section_id', problem: 'give pages or section_id, not both' }] });
  return { pages: v.pages ?? null, sectionId: v.section_id ?? null, profile: v.profile ?? null, model: v.model ?? null, typeProfile: v.type_profile ?? null };
}
