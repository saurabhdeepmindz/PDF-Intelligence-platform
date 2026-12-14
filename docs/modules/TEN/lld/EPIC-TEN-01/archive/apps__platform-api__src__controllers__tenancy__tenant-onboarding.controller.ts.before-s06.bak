/**
 * @file    tenant-onboarding.controller.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Receives the calls of this epic and hands each to its service. In plain words: this is the front door of the operation: it takes the request and passes it on.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/tenant-onboarding.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-01
 */

import { HttpException } from '@nestjs/common';
import type { TenantOnboardingService, Caller } from '@pdf/tenancy';
import type { AccessGranted, AccessRequest, Session } from '../../guards/access.guard';
import { TenantOnboardingDto as Dto } from '../../dtos/tenancy/tenant-onboarding.dto';

/** One call as the HTTP layer hands it over: the credential, the path values, the query text and the body. */
export interface ApiCall {
  method: string;
  path: string;
  credential?: string;
  params?: Record<string, string>;
  query?: Record<string, string>;
  body?: unknown;
  idempotencyKey?: string;
  requestId: string;
}
export interface ApiAnswer { status: number; body: unknown }
/** The access guard of this API; only `canActivate` is used. */
export interface GuardPort { canActivate(input: AccessRequest): Promise<AccessGranted> }

const PLATFORM_ADMIN = 'A3';
/** Error codes the service throws, with the status and fixed plain message of each; nothing else leaves the server. */
const KNOWN: Record<string, { status: number; code: string; message: string; field?: { name: string; message: string } }> = {
  NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The tenant was not found.' },
  FORBIDDEN: { status: 403, code: 'FORBIDDEN', message: 'You are not allowed to do this.' },
  TRANSITION_REFUSED: { status: 422, code: 'STATE_NOT_ALLOWED', message: 'This step is not allowed from the current state.', field: { name: 'status', message: 'not allowed from the current state' } },
  WAITING_PERIOD_OVER: { status: 422, code: 'WAITING_PERIOD_OVER', message: 'The waiting period is over, so the deletion cannot be cancelled.', field: { name: 'status', message: 'waiting period is over' } },
  CURSOR_INVALID: { status: 422, code: 'VALIDATION_FAILED', message: 'A field is not valid.', field: { name: 'cursor', message: 'not valid' } },
  IDEMPOTENT_REQUEST_IN_PROGRESS: { status: 409, code: 'REQUEST_IN_PROGRESS', message: 'The same request is still running. Try again shortly.' },
};

/**
 * TenantOnboardingController
 * Receives the calls of this epic and hands each to its service.
 * In plain words: this is the front door of the operation: it takes the request, asks the guard, passes it to the service and
 * turns the result or the refusal into the contract's answer. No rule and no query lives here.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-004; workflows W22, W23; frd FR-152.1, FR-152.2, FR-152.3, FR-152.4; contracts API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-05, API-TEN-06, API-TEN-07, API-TEN-08
 * @story    US-TEN01-004
 * @contract API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-05, API-TEN-06, API-TEN-07, API-TEN-08
 * @ac       AC-TEN-01, AC-TEN-02, AC-SEC-PADM-04-01, AC-SEC-PADM-04-02, AC-SEC-PADM-04-03, AC-SEC-PADM-04-04, AC-SEC-PADM-04-05, AC-SEC-PADM-04-06, AC-SEC-PADM-04-07
 * @owasp   A01 AC-SEC-PADM-04-01
 * @owasp   A01 AC-SEC-PADM-04-02
 */
export class TenantOnboardingController {
  constructor(private readonly guard: GuardPort, private readonly service: TenantOnboardingService) {}

  /** API-TEN-01: create a tenant. */
  create(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'tenant:create', undefined, async (who) => ({ status: 201, body: { data: Dto.toResponse(await this.service.createTenant(who, call.body, call.idempotencyKey)) } }));
  }

  /** API-TEN-02: list tenants. */
  list(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'tenant:read', undefined, async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listTenants(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((t) => Dto.toResponse(t)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** API-TEN-03: one tenant. */
  get(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'tenant:read', call.params?.tenant_id, async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.getTenant(who, call.params)) } }));
  }

  /** API-TEN-05: suspend. */
  suspend(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'tenant:suspend', call.params?.tenant_id, async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.suspendTenant(who, call.params, call.body, call.idempotencyKey)) } }));
  }

  /** API-TEN-06: reactivate. */
  reactivate(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'tenant:reactivate', call.params?.tenant_id, async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.reactivateTenant(who, call.params, call.body, call.idempotencyKey)) } }));
  }

  /** API-TEN-07: ask for deletion; the answer is a job reference. */
  requestDeletion(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'tenant:delete', call.params?.tenant_id, async (who) => ({ status: 202, body: { data: (await this.service.requestTenantDeletion(who, call.params, call.body, call.idempotencyKey)).job } }));
  }

  /** API-TEN-08: cancel a requested deletion. */
  cancelDeletion(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'tenant:delete', call.params?.tenant_id, async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.cancelTenantDeletion(who, call.params, call.body, call.idempotencyKey)) } }));
  }

  /** Guard first, then the one service call; any refusal or failure becomes the standard error body. */
  private async run(call: ApiCall, permission: string, targetId: string | undefined, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const who = await this.admit(call, permission, targetId);
      return await act(who);
    } catch (e) {
      return this.failure(e, call.requestId);
    }
  }

  /**
   * The right is checked first. A caller who is not a platform administrator is then checked again against the tenant named in
   * the address, so an identifier of another tenant is refused and logged (AC-SEC-PADM-04-02). The platform administrator acts on all tenants.
   */
  private async admit(call: ApiCall, permission: string, targetId: string | undefined): Promise<Session> {
    const base = { method: call.method, path: call.path, credential: call.credential, permission };
    const granted = (await this.guard.canActivate(base)) as Session;
    if (granted.role !== PLATFORM_ADMIN && targetId !== undefined) await this.guard.canActivate({ ...base, resource: { tenantId: targetId } });
    return granted;
  }

  private failure(e: unknown, requestId: string): ApiAnswer {
    if (e instanceof HttpException) {
      const inner = (e.getResponse() as { error?: { code: string; message: string } }).error;
      return { status: e.getStatus(), body: { error: { code: inner?.code ?? 'FORBIDDEN', message: inner?.message ?? 'You are not allowed to do this.', request_id: requestId, fields: [] } } };
    }
    const code = (e as Error)?.message;
    const fields = (e as { fields?: { field: string; problem: string }[] }).fields;
    if (code === 'VALIDATION_FAILED' && fields) {
      return { status: 422, body: { error: { code, message: 'One or more fields are not valid.', request_id: requestId, fields: fields.map((f) => ({ name: f.field, message: f.problem })) } } };
    }
    const known = KNOWN[code];
    if (known) return { status: known.status, body: { error: { code: known.code, message: known.message, request_id: requestId, fields: known.field ? [known.field] : [] } } };
    return { status: 500, body: { error: { code: 'INTERNAL', message: 'Something went wrong. Try again later.', request_id: requestId, fields: [] } } };
  }
}
