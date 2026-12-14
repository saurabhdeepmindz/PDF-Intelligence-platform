/**
 * @file    tenant-onboarding.dto.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the tenant request rules. In plain words: these tests prove which fields a tenant request may carry, that hostile text and extra fields are refused, and that the answer holds nothing internal.
 *
 * @tc       TC-TEN01-004-V01, TC-TEN01-004-S03, TC-TEN01-004-S06, TC-TEN01-004-S07
 * @story    US-TEN01-004
 * @ac       AC-TEN-01, AC-TEN-02, AC-SEC-PADM-04-03
 * @contract API-TEN-01, API-TEN-02
 * @subtask  ST-TEN01-004-BE-04
 */
import { RequestValidator } from '@pdf/security';
import { TenantOnboardingDto as Dto } from './tenant-onboarding.dto';
import type { TenantRecord } from '@pdf/tenancy';

const v = new RequestValidator();
const ok = { name: "King's Hospital & Co.", shortCode: 'KCHSL', isolationTier: 'shared', region: 'in-mumbai', planId: '11111111-1111-4111-8111-111111111111' };
const problems = (schema: Parameters<RequestValidator['validate']>[0], input: unknown): string[] => {
  try { v.validate(schema, input); return []; } catch (e) { return (e as { fields: { field: string }[] }).fields.map((f) => f.field); }
};

describe('TenantOnboardingDto (TC-TEN01-004-V01 and S03)', () => {
  it('accepts a complete create request', () => {
    expect(v.validate(Dto.create, ok)).toEqual(ok);
  });
  it('names every missing required field', () => {
    expect(problems(Dto.create, {}).sort()).toEqual(['isolationTier', 'name', 'planId', 'region', 'shortCode']);
  });
  it('refuses an extra field, so no file or address can be slipped in (S06, S07)', () => {
    expect(problems(Dto.create, { ...ok, logoUrl: 'http://x', file: 'a.png' }).sort()).toEqual(['file', 'logoUrl']);
  });
  it.each(["x'; DROP TABLE tenants;--", '<script>alert(1)</script>', 'a\nb', ''])('refuses hostile or empty name %j (S03)', (name) => {
    expect(problems(Dto.create, { ...ok, name })).toEqual(['name']);
  });
  it('refuses a name one over the limit and accepts one at the limit', () => {
    expect(problems(Dto.create, { ...ok, name: 'a'.repeat(101) })).toEqual(['name']);
    expect(problems(Dto.create, { ...ok, name: 'a'.repeat(100) })).toEqual([]);
  });
  it.each(['k', 'kchsl', 'KCH SL', 'ABCDEFGHIJK'])('refuses short code %j', (shortCode) => {
    expect(problems(Dto.create, { ...ok, shortCode })).toEqual(['shortCode']);
  });
  it('refuses a tier or region outside the pattern, and a plan id that is not a uuid', () => {
    expect(problems(Dto.create, { ...ok, isolationTier: 'private', region: 'IN Mumbai', planId: '1' }).sort()).toEqual(['isolationTier', 'planId', 'region']);
  });
  it('list: limit 1..100 and wrong types', () => {
    expect(problems(Dto.list, { limit: 1 })).toEqual([]);
    expect(problems(Dto.list, { limit: 100 })).toEqual([]);
    expect(problems(Dto.list, { limit: 101 })).toEqual(['limit']);
    expect(problems(Dto.list, { limit: 0 })).toEqual(['limit']);
    expect(problems(Dto.list, { limit: '5' })).toEqual(['limit']);
    expect(problems(Dto.list, { cursor: "x'--" })).toEqual(['cursor']);
  });
  it('path id must be a uuid', () => {
    expect(problems(Dto.idOnly, { tenant_id: '11111111-1111-4111-8111-111111111111' })).toEqual([]);
    expect(problems(Dto.idOnly, { tenant_id: '1 OR 1=1' })).toEqual(['tenant_id']);
  });
  it('reason is optional, has a limit and refuses markup', () => {
    expect(problems(Dto.reason, {})).toEqual([]);
    expect(problems(Dto.reason, { reason: 'Contract ended' })).toEqual([]);
    expect(problems(Dto.reason, { reason: 'x'.repeat(501) })).toEqual(['reason']);
    expect(problems(Dto.reason, { reason: '<b>x</b>' })).toEqual(['reason']);
  });
  it('maps a record to the contract names and leaves nothing internal in', () => {
    const t: TenantRecord = { id: 'i', name: 'n', shortCode: 'S', status: 'deleting', isolationTier: 'shared', region: 'r', planId: 'p',
      previousStatus: 'active', deletionDueAt: new Date('2026-12-14T00:00:00Z'), createdAt: new Date('2026-01-01T00:00:00Z'), createdBy: 'u', updatedAt: new Date('2026-01-02T00:00:00Z'), updatedBy: 'u2' };
    const out = Dto.toResponse(t);
    expect(out).toMatchObject({ id: 'i', short_code: 'S', isolation_tier: 'shared', plan_id: 'p', status: 'deleting', deletion_due_at: '2026-12-14T00:00:00.000Z' });
    expect(Object.keys(out)).not.toContain('createdBy');
    expect(Object.keys(out)).not.toContain('previous_status');
  });
});
