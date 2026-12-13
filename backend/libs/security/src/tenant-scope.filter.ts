/**
 * @file    tenant-scope.filter.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Supports the story. In plain words: this helps the story work.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @lld-file      docs/modules/PLT/lld/EPIC-PLT-00/LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/tenant-scope.filter.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-001
 * @subtask ST-PLT00-001-BE-04
 */

const TENANT_ID = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * TenantScopeFilter
 * Supports the story.
 * In plain words: this helps the story work.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-001; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-001
 * @contract none
 * @ac       AC-SEC-PLT-01, AC-SEC-PLT-02, AC-SEC-PLT-03, AC-SEC-PLT-04, AC-SEC-PLT-05, AC-SEC-PLT-56
 * @owasp   A01 AC-SEC-PLT-56
 */
export class TenantScopeFilter {
  /**
   * Apply.
   * In plain words: add the caller's tenant to a read filter, and refuse a request that names another tenant.
   *
   * @story    US-PLT00-001
   * @subtask  ST-PLT00-001-BE-04
   * @contract none
   * @ac       AC-SEC-PLT-56
   * @dependencies none
   * @param   tenantId - the tenant of the signed-in caller
   * @param   where - the filter the code wants to use
   * @returns the same filter with the tenant added; throws TENANT_REQUIRED or TENANT_MISMATCH
   */
  apply<T extends Record<string, unknown>>(tenantId: string, where: T): T & { tenantId: string } {
    return this.scope(tenantId, where);
  }

  /** The same rule for data about to be written (AC-SEC-PLT-56). */
  applyToWrite<T extends Record<string, unknown>>(tenantId: string, data: T): T & { tenantId: string } {
    return this.scope(tenantId, data);
  }

  /** A cache key that always starts with the tenant; two tenants never share a key (AC-SEC-PLT-56). */
  cacheKey(tenantId: string, ...parts: string[]): string {
    this.checkTenant(tenantId);
    if (parts.length === 0 || parts.some((p) => p === '')) throw new Error('CACHE_KEY_PART_REQUIRED');
    return ['tenant', tenantId, ...parts].join(':');
  }

  /** A search index alias that carries the tenant (AC-SEC-PLT-56). */
  indexAlias(tenantId: string, name: string): string {
    this.checkTenant(tenantId);
    return `${name}__${tenantId}`;
  }

  private scope<T extends Record<string, unknown>>(tenantId: string, input: T): T & { tenantId: string } {
    if (!tenantId) throw new Error('TENANT_REQUIRED');
    if (input.tenantId !== undefined && input.tenantId !== tenantId) throw new Error('TENANT_MISMATCH');
    return { ...input, tenantId };
  }

  private checkTenant(tenantId: string): void {
    if (!TENANT_ID.test(tenantId)) throw new Error('TENANT_INVALID');
  }
}
