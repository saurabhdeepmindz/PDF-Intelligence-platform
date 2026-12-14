/**
 * @file    data-isolation.policy.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the data isolation decisions. In plain words: these tests prove each tenant gets its own place for documents, outputs,
 * search indexes, logs and cache keys, that a request is tied to one tenant, and that content of another tenant is found.
 *
 * @tc       TC-TEN01-005-J01, TC-TEN01-005-J02, TC-TEN01-005-J03
 * @story    US-TEN01-005
 * @ac       AC-TEN-03, AC-TEN-04, AC-TEN-05
 * @contract none
 * @subtask  ST-TEN01-005-BE-02
 */
import { DataIsolationPolicy } from './data-isolation.policy';

const policy = new DataIsolationPolicy();
const A = 'tenant-a';
const B = 'tenant-b';

describe('DataIsolationPolicy', () => {
  describe('storageScope (AC-TEN-03: each tenant has its own place)', () => {
    it('gives every kind of data a place under the tenant and none in common with another tenant', () => {
      const a = policy.storageScope('/data', A);
      const b = policy.storageScope('/data', B);
      for (const key of ['documentDir', 'outputDir', 'logStream', 'indexAlias', 'cachePrefix'] as const) {
        expect(a[key]).toContain(A);
        expect(a[key]).not.toContain(B);
        expect(a[key]).not.toBe(b[key]);
      }
      expect(a.documentDir).not.toBe(a.outputDir);
    });
    it.each(['', '../tenant-b', 'a/b', 'a b', "a'b", 'x'.repeat(65)])('refuses a tenant id that could reach another place: %j', (id) => {
      expect(() => policy.storageScope('/data', id)).toThrow('TENANT_INVALID');
    });
    it('keeps the base directory fixed (no path of another place can be built)', () => {
      expect(policy.storageScope('/data', A).documentDir.startsWith('/data/')).toBe(true);
    });
  });

  describe('decideRequest (AC-TEN-04: every request is tied to one tenant)', () => {
    it('ties a request to the caller tenant when it names none or its own', () => {
      expect(policy.decideRequest({ tenantId: A, role: 'A4' }, undefined)).toEqual({ allowed: true, tenantId: A });
      expect(policy.decideRequest({ tenantId: A, role: 'A4' }, A)).toEqual({ allowed: true, tenantId: A });
    });
    it('refuses a tenant administrator who names another tenant', () => {
      expect(policy.decideRequest({ tenantId: A, role: 'A4' }, B)).toEqual({ allowed: false, reason: 'CROSS_TENANT' });
    });
    it('lets the platform administrator name any tenant, but never none', () => {
      expect(policy.decideRequest({ tenantId: 'platform', role: 'A3' }, B)).toEqual({ allowed: true, tenantId: B });
      expect(policy.decideRequest({ tenantId: 'platform', role: 'A3' }, undefined)).toEqual({ allowed: false, reason: 'TENANT_REQUIRED' });
    });
    it('refuses a caller with no tenant at all', () => {
      expect(policy.decideRequest({ tenantId: '', role: 'A4' }, undefined)).toEqual({ allowed: false, reason: 'TENANT_REQUIRED' });
    });
  });

  describe('foreignRecords (AC-TEN-05: search, comparison and AI draw only on own content)', () => {
    it('finds the positions of records that are not the tenant\'s, and of records with no tenant', () => {
      const records = [{ tenantId: A }, { tenantId: B }, {}, { tenantId: A }];
      expect(policy.foreignRecords(A, records)).toEqual([1, 2]);
    });
    it('finds none when every record is the tenant\'s, and none in an empty list', () => {
      expect(policy.foreignRecords(A, [{ tenantId: A }])).toEqual([]);
      expect(policy.foreignRecords(A, [])).toEqual([]);
    });
  });
});
