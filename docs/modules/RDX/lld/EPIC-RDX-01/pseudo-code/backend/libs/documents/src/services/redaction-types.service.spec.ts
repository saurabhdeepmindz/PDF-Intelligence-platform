/**
 * @file    redaction-types.service.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the rules of the data types of a tenant. In plain words: a type is kept for the own tenant only, a name is used once per tenant, there is a limit, and the list never shows another tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/redaction-types.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-05
 */


import type { Caller } from '@pdf/tenancy';
import { MAX_CUSTOM_TYPES } from '../redaction/redaction-model';
import { InMemoryRedactionTypes } from '../testing/in-memory-redactions';
import { RedactionTypesService } from './redaction-types.service';

const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const A: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const outcome = async (p: Promise<unknown>): Promise<{ code: string; fields: string[] }> => { try { await p; return { code: 'none', fields: [] }; } catch (e) { return { code: (e as Error).message, fields: ((e as { fields?: Array<{ field: string }> }).fields ?? []).map((f) => f.field) }; } };

function setup() {
  const written: Array<Record<string, unknown>> = [];
  const repo = new InMemoryRedactionTypes();
  return { svc: new RedactionTypesService(repo, { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never, () => new Date('2026-12-25T10:00:00Z')), repo, written };
}

describe('RedactionTypesService (US-RDX01-001)', () => {
  it('keeps a type of the own tenant and records its size, never its mask (AC-RDX-04, AC-SEC-RDX-04)', async () => {
    const { svc, repo, written } = setup();
    const t = await svc.create(A, { name: 'student_no', mask: 'ST-9999-AA', label: 'Student number' });
    expect(t).toMatchObject({ tenantId: T1, name: 'student_no', label: 'Student number', mask: 'ST-9999-AA', createdBy: 'user-a' });
    expect(repo.rows).toHaveLength(1);
    expect(written).toEqual([expect.objectContaining({ action: 'redaction_type.created', detail: { mask_length: 10 } })]);
    expect(JSON.stringify(written)).not.toContain('ST-9999');
  });
  it('lists only the types of the own tenant, by name (AC-RDX-05)', async () => {
    const { svc } = setup();
    await svc.create(A, { name: 'zed_no', mask: 'ZZZ-999' });
    await svc.create(A, { name: 'alpha_no', mask: 'AAA-999' });
    await svc.create({ ...A, tenantId: T2 }, { name: 'beta_no', mask: 'BBB-999' });
    expect((await svc.list(A)).map((t) => t.name)).toEqual(['alpha_no', 'zed_no']);
    expect((await svc.list({ ...A, tenantId: T2 })).map((t) => t.name)).toEqual(['beta_no']);
  });
  it('refuses and records a name used twice, a bad body, the limit and a role without the right (AC-SEC-RDX-01, AC-SEC-RDX-02)', async () => {
    const { svc, written } = setup();
    await svc.create(A, { name: 'dup_no', mask: 'AAA-999' });
    expect(await outcome(svc.create(A, { name: 'dup_no', mask: 'BBB-999' }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name'] });
    expect(await outcome(svc.create(A, { name: 'x', mask: '1' }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name', 'mask'] });
    expect((await outcome(svc.create({ ...A, role: 'A6' }, { name: 'ok_no', mask: 'AAA-999' }))).code).toBe('FORBIDDEN');
    expect((await outcome(svc.list({ ...A, role: 'A6' }))).code).toBe('FORBIDDEN');
    for (let i = 1; i < MAX_CUSTOM_TYPES; i += 1) await svc.create(A, { name: `t_${i}x`, mask: 'AAA-999' });
    expect(await outcome(svc.create(A, { name: 'one_more', mask: 'AAA-999' }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name'] });
    expect(written.filter((w) => w.action === 'redaction_type.refused')).toHaveLength(3);
  });
});
