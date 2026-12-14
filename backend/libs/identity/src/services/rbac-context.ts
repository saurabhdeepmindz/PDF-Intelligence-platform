/**
 * @file    rbac-context.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The shared helpers of the user and role calls. In plain words: the caller types, the audit and session-end ports, how the caller's own tenant is found, how a refusal is recorded and how list fields are checked.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/rbac-context.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-009
 * @subtask  ST-IDN01-009-BE-02
 */

import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';
import { listProblems } from '../rbac-rules';

export interface Caller { userId: string; tenantId: string; sessionId: string; role: string }
export const PLATFORM_ADMIN = 'A3';
export interface RbacAuditPort { write(entry: AuditEntryInput): Promise<void> }
export interface RbacIdempotencyPort { intercept<T>(tenantId: string, key: string | undefined, run: () => Promise<T>): Promise<T> }
export interface TenantStatusLookup { statusOf(tenantId: string): Promise<string | undefined> }
/** Ends every open session of a user through the shared session-end function of the platform (AC-SEC-PLT-60). */
export interface UserSessionsPort { endAll(tenantId: string, userId: string, actorId: string): Promise<void> }
const CLOSED: readonly string[] = ['deleting', 'removed'];

/** The part of the service that records and refuses; one per service. */
export class RbacContext {
  constructor(readonly validator: RequestValidator, readonly audit: RbacAuditPort, readonly idempotency: RbacIdempotencyPort, readonly tenants: TenantStatusLookup) {}

  record(caller: Caller, action: string, tenantId: string, targetId: string | undefined, result: AuditEntryInput['result'], detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action, tenantId, targetId, result, detail });
  }

  /** The tenant of every call: the session's; a platform administrator has none (403, recorded). */
  async ownTenantId(caller: Caller, action: string): Promise<string> {
    if (caller.role === PLATFORM_ADMIN) {
      await this.record(caller, action, caller.tenantId, undefined, 'refused', { code: 'FORBIDDEN' });
      throw new Error('FORBIDDEN');
    }
    return caller.tenantId;
  }

  /** A tenant that is being deleted or is removed takes no more changes. */
  async requireOpenTenant(caller: Caller, action: string, tenantId: string): Promise<void> {
    const status = await this.tenants.statusOf(tenantId);
    if (!status || CLOSED.includes(status)) {
      await this.record(caller, action, tenantId, undefined, 'refused', { code: 'TRANSITION_REFUSED', status });
      throw new Error(status ? 'TRANSITION_REFUSED' : 'NOT_FOUND');
    }
  }

  async refuse(caller: Caller, action: string, tenantId: string, targetId: string | undefined, code: string, fields?: FieldProblem[]): Promise<never> {
    await this.record(caller, action, tenantId, targetId, 'refused', { code, ...(fields ? { fields: fields.map((f) => f.field) } : {}) });
    throw fields ? Object.assign(new Error('VALIDATION_FAILED'), { fields }) : new Error(code);
  }

  /** Check the plain fields with the shared validator and the list fields here; on any problem record it (field names only) and throw. */
  async checkBody<T>(caller: Caller, action: string, tenantId: string, schema: Readonly<Record<string, FieldRule>>, input: unknown,
    lists: Record<string, { item: (v: unknown) => string | undefined; min: number; max: number; optional?: boolean }>): Promise<T> {
    const problems: FieldProblem[] = [];
    const plain: Record<string, unknown> = {};
    const listed: Record<string, unknown> = {};
    if (typeof input === 'object' && input !== null && !Array.isArray(input)) {
      for (const [k, v] of Object.entries(input as Record<string, unknown>)) (k in lists ? listed : plain)[k] = v;
    }
    let ok: Record<string, unknown> = {};
    try {
      ok = this.validator.validate(schema, typeof input === 'object' && input !== null && !Array.isArray(input) ? plain : input);
    } catch (e) { problems.push(...((e as { fields?: FieldProblem[] }).fields ?? [{ field: '(body)', problem: 'is not valid' }])); }
    for (const [name, rule] of Object.entries(lists)) {
      if (listed[name] === undefined) { if (!rule.optional) problems.push({ field: name, problem: 'is required' }); continue; }
      problems.push(...listProblems(name, listed[name], rule.item, rule.min, rule.max));
    }
    if (problems.length > 0) await this.refuse(caller, action, tenantId, undefined, 'VALIDATION_FAILED', problems);
    return { ...ok, ...listed } as T;
  }

  /** Check plain fields only (path or query); on a problem record it and throw. */
  async checked<T>(caller: Caller, action: string, tenantId: string, check: () => T): Promise<T> {
    try { return check(); } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.record(caller, action, tenantId, undefined, 'refused', { code: (e as Error).message, fields: fields?.map((f) => f.field) });
      throw e;
    }
  }

  once<T>(caller: Caller, name: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:rbac:${name}:${key}`, run) : run();
  }
}
