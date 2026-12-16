/**
 * @file    limit-rules.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Rules of the rate-limit information. In plain words: the numbers and header names a caller needs to see its limit, and the shared checks of the question.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-011
 * @ac       AC-DEV-31, AC-DEV-32, AC-DEV-33, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03
 * @contract API-DEV-02
 * @subtask  ST-DEV01-011-BE-02
 */


import type { FieldRule } from '@pdf/security';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** The one question: the tenant is named by the platform administrator; a tenant administrator may leave it out. */
export const LIMIT_QUERY: Readonly<Record<string, FieldRule>> = { tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true } };

/** The window of the per-minute limit. */
export const WINDOW_SECONDS = 60;
/** {blue}A repeated request with the same key returns the first answer for 24 hours; KCHSL to confirm.{/blue} */
export const IDEMPOTENCY_WINDOW_HOURS = 24;
/** The headers every answer carries, so that a caller sees its limit and what is left (AC-DEV-31). */
export const RATE_HEADERS = ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'Retry-After'] as const;
export const IDEMPOTENCY_HEADER = 'Idempotency-Key';
