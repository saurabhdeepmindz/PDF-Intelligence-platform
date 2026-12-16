/**
 * @file    idempotency-rate-limit-headers.dto.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * The shape of the rate-limit answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/dtos/developer/idempotency-rate-limit-headers.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-011
 * @ac       AC-DEV-31, AC-DEV-32, AC-DEV-33, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03
 * @contract API-DEV-02
 * @subtask  ST-DEV01-011-BE-04
 */


import type { RateLimitsView } from '@pdf/developer';

/** IdempotencyRateLimitHeadersDto: one response shape per contract. */
export class IdempotencyRateLimitHeadersDto {
  static toLimits(l: RateLimitsView): Record<string, unknown> {
    return {
      tenant_id: l.tenantId, requests_per_minute: l.requestsPerMinute, soft_limit: l.softLimit, source: l.source, window_seconds: l.windowSeconds,
      applied_per: l.appliedPer, headers: l.headers, idempotency_header: l.idempotencyHeader, idempotency_window_hours: l.idempotencyWindowHours,
    };
  }
}
