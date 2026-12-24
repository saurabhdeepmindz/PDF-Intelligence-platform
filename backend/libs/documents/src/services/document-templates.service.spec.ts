/**
 * @file    document-templates.service.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the rules of the templates. In plain words: a template is kept for the own tenant only, a name is used once per tenant, and the list never shows another tenant's template.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/services/document-templates.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-05
 */


import type { Caller } from '@pdf/tenancy';
import { InMemoryTemplates } from '../testing/in-memory-templates';
import { DocumentTemplatesService } from './document-templates.service';

const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const A: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const B: Caller = { userId: 'user-b', tenantId: T2, role: 'A4' };
const outcome = async (p: Promise<unknown>): Promise<{ code: string; fields: string[] }> => { try { await p; return { code: 'none', fields: [] }; } catch (e) { return { code: (e as Error).message, fields: ((e as { fields?: Array<{ field: string }> }).fields ?? []).map((f) => f.field) }; } };

function setup() {
  const written: Array<Record<string, unknown>> = [];
  const repo = new InMemoryTemplates();
  return { svc: new DocumentTemplatesService(repo, { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never, () => new Date('2026-12-25T10:00:00Z')), repo, written };
}

describe('DocumentTemplatesService (US-GEN01-004)', () => {
  it('keeps a template of the own tenant with its blanks and records numbers only (AC-GEN-15, AC-SEC-GEN-04)', async () => {
    const { svc, repo, written } = setup();
    const t = await svc.create(A, { name: 'Offer', kind: 'letter', body: 'Dear {{name}}, joining {{date}} secret-text' });
    expect(t).toMatchObject({ tenantId: T1, name: 'Offer', kind: 'letter', placeholders: ['name', 'date'], createdBy: 'user-a' });
    expect(repo.rows).toHaveLength(1);
    expect(written).toEqual([expect.objectContaining({ action: 'template.created', tenantId: T1, detail: { kind: 'letter', blanks: 2, chars: 43 } })]);
    expect(JSON.stringify(written)).not.toContain('secret-text');
  });
  it('lists only the templates of the own tenant, by name (AC-GEN-16)', async () => {
    const { svc } = setup();
    await svc.create(A, { name: 'B', kind: 'report', body: 'x' });
    await svc.create(A, { name: 'A', kind: 'letter', body: 'x' });
    await svc.create(B, { name: 'Other', kind: 'letter', body: 'x' });
    expect((await svc.list(A)).map((t) => t.name)).toEqual(['A', 'B']);
    expect((await svc.list(B)).map((t) => t.name)).toEqual(['Other']);
  });
  it('lets two tenants use the same name but not one tenant twice', async () => {
    const { svc, repo } = setup();
    await svc.create(A, { name: 'Same', kind: 'letter', body: 'x' });
    await svc.create(B, { name: 'Same', kind: 'letter', body: 'x' });
    expect(await outcome(svc.create(A, { name: 'Same', kind: 'report', body: 'y' }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name'] });
    expect(repo.rows).toHaveLength(2);
  });
  it('refuses a bad request with the field and keeps nothing; refuses a role that is not allowed (AC-SEC-GEN-01, AC-SEC-GEN-02)', async () => {
    const { svc, repo, written } = setup();
    expect(await outcome(svc.create(A, { name: 'x', kind: 'poster', body: 'y' }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['kind'] });
    expect(repo.rows).toHaveLength(0);
    expect(written).toEqual([expect.objectContaining({ action: 'template.refused', result: 'refused' })]);
    expect((await outcome(svc.create({ ...A, role: 'A5' }, { name: 'x', kind: 'letter', body: 'y' }))).code).toBe('FORBIDDEN');
    expect((await outcome(svc.list({ ...A, role: 'A6' }))).code).toBe('FORBIDDEN');
  });
});
