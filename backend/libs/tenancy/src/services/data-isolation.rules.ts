/**
 * @file    data-isolation.rules.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Holds the business rules of the story. In plain words: this is where the rule of the story is carried out.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/data-isolation.rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-005
 * @subtask ST-TEN01-005-BE-01
 */

import { DataIsolationPolicy } from '../policies/data-isolation.policy';
import type { RequestCaller, StorageScope } from '../policies/data-isolation.policy';
import type { AuditPort } from './tenant-onboarding.types';

export interface IsolationCaller extends RequestCaller { userId: string }

/**
 * DataIsolationRules
 * Holds the business rules of the story.
 * In plain words: the isolation rules the other operations of this module call: where the data lives, which tenant a request is
 * tied to, that a result holds only the tenant's records, and the audit entry of every refused cross-tenant attempt. A refusal
 * stands even when the audit trail is down (the answer is "refused", never "allowed").
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-005; workflows W22, W23; frd FR-153.1, FR-153.2, FR-153.3, FR-153.4; contracts none
 * @story    US-TEN01-005
 * @contract none
 * @ac       AC-TEN-03, AC-TEN-04, AC-TEN-05, AC-TEN-06
 */
export class DataIsolationRules {
  private readonly policy = new DataIsolationPolicy();

  constructor(private readonly audit: AuditPort) {}

  /** FR-153.1: the places of the tenant for documents, outputs, logs, search index and cache. */
  checkFR153_1(baseDir: string, tenantId: string): StorageScope {
    return this.policy.storageScope(baseDir, tenantId);
  }

  /** FR-153.2: the tenant this request is tied to; throws CROSS_TENANT_REFUSED or TENANT_REQUIRED and records the attempt. */
  async checkFR153_2(caller: IsolationCaller, requestedTenantId: string | undefined): Promise<string> {
    const decision = this.policy.decideRequest(caller, requestedTenantId);
    if (decision.allowed) return decision.tenantId;
    await this.checkFR153_4(caller, 'request', requestedTenantId, decision.reason);
    throw new Error(decision.reason === 'CROSS_TENANT' ? 'CROSS_TENANT_REFUSED' : 'TENANT_REQUIRED');
  }

  /** FR-153.3: the records when all are the tenant's; one foreign record refuses the whole result (nothing is returned). */
  async checkFR153_3<T extends { tenantId?: string }>(caller: IsolationCaller, tenantId: string, records: readonly T[]): Promise<readonly T[]> {
    const foreign = this.policy.foreignRecords(tenantId, records);
    if (foreign.length === 0) return records;
    await this.write(caller, 'isolation.foreign_content_refused', tenantId, tenantId, { foreignCount: foreign.length });
    throw new Error('CROSS_TENANT_REFUSED');
  }

  /** FR-153.4: write the audit entry of a refused attempt: who, where, which tenant was asked for. Never the content. */
  async checkFR153_4(caller: IsolationCaller, where: string, requestedTenantId: string | undefined, reason = 'CROSS_TENANT'): Promise<void> {
    await this.write(caller, 'isolation.cross_tenant_refused', caller.tenantId, requestedTenantId, { where, reason });
  }

  private async write(caller: IsolationCaller, action: string, tenantId: string, targetId: string | undefined, detail: Record<string, unknown>): Promise<void> {
    try {
      await this.audit.write({ actorId: caller.userId, action, tenantId, targetId, result: 'refused', detail });
    } catch {
      // The refusal stands even if the audit trail cannot be written; the failure of the audit store is raised by its own alert path.
    }
  }
}
