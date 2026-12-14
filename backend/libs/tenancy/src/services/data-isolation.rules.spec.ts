/**
 * @file    data-isolation.rules.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the data isolation rules inside operations. In plain words: these tests prove a cross-tenant attempt is refused and
 * written to the audit trail, that content of another tenant never comes back, and that the allowed case writes nothing.
 *
 * @tc       TC-TEN01-005-J01, TC-TEN01-005-J02, TC-TEN01-005-J03, TC-TEN01-005-J04
 * @story    US-TEN01-005
 * @ac       AC-TEN-03, AC-TEN-04, AC-TEN-05, AC-TEN-06
 * @contract none
 * @subtask  ST-TEN01-005-BE-01
 */
import type { AuditEntryInput } from '@pdf/audit-analytics';
import { DataIsolationRules } from './data-isolation.rules';

const A = 'tenant-a';
const B = 'tenant-b';
const ADMIN = { userId: 'u-admin', tenantId: 'platform', role: 'A3' };
const TA = { userId: 'u-ta', tenantId: A, role: 'A4' };

function build(auditDown = false) {
  const entries: AuditEntryInput[] = [];
  const rules = new DataIsolationRules({ write: async (e) => { if (auditDown) throw new Error('AUDIT_DOWN'); entries.push(e); } });
  return { rules, entries };
}

describe('DataIsolationRules', () => {
  it('J01 checkFR153_1: gives the tenant its own places and writes no audit entry', () => {
    const { rules, entries } = build();
    expect(rules.checkFR153_1('/data', A).documentDir).toContain(A);
    expect(entries).toHaveLength(0);
  });

  it('J02 checkFR153_2: ties an own or unnamed request to the caller tenant', async () => {
    const { rules, entries } = build();
    expect(await rules.checkFR153_2(TA, undefined)).toBe(A);
    expect(await rules.checkFR153_2(TA, A)).toBe(A);
    expect(await rules.checkFR153_2(ADMIN, B)).toBe(B);
    expect(entries).toHaveLength(0);
  });

  it('J02 and J04: a tenant administrator naming another tenant is refused and the attempt is audited (who, which tenant, result)', async () => {
    const { rules, entries } = build();
    await expect(rules.checkFR153_2(TA, B)).rejects.toThrow('CROSS_TENANT_REFUSED');
    expect(entries).toEqual([expect.objectContaining({ actorId: 'u-ta', action: 'isolation.cross_tenant_refused', tenantId: A, targetId: B, result: 'refused' })]);
  });

  it('a request tied to no tenant is refused and audited', async () => {
    const { rules, entries } = build();
    await expect(rules.checkFR153_2(ADMIN, undefined)).rejects.toThrow('TENANT_REQUIRED');
    expect(entries[0]).toMatchObject({ result: 'refused', detail: { reason: 'TENANT_REQUIRED' } });
  });

  it('J03 checkFR153_3: returns the records when all are the tenant\'s', async () => {
    const { rules, entries } = build();
    const recs = [{ tenantId: A, id: 1 }, { tenantId: A, id: 2 }];
    expect(await rules.checkFR153_3(TA, A, recs)).toEqual(recs);
    expect(entries).toHaveLength(0);
  });

  it('J03 and J04: one foreign record in a result refuses the whole result, returns nothing and is audited with the count only', async () => {
    const { rules, entries } = build();
    const recs = [{ tenantId: A, id: 1 }, { tenantId: B, id: 2, title: 'secret title' }];
    await expect(rules.checkFR153_3(TA, A, recs)).rejects.toThrow('CROSS_TENANT_REFUSED');
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ action: 'isolation.foreign_content_refused', result: 'refused', detail: { foreignCount: 1 } });
    expect(JSON.stringify(entries)).not.toContain('secret title');
  });

  it('J04 checkFR153_4: when the audit trail is down the refusal still happens (the answer is refused, not allowed)', async () => {
    const { rules } = build(true);
    await expect(rules.checkFR153_2(TA, B)).rejects.toThrow('CROSS_TENANT_REFUSED');
  });

  it('J04: records a refusal on request with the actor, the place and the tenant asked for', async () => {
    const { rules, entries } = build();
    await rules.checkFR153_4(TA, 'search', B);
    expect(entries[0]).toMatchObject({ actorId: 'u-ta', action: 'isolation.cross_tenant_refused', tenantId: A, targetId: B, detail: { where: 'search' } });
  });
});
