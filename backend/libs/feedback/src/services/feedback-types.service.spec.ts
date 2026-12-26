/**
 * @file    feedback-types.service.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of the feedback types service: the starting types, adding, translating, retiring, the walls between tenants, the roles and the audit entries.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/feedback-types.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-003
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @subtask  ST-FBK01-003-BE-01
 */


import { randomUUID } from 'node:crypto';
import { InMemoryFeedbackTypes } from '../testing/in-memory-feedback-types';
import { FeedbackTypesService } from './feedback-types.service';

const T1 = randomUUID();
const T2 = randomUUID();
const admin = (tenantId = T1) => ({ userId: 'u1', tenantId, role: 'A4' });
const endUser = { userId: 'u9', tenantId: T1, role: 'A6' };

function build() {
  const repo = new InMemoryFeedbackTypes();
  const audit: Array<Record<string, unknown>> = [];
  const service = new FeedbackTypesService(repo, { write: async (e) => { audit.push(e as unknown as Record<string, unknown>); } });
  return { repo, audit, service };
}

describe('FeedbackTypesService', () => {
  it('gives a tenant the four starting types on first use, once (AC-FBK-07)', async () => {
    const { service, repo } = build();
    const a = await service.list(admin(), {});
    expect(a.map((t) => t.key)).toEqual(['suggestion', 'question', 'concern', 'general_comment']);
    await service.list(admin(), {});
    expect(repo.rows.filter((r) => r.tenantId === T1)).toHaveLength(4);
    expect(await service.defaultKey(T1)).toBe('general_comment');
  });
  it('lets a tenant add a type with names in other languages and shows the name in the language asked for (AC-FBK-06, AC-FBK-09)', async () => {
    const { service, audit } = build();
    const t = await service.create(admin(), { key: 'praise', label: 'Praise', labels: { hi: 'प्रशंसा' } });
    expect(t).toMatchObject({ key: 'praise', retired: false, name: 'Praise' });
    expect((await service.list(admin(), { language: 'hi' })).find((x) => x.key === 'praise')?.name).toBe('प्रशंसा');
    expect((await service.list(admin(), { language: 'fr' })).find((x) => x.key === 'praise')?.name).toBe('Praise');
    expect((await service.list(admin(), { language: 'bad language' })).find((x) => x.key === 'praise')?.name).toBe('Praise');
    expect(audit.filter((a) => a.action === 'feedback_type.created')).toHaveLength(1);
  });
  it('refuses a key that the tenant already uses, including a starting type, and records the refusal', async () => {
    const { service, audit } = build();
    await expect(service.create(admin(), { key: 'question', label: 'Q' })).rejects.toMatchObject({ message: 'VALIDATION_FAILED', fields: [{ field: 'key' }] });
    await expect(service.create(admin(), { key: 'bad key', label: 'Q' })).rejects.toThrow('VALIDATION_FAILED');
    expect(audit.filter((a) => a.action === 'feedback_type.refused' && a.result === 'refused')).toHaveLength(2);
  });
  it('holds at most 50 types of a tenant', async () => {
    const { service } = build();
    for (let i = 0; i < 46; i++) await service.create(admin(), { key: `type_${i}`, label: `T${i}` });
    await expect(service.create(admin(), { key: 'one_more', label: 'x' })).rejects.toMatchObject({ fields: [{ field: 'key' }] });
  });
  it('retires a type instead of deleting it: the type stays listed, old feedback keeps it and new feedback cannot use it (AC-FBK-08)', async () => {
    const { service } = build();
    const q = (await service.list(admin(), {})).find((t) => t.key === 'question');
    const done = await service.update(admin(), { type_id: q?.id }, { retired: true });
    expect(done.retired).toBe(true);
    expect((await service.list(admin(), {})).map((t) => t.key)).toContain('question');
    expect(await service.resolve(T1, 'question')).toBeUndefined();
    expect(await service.resolve(T1, 'concern')).toMatchObject({ key: 'concern' });
    expect((await service.update(admin(), { type_id: q?.id }, { retired: false })).retired).toBe(false);
    expect(await service.resolve(T1, 'question')).toMatchObject({ key: 'question' });
  });
  it('refuses to retire the last type in use and falls back to another default when General Comment is retired', async () => {
    const { service } = build();
    const all = await service.list(admin(), {});
    for (const t of all.slice(0, 3)) await service.update(admin(), { type_id: t.id }, { retired: true });
    await expect(service.update(admin(), { type_id: all[3].id }, { retired: true })).rejects.toMatchObject({ fields: [{ field: 'retired' }] });
    await service.update(admin(), { type_id: all[0].id }, { retired: false });
    await service.update(admin(), { type_id: all[3].id }, { retired: true });
    expect(await service.defaultKey(T1)).toBe('suggestion');
  });
  it('changes the name and the translations of a type', async () => {
    const { service } = build();
    const c = (await service.list(admin(), {})).find((t) => t.key === 'concern');
    const done = await service.update(admin(), { type_id: c?.id }, { label: 'Worry', labels: { hi: 'चिंता' } });
    expect(done).toMatchObject({ label: 'Worry', labels: { hi: 'चिंता' }, key: 'concern' });
  });
  it('keeps the types of one tenant away from another and finds nothing for a bad identifier', async () => {
    const { service, audit } = build();
    const mine = (await service.list(admin(), {}))[0];
    await expect(service.update(admin(T2), { type_id: mine.id }, { retired: true })).rejects.toThrow('NOT_FOUND');
    for (const bad of [undefined, 5, 'x', '../etc', randomUUID()]) await expect(service.update(admin(), { type_id: bad }, { retired: true })).rejects.toThrow('NOT_FOUND');
    expect((await service.list(admin(T2), {})).map((t) => t.id)).not.toContain(mine.id);
    expect(audit.filter((a) => (a.detail as { code?: string } | undefined)?.code === 'NOT_FOUND')).toHaveLength(6);
  });
  it('lets an end user read the types but not set them up, and refuses a platform administrator', async () => {
    const { service } = build();
    expect(await service.list(endUser, {})).toHaveLength(4);
    await expect(service.create(endUser, { key: 'x_y', label: 'x' })).rejects.toThrow('FORBIDDEN');
    await expect(service.update(endUser, { type_id: randomUUID() }, { retired: true })).rejects.toThrow('FORBIDDEN');
    await expect(service.list({ userId: 'p', tenantId: T1, role: 'A3' }, {})).rejects.toThrow('FORBIDDEN');
  });
});
