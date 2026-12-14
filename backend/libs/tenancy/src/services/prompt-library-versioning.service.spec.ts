/**
 * @file    prompt-library-versioning.service.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the prompt library service. In plain words: these tests prove versions are kept, one is active, switching back is one step, a tenant overrides only for itself and the text never reaches the audit trail.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-007-S02
 * @story    US-AIG01-007
 * @ac       AC-AIG-08, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @subtask  ST-AIG01-007-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryPrompts } from '../testing/in-memory-prompts';
import { MAX_PROMPT_VERSIONS } from '../prompt-rules';
import { PromptLibraryVersioningService } from './prompt-library-versioning.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: '00000000-0000-4000-8000-000000000002', role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
const SECRET_TEXT = 'Extract the invoice number and total; secret-marker-123.';

function build(status = 'active') {
  const prompts = new InMemoryPrompts();
  const rows: Record<string, unknown>[] = [];
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  const service = new PromptLibraryVersioningService(prompts, { statusOf: async () => status }, new RequestValidator(), { write: async (e) => { rows.push(e as unknown as Record<string, unknown>); } }, idem);
  return { service, prompts, rows };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const make = (s: ReturnType<typeof build>, who = ADMIN, extra: Record<string, unknown> = {}, text = SECRET_TEXT) => s.service.createPromptVersion(who, { task: 'extract', text, ...extra });

describe('PromptLibraryVersioningService', () => {
  it('saves each change as the next draft version and keeps the earlier ones', async () => {
    const s = build();
    const a = await make(s);
    const b = await make(s, ADMIN, {}, `${SECRET_TEXT} second`);
    expect([a.version, a.state, b.version, b.state]).toEqual([1, 'draft', 2, 'draft']);
    expect((await s.service.listPrompts(ADMIN, {})).items.map((p) => p.version)).toEqual([1, 2]);
    expect((await make(s, ADMIN, { document_type: 'invoice' })).version).toBe(1);
  });
  it('approving makes a version the only active one of its slot, and approving an earlier one switches back in one step', async () => {
    const s = build();
    const a = await make(s);
    const b = await make(s, ADMIN, {}, `${SECRET_TEXT} second`);
    expect((await s.service.approvePromptVersion(ADMIN, { prompt_id: a.id }, undefined)).state).toBe('active');
    await s.service.approvePromptVersion(ADMIN, { prompt_id: b.id }, {});
    const states = (id: string) => s.prompts.rows.get(id)?.state;
    expect([states(a.id), states(b.id)]).toEqual(['retired', 'active']);
    await s.service.approvePromptVersion(ADMIN, { prompt_id: a.id }, {});
    expect([states(a.id), states(b.id)]).toEqual(['active', 'retired']);
    expect(s.rows.filter((r) => r.action === 'prompt.approved').at(-1)).toMatchObject({ detail: { version: 1, replaced_version: 2 } });
  });
  it('refuses approving the version that is already active', async () => {
    const s = build();
    const a = await make(s);
    await s.service.approvePromptVersion(ADMIN, { prompt_id: a.id }, {});
    expect(await code(s.service.approvePromptVersion(ADMIN, { prompt_id: a.id }, {}))).toBe('PROMPT_STATE_NOT_ALLOWED');
  });
  it('a tenant overrides for itself only; the platform prompt and other tenants are untouched', async () => {
    const s = build();
    const p = await make(s);
    await s.service.approvePromptVersion(ADMIN, { prompt_id: p.id }, {});
    const o = await make(s, T1, {}, `${SECRET_TEXT} override`);
    expect(o).toMatchObject({ scope: 'tenant', version: 1 });
    await s.service.approvePromptVersion(T1, { prompt_id: o.id }, {});
    expect(await code(s.service.approvePromptVersion(T2, { prompt_id: o.id }, {}))).toBe('PROMPT_NOT_FOUND');
    expect(await code(s.service.approvePromptVersion(T1, { prompt_id: p.id }, {}))).toBe('PROMPT_NOT_FOUND');
    expect(s.prompts.rows.get(p.id)?.state).toBe('active');
    const mine = await s.service.listPrompts(T1, {});
    expect(mine.items.map((x) => [x.scope, x.overridden])).toEqual([['platform', true], ['tenant', undefined]]);
    expect((await s.service.listPrompts(T2, {})).items.map((x) => [x.scope, x.overridden])).toEqual([['platform', false]]);
  });
  it('a tenant sees only the active platform versions, never the drafts', async () => {
    const s = build();
    await make(s);
    expect((await s.service.listPrompts(T1, {})).items).toEqual([]);
    expect((await s.service.listPrompts(ADMIN, {})).items).toHaveLength(1);
  });
  it('lists with filters and pages', async () => {
    const s = build();
    for (let i = 0; i < 3; i += 1) await make(s, ADMIN, {}, `${SECRET_TEXT} ${i}`);
    await make(s, ADMIN, { document_type: 'invoice' });
    const first = await s.service.listPrompts(ADMIN, { limit: 3 });
    expect(first.items).toHaveLength(3);
    expect((await s.service.listPrompts(ADMIN, { limit: 3, cursor: first.nextCursor })).items).toHaveLength(1);
    expect((await s.service.listPrompts(ADMIN, { document_type: 'invoice' })).items).toHaveLength(1);
    expect((await s.service.listPrompts(ADMIN, { state: 'active' })).items).toEqual([]);
  });
  it('resolves the tenant override first, then the platform prompt for the document type, then for the task, and names the version', async () => {
    const s = build();
    const task = await make(s);
    const typed = await make(s, ADMIN, { document_type: 'invoice' }, `${SECRET_TEXT} typed`);
    for (const p of [task, typed]) await s.service.approvePromptVersion(ADMIN, { prompt_id: p.id }, {});
    expect(await s.service.resolveActivePrompt(T1.tenantId, 'extract', 'invoice')).toMatchObject({ promptId: typed.id, version: 1, source: 'platform' });
    expect(await s.service.resolveActivePrompt(T1.tenantId, 'extract', 'receipt')).toMatchObject({ promptId: task.id });
    const o = await make(s, T1, { document_type: 'invoice' }, `${SECRET_TEXT} mine`);
    await s.service.approvePromptVersion(T1, { prompt_id: o.id }, {});
    expect(await s.service.resolveActivePrompt(T1.tenantId, 'extract', 'invoice')).toMatchObject({ promptId: o.id, source: 'tenant' });
    expect(await s.service.resolveActivePrompt(T2.tenantId, 'extract', 'invoice')).toMatchObject({ source: 'platform' });
    expect(await s.service.resolveActivePrompt(T1.tenantId, 'classify')).toBeUndefined();
  });
  it('refuses other roles, a closed tenant, bad fields and the version limit; each refusal is audited', async () => {
    const s = build();
    expect(await code(s.service.listPrompts(OTHER, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.createPromptVersion(OTHER, { task: 'extract', text: SECRET_TEXT }))).toBe('FORBIDDEN');
    expect(await code(build('deleting').service.createPromptVersion(T1, { task: 'extract', text: SECRET_TEXT }))).toBe('TRANSITION_REFUSED');
    expect(await code(s.service.createPromptVersion(ADMIN, { task: 'extract', text: 'tiny' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.approvePromptVersion(ADMIN, { prompt_id: 'x' }, {}))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.approvePromptVersion(ADMIN, { prompt_id: '00000000-0000-4000-a000-0000000000ff' }, {}))).toBe('PROMPT_NOT_FOUND');
    for (let i = 0; i < MAX_PROMPT_VERSIONS; i += 1) await s.prompts.create({ kind: 'prompt-tx' }, { scopeKey: 'platform', task: 'answer', text: SECRET_TEXT, actorId: 'a' });
    expect(await code(make(s))).toBe('PROMPT_LIMIT_REACHED');
    expect(s.rows.filter((r) => r.action === 'prompt.refused').length).toBe(4);
  });
  it('the text never reaches the audit trail, and a repeated request with the same key saves one version', async () => {
    const s = build();
    const a = await s.service.createPromptVersion(ADMIN, { task: 'extract', text: SECRET_TEXT }, 'k1');
    const b = await s.service.createPromptVersion(ADMIN, { task: 'extract', text: SECRET_TEXT }, 'k1');
    expect(b.id).toBe(a.id);
    expect(s.prompts.rows.size).toBe(1);
    await code(s.service.createPromptVersion(ADMIN, { task: 'extract', text: 'x' }));
    expect(JSON.stringify(s.rows)).not.toContain('secret-marker-123');
  });
  it('a failed save leaves no version behind', async () => {
    const s = build();
    const broken = Object.assign(Object.create(s.prompts) as InMemoryPrompts, { count: async () => MAX_PROMPT_VERSIONS });
    const failing = new PromptLibraryVersioningService(broken, { statusOf: async () => 'active' }, new RequestValidator(), { write: async () => undefined }, { intercept: async (_t, _k, run) => run() });
    expect(await code(failing.createPromptVersion(ADMIN, { task: 'extract', text: SECRET_TEXT }))).toBe('PROMPT_LIMIT_REACHED');
    expect(s.prompts.rows.size).toBe(0);
  });
});
