/**
 * @file    ai-cache-rules.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The rules of reusing AI results. In plain words: what makes two requests the same, how long a result may live, and the largest result kept.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-010
 * @ac       AC-AIG-14, AC-AIG-15, AC-AIG-16
 * @contract none
 * @subtask  ST-AIG01-010-BE-02
 */


import { createHash } from 'crypto';
import type { FieldRule } from '@pdf/security';
import { ROUTING_TASKS } from './ai-routing-rules';

/** {blue}Reuse lasts 24 hours unless the tenant sets another period (0 to 720 hours, 0 = off); KCHSL to confirm.{/blue} */
export const DEFAULT_CACHE_HOURS = 24;
export const MAX_CACHE_HOURS = 720;
export const MAX_RESULT_BYTES = 1_000_000;
export const MAX_INPUT_LENGTH = 2_000_000;
const HOUR_MS = 3_600_000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
/** What makes a request "the same": the tenant, the task, the prompt version, the model and the input. A change in any of them is a different request. */
export const CACHE_REQUEST_RULES: Readonly<Record<string, FieldRule>> = {
  tenantId: { type: 'string', min: 36, max: 36, pattern: UUID },
  task: { type: 'enum', values: [...ROUTING_TASKS] },
  promptId: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true },
  promptVersion: { type: 'int', min: 1, max: 1_000_000, optional: true },
  model: { type: 'string', min: 2, max: 80, pattern: /^[A-Za-z0-9][A-Za-z0-9._:/-]*$/ },
  input: { type: 'string', min: 1, max: MAX_INPUT_LENGTH },
};
export interface CacheRequest { tenantId: string; task: string; promptId?: string; promptVersion?: number; model: string; input: string }

/** The key of a request: a hash of its parts, with the tenant inside so a key can never match another tenant's request. */
export function cacheKey(r: CacheRequest): string {
  return createHash('sha256').update(JSON.stringify([r.tenantId, r.task, r.promptId ?? null, r.promptVersion ?? null, r.model, r.input])).digest('hex');
}
export const expiryOf = (now: Date, hours: number): Date => new Date(now.getTime() + hours * HOUR_MS);
export const resultSize = (result: unknown): number => Buffer.byteLength(JSON.stringify(result) ?? '', 'utf8');
