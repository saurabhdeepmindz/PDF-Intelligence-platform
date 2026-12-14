/**
 * @file    data-isolation.policy.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Decides who may do what. In plain words: this checks that the user may do the action.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/policies/data-isolation.policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-005
 * @subtask ST-TEN01-005-BE-02
 */

import { TenantScopeFilter } from '@pdf/security';

const TENANT_ID = /^[A-Za-z0-9_-]{1,64}$/;
const PLATFORM_ADMIN = 'A3';

/** The places of one tenant: no two tenants share one. */
export interface StorageScope { documentDir: string; outputDir: string; logStream: string; indexAlias: string; cachePrefix: string }
export interface RequestCaller { tenantId: string; role: string }
export type IsolationDecision = { allowed: true; tenantId: string } | { allowed: false; reason: 'CROSS_TENANT' | 'TENANT_REQUIRED' };

/**
 * DataIsolationPolicy
 * Decides who may do what.
 * In plain words: the decision of each isolation rule as a pure function with no I/O: where a tenant's data lives, which tenant a
 * request is tied to, and which records of a result are not the tenant's.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-005; workflows W22, W23; frd FR-153.1, FR-153.2, FR-153.3, FR-153.4; contracts none
 * @story    US-TEN01-005
 * @contract none
 * @ac       AC-TEN-03, AC-TEN-04, AC-TEN-05, AC-TEN-06
 */
export class DataIsolationPolicy {
  private readonly scope = new TenantScopeFilter();

  /** FR-153.1: one place per tenant for documents, outputs, logs, search index and cache; refuses an id that could reach another place. */
  storageScope(baseDir: string, tenantId: string): StorageScope {
    if (!TENANT_ID.test(tenantId)) throw new Error('TENANT_INVALID');
    const root = baseDir.replace(/\/+$/, '');
    return {
      documentDir: `${root}/documents/${tenantId}`,
      outputDir: `${root}/outputs/${tenantId}`,
      logStream: `logs-${tenantId}`,
      indexAlias: this.scope.indexAlias(tenantId, 'documents'),
      cachePrefix: this.scope.cacheKey(tenantId, 'cache'),
    };
  }

  /** FR-153.2: the tenant a request is tied to. A platform administrator must name one tenant; anyone else is tied to their own. */
  decideRequest(caller: RequestCaller, requestedTenantId: string | undefined): IsolationDecision {
    if (caller.role === PLATFORM_ADMIN) {
      return requestedTenantId ? { allowed: true, tenantId: requestedTenantId } : { allowed: false, reason: 'TENANT_REQUIRED' };
    }
    if (!caller.tenantId) return { allowed: false, reason: 'TENANT_REQUIRED' };
    if (requestedTenantId !== undefined && requestedTenantId !== caller.tenantId) return { allowed: false, reason: 'CROSS_TENANT' };
    return { allowed: true, tenantId: caller.tenantId };
  }

  /** FR-153.3: positions of the records that are not the tenant's (a record with no tenant counts as foreign). */
  foreignRecords(tenantId: string, records: ReadonlyArray<{ tenantId?: string }>): number[] {
    const found: number[] = [];
    records.forEach((r, i) => { if (r.tenantId !== tenantId) found.push(i); });
    return found;
  }
}
