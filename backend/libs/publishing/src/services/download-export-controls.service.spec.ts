/**
 * @file    download-export-controls.service.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the controls: everything allowed until blocked, partial changes, repeats, the read at every request, and the walls between tenants.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/download-export-controls.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-006
 * @ac       AC-PUB-23, AC-PUB-24, AC-PUB-25, AC-PUB-26, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-16, API-REV-17
 * @subtask  ST-PUB01-006-BE-05
 */


import type { Caller } from '@pdf/tenancy';
import { InMemoryControls } from '../testing/in-memory-controls';
import { DownloadExportControlsService } from './download-export-controls.service';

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
  const mem = new InMemoryControls();
  const svc = new DownloadExportControlsService(source, mem, audit, () => new Date('2026-12-24T10:00:00Z'));
  return { svc, mem, written };
}
const P = { review_id: DOC };

describe('DownloadExportControlsService (US-PUB01-006)', () => {
  it('allows everything for a document whose controls were never set (AC-PUB-23)', async () => {
    const { svc } = setup();
    expect(await svc.getControls(TA, P)).toEqual({ documentId: DOC, download: true, print: true, copy: true, setBy: null, setAt: null, changed: false });
    expect(await svc.of(T1, DOC)).toEqual({ download: true, print: true, copy: true });
  });
  it('blocks what is asked, keeps the rest as it was, and records who and when without text (AC-PUB-23)', async () => {
    const { svc, written } = setup();
    const a = await svc.setControls(TA, P, { download: false });
    expect(a).toMatchObject({ download: false, print: true, copy: true, setBy: 'user-a', changed: true });
    const b = await svc.setControls(TA, P, { copy: false });
    expect(b).toMatchObject({ download: false, print: true, copy: false, changed: true });
    expect(written).toEqual([expect.objectContaining({ action: 'publication.controls_set', detail: { download: false, print: true, copy: true } }), expect.objectContaining({ detail: { download: false, print: true, copy: false } })]);
  });
  it('a repeat changes nothing, and allowing what was never blocked creates nothing', async () => {
    const { svc, mem, written } = setup();
    expect((await svc.setControls(TA, P, { download: true, print: true })).changed).toBe(false);
    expect(mem.store.size).toBe(0);
    await svc.setControls(TA, P, { print: false });
    expect((await svc.setControls(TA, P, { print: false })).changed).toBe(false);
    expect(written).toHaveLength(1);
  });
  it('is read again for every request so a block counts at once, and a block can be lifted (AC-PUB-24)', async () => {
    const { svc } = setup();
    await svc.setControls(TA, P, { download: false });
    expect((await svc.of(T1, DOC)).download).toBe(false);
    await svc.setControls(TA, P, { download: true });
    expect((await svc.of(T1, DOC)).download).toBe(true);
    expect(await svc.of(T2, DOC)).toEqual({ download: true, print: true, copy: true });
  });
  it('gives the same answer for another tenant, an unknown document and a bad identifier (AC-SEC-PUB-01)', async () => {
    const { svc, mem } = setup();
    expect(await code(svc.getControls(OTHER, P))).toBe('NOT_FOUND');
    expect(await code(svc.setControls(OTHER, P, { download: false }))).toBe('NOT_FOUND');
    for (const id of ['44444444-4444-4444-8444-444444444444', 'not-an-id', undefined]) expect(await code(svc.getControls(TA, { review_id: id }))).toBe('NOT_FOUND');
    expect(mem.store.size).toBe(0);
  });
  it('refuses a role that does not work on content and a body outside the contract, and records the refusal (AC-SEC-PUB-01, AC-SEC-PUB-02)', async () => {
    const { svc, mem, written } = setup();
    expect(await code(svc.setControls({ ...TA, role: 'A3' }, P, { download: false }))).toBe('FORBIDDEN');
    expect(await code(svc.setControls(TA, P, {}))).toBe('VALIDATION_FAILED');
    expect(await code(svc.setControls(TA, P, { download: 'no' }))).toBe('VALIDATION_FAILED');
    expect(mem.store.size).toBe(0);
    expect(written.map((w) => (w.detail as Record<string, unknown>).code)).toEqual(['VALIDATION_FAILED', 'VALIDATION_FAILED']);
  });
});
