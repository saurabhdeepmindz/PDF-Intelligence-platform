/**
 * @file    idempotency-rate-limit-headers.service.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Rules of the rate-limit information. In plain words: a caller reads the request limit that follows its tenant plan, the window, the header names and how long a repeated request returns the first answer; nothing is changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/services/idempotency-rate-limit-headers.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-011
 * @ac       AC-DEV-31, AC-DEV-32, AC-DEV-33, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03
 * @contract API-DEV-02
 * @subtask  ST-DEV01-011-BE-02
 */


import type { RequestValidator, FieldProblem } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { IDEMPOTENCY_HEADER, IDEMPOTENCY_WINDOW_HOURS, LIMIT_QUERY, RATE_HEADERS, WINDOW_SECONDS } from '../limit-rules';

/** The limit that follows the plan of a tenant, from the quotas service of the usage module. */
export interface RequestLimitPort { requestsPerMinute(tenantId: string): Promise<{ hard: number; soft: number; source: 'plan' | 'tenant' } | undefined> }
export interface TenantExistsPort { tenantExists(tenantId: string): Promise<boolean> }

export interface RateLimitsView {
  tenantId: string; requestsPerMinute: number | null; softLimit: number | null; source: 'plan' | 'tenant' | 'none'; windowSeconds: number;
  appliedPer: string[]; headers: string[]; idempotencyHeader: string; idempotencyWindowHours: number;
}

/**
 * IdempotencyRateLimitHeadersService
 * Holds the business rules of the story.
 * In plain words: shows a tenant the request limit of its plan and how repeat-safe requests and the rate headers work; another tenant is never shown.
 *
 * @rtm      epic EPIC-DEV-01; stories US-DEV01-011; workflows W21, W33; frd FR-151; contracts API-DEV-02
 * @story    US-DEV01-011
 * @contract API-DEV-02
 * @ac       AC-DEV-31, AC-DEV-32, AC-DEV-33, AC-SEC-DEV-01, AC-SEC-DEV-02
 * @owasp   A01 AC-SEC-DEV-01
 * @owasp   A03 AC-SEC-DEV-02
 */
export class IdempotencyRateLimitHeadersService {
  constructor(private readonly limits: RequestLimitPort, private readonly tenants: TenantExistsPort, private readonly validator: RequestValidator, private readonly audit: AuditPort) {}

  /** @contract API-DEV-02 @ac AC-DEV-31, AC-DEV-32, AC-DEV-33 */
  async getRateLimits(caller: Caller, query: unknown): Promise<RateLimitsView> {
    if (caller.role !== 'A3' && caller.role !== 'A4') await this.refuse(caller, 'FORBIDDEN');
    const q = await this.checked(caller, () => this.validator.validate(LIMIT_QUERY, query)) as { tenant_id?: string };
    let tenantId = caller.tenantId;
    if (caller.role === 'A4') {
      if (q.tenant_id !== undefined && q.tenant_id !== caller.tenantId) await this.refuse(caller, 'NOT_FOUND');
    } else {
      if (q.tenant_id === undefined) await this.checked(caller, () => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'tenant_id', problem: 'is required for the platform administrator' } as FieldProblem] }); });
      if (!(await this.tenants.tenantExists(q.tenant_id as string))) await this.refuse(caller, 'NOT_FOUND');
      tenantId = q.tenant_id as string;
    }
    const l = await this.limits.requestsPerMinute(tenantId);
    return {
      tenantId, requestsPerMinute: l?.hard ?? null, softLimit: l?.soft ?? null, source: l?.source ?? 'none', windowSeconds: WINDOW_SECONDS,
      appliedPer: ['tenant', 'credential'], headers: [...RATE_HEADERS], idempotencyHeader: IDEMPOTENCY_HEADER, idempotencyWindowHours: IDEMPOTENCY_WINDOW_HOURS,
    };
  }

  private async refuse(caller: Caller, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'developer.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
    throw new Error(code);
  }

  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'developer.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }
}
