/**
 * @file    audience-access-rules.service.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the audience: read, set, repeat, change at once, the check at every opening, and the walls between tenants.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/audience-access-rules.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-002
 * @ac       AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-11, API-REV-12
 * @subtask  ST-PUB01-002-BE-05
 */


import type { Caller } from '@pdf/tenancy';
import { InMemoryAudience } from '../testing/in-memory-audience';
import { AudienceAccessRulesService } from './audience-access-rules.service';

const DOC = '11111111-1111-4111-8111-111111111111';
const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const TA: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const OTHER: Caller = { userId: 'user-b', tenantId: T2, role: 'A4' };
const code = async (p: Promise<unknown>): Promise<string> => { try { await p; return 'none'; } catch (e) { return (e as Error).message; } };

function setup() {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const source = { find: async (t: string, id: string) => (t === T1 && id === DOC ? { documentId: DOC, version: 1, revision: 2, status: 'approved' } : undefined) };
  const mem = new InMemoryAudience();
  let tick = 0;
  const svc = new AudienceAccessRulesService(source, mem, audit, () => new Date(Date.UTC(2026, 11, 24, 10, 0, tick++)));
  return { svc, mem, written };
}
const P = { review_id: DOC };

describe('AudienceAccessRulesService (US-PUB01-002)', () => {
  it('answers all users for a document whose audience was never set (AC-PUB-06)', async () => {
    const { svc } = setup();
    expect(await svc.getAudience(TA, P)).toEqual({ documentId: DOC, mode: 'all', roles: [], groups: [], setBy: null, setAt: null, published: false, changed: false });
  });
  it('sets chosen roles and groups, records who and when, and reads them back (AC-PUB-06, AC-PUB-07)', async () => {
    const { svc, written } = setup();
    const a = await svc.setAudience(TA, P, { mode: 'selected', roles: ['Clinician'], groups: ['ward-7'] });
    expect(a).toMatchObject({ mode: 'selected', roles: ['Clinician'], groups: ['ward-7'], setBy: 'user-a', changed: true });
    expect(await svc.getAudience(TA, P)).toMatchObject({ mode: 'selected', roles: ['Clinician'], setAt: new Date('2026-12-24T10:00:00Z') });
    expect(written).toEqual([expect.objectContaining({ action: 'publication.audience_set', result: 'success', detail: { mode: 'selected', roles: 1, groups: 1, was: 'all', published: false } })]);
    expect(JSON.stringify(written)).not.toContain('Clinician');
  });
  it('a repeat of the same audience changes nothing and is not recorded again, whatever the order of the names', async () => {
    const { svc, written } = setup();
    await svc.setAudience(TA, P, { mode: 'selected', roles: ['A', 'B'] });
    const b = await svc.setAudience(TA, P, { mode: 'selected', roles: ['B', 'A'] });
    expect(b.changed).toBe(false);
    expect((await svc.setAudience(TA, P, { mode: 'all' })).changed).toBe(true);
    expect((await svc.setAudience(TA, P, { mode: 'all' })).changed).toBe(false);
    expect(written).toHaveLength(2);
  });
  it('setting all users on a document never set changes nothing', async () => {
    const { svc, mem, written } = setup();
    expect((await svc.setAudience(TA, P, { mode: 'all' })).changed).toBe(false);
    expect(mem.store.size).toBe(0);
    expect(written).toEqual([]);
  });
  it('checks the audience at every opening and a change counts for the next request (AC-PUB-08, AC-PUB-09)', async () => {
    const { svc } = setup();
    const clinician = { roles: ['Clinician'], groups: [] };
    expect(await svc.mayOpen(T1, DOC, { roles: [], groups: [] })).toBe(true);
    await svc.setAudience(TA, P, { mode: 'selected', roles: ['Auditor'] });
    expect(await svc.mayOpen(T1, DOC, clinician)).toBe(false);
    await svc.setAudience(TA, P, { mode: 'selected', roles: ['Auditor', 'Clinician'] });
    expect(await svc.mayOpen(T1, DOC, clinician)).toBe(true);
    await svc.setAudience(TA, P, { mode: 'selected', roles: ['Auditor'] });
    expect(await svc.mayOpen(T1, DOC, clinician)).toBe(false);
    expect(await svc.mayOpen(T2, DOC, { roles: ['Auditor'], groups: [] })).toBe(true);
  });
  it('shows the published flag from the publication', async () => {
    const { svc, mem } = setup();
    await svc.setAudience(TA, P, { mode: 'selected', groups: ['g'] });
    mem.publishedIds.add(DOC);
    expect((await svc.getAudience(TA, P)).published).toBe(true);
  });
  it('gives the same answer for another tenant, an unknown document and a bad identifier (AC-SEC-PUB-01)', async () => {
    const { svc, mem } = setup();
    expect(await code(svc.getAudience(OTHER, P))).toBe('NOT_FOUND');
    expect(await code(svc.setAudience(OTHER, P, { mode: 'all' }))).toBe('NOT_FOUND');
    for (const id of ['44444444-4444-4444-8444-444444444444', 'not-an-id', undefined, 3]) expect(await code(svc.getAudience(TA, { review_id: id }))).toBe('NOT_FOUND');
    expect(mem.store.size).toBe(0);
  });
  it('refuses a role that does not work on content and a body outside the contract, and records the refusal (AC-SEC-PUB-01, AC-SEC-PUB-02)', async () => {
    const { svc, mem, written } = setup();
    expect(await code(svc.getAudience({ ...TA, role: 'A3' }, P))).toBe('FORBIDDEN');
    expect(await code(svc.setAudience({ ...TA, role: 'A3' }, P, { mode: 'all' }))).toBe('FORBIDDEN');
    expect(await code(svc.setAudience(TA, P, { mode: 'selected' }))).toBe('VALIDATION_FAILED');
    expect(await code(svc.setAudience(TA, P, { mode: 'all', status: 'published' }))).toBe('VALIDATION_FAILED');
    expect(mem.store.size).toBe(0);
    expect(written.map((w) => (w.detail as Record<string, unknown>).code)).toEqual(['VALIDATION_FAILED', 'VALIDATION_FAILED']);
  });
});
