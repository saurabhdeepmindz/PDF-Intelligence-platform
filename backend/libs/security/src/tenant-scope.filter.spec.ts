/**
 * @file    tenant-scope.filter.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security tests of the tenant scope filter. In plain words: these tests prove every read, write, cache key
 * and search index name carries the caller's tenant, so one tenant is never served another's content.
 *
 * @tc       TC-PLT00-001-S06
 * @story    US-PLT00-001
 * @ac       AC-SEC-PLT-56
 * @contract none
 * @subtask  ST-PLT00-001-BE-04
 */
import { TenantScopeFilter } from './tenant-scope.filter';

describe('TenantScopeFilter', () => {
  const f = new TenantScopeFilter();

  // In plain words: a read or write always carries the caller's tenant, even if the request tries to name another.
  it('TC-PLT00-001-S06 adds the tenant to every read and write and refuses a different tenant in the request', () => {
    expect(f.apply('t1', { status: 'open' })).toEqual({ status: 'open', tenantId: 't1' });
    expect(f.apply('t1', { tenantId: 't1' })).toEqual({ tenantId: 't1' });
    expect(() => f.apply('t1', { tenantId: 't2' })).toThrow('TENANT_MISMATCH');
    expect(f.applyToWrite('t1', { name: 'x' })).toEqual({ name: 'x', tenantId: 't1' });
    expect(() => f.applyToWrite('t1', { tenantId: 't2' })).toThrow('TENANT_MISMATCH');
    expect(() => f.apply('', {})).toThrow('TENANT_REQUIRED');
  });

  // In plain words: the same content asked by another tenant never maps to the same cache entry or index.
  it('TC-PLT00-001-S06 gives different cache keys and index aliases to different tenants for the same content', () => {
    expect(f.cacheKey('t1', 'doc', '42')).not.toEqual(f.cacheKey('t2', 'doc', '42'));
    expect(f.indexAlias('t1', 'documents')).not.toEqual(f.indexAlias('t2', 'documents'));
    expect(f.cacheKey('t1', 'doc', '42')).toContain('t1');
    expect(f.indexAlias('t1', 'documents')).toContain('t1');
  });

  it('TC-PLT00-001-S06 a crafted tenant id cannot make two tenants share a key', () => {
    expect(() => f.cacheKey('t1:doc', '42')).toThrow('TENANT_INVALID');
    expect(() => f.cacheKey('t1', '')).toThrow('CACHE_KEY_PART_REQUIRED');
    expect(() => f.indexAlias('t1/../t2', 'documents')).toThrow('TENANT_INVALID');
  });
});
