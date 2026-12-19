/**
 * @file    operation-support.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * What every operation service shares. In plain words: who may ask (roles, tenant open), a repeat with the same key giving the first answer, a refusal recorded with its code only, and keeping and auditing the queued request.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/services/operation-support.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-002
 * @ac       AC-OPS-05, AC-OPS-06, AC-OPS-07, AC-OPS-08, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-18, API-DOC-19, API-DOC-20
 * @subtask  ST-OPS01-002-BE-02
 */


import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import type { DocumentOperationsRepository, OperationKind } from '../repositories/document-operations';

export interface OperationAccepted { jobId: string; pagesAfter?: number; sizeBeforeBytes?: number; pagesStamped?: number; action?: string; mode?: string; bookmarks?: number; actions?: string[]; level?: string; state?: string; pages?: number; format?: string; dpi?: number; width?: number }
export type Problem = { field: string; problem: string };
const ROLES = new Set(['A1', 'A2', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);

export class OperationSupport {
  constructor(
    private readonly operations: DocumentOperationsRepository,
    private readonly tenants: TenantStatusPort,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
  ) {}

  /** Keeps the request as queued and writes its audit entry (kind, sources and the detail given, never the file or the settings). */
  async queue(caller: Caller, kind: OperationKind, sourceIds: string[], params: Record<string, unknown>, detail: Record<string, unknown>): Promise<OperationAccepted> {
    const op = await this.operations.save({ id: globalThis.crypto.randomUUID(), tenantId: caller.tenantId, kind, sourceIds, params, requestedBy: caller.userId });
    await this.audit.write({ actorId: caller.userId, action: `document.${kind}_requested`, tenantId: caller.tenantId, result: 'success', targetId: op.id, detail: { ...detail, source_ids: sourceIds } });
    return { jobId: op.id };
  }

  /** A repeat with the same key gives the first answer. */
  once<T>(caller: Caller, kind: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:${kind}:${key}`, run) : run();
  }

  async allowed(caller: Caller, kind: string): Promise<void> {
    if (!ROLES.has(caller.role)) throw await this.refused(caller, kind, 'FORBIDDEN');
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) throw await this.refused(caller, kind, 'TRANSITION_REFUSED');
  }

  async checked<T>(caller: Caller, kind: string, check: () => T | Promise<T>): Promise<T> {
    try { return await check(); } catch (e) {
      if ((e as Error).message === 'VALIDATION_FAILED') throw await this.refused(caller, kind, 'VALIDATION_FAILED', (e as { fields?: Problem[] }).fields);
      throw e;
    }
  }

  /** Records the refusal (the code and the operation, never the request) and returns the error to throw. */
  async refused(caller: Caller, kind: string, code: string, fields?: Problem[]): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: kind } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
