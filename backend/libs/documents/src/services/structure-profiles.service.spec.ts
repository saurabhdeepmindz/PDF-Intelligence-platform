/**
 * @file    structure-profiles.service.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the document type profiles of a tenant. In plain words: a tenant defines and changes profiles, every change is a new version, another tenant never sees them, wrong profiles are refused naming the field, and the audit trail holds no words.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-010
 * @ac       AC-STR-37, AC-STR-38, AC-STR-39, AC-STR-40
 * @contract none
 * @subtask  ST-STR01-010-BE-01
 */


import { InMemoryStructureProfiles } from '../testing/in-memory-structure-profiles';
import { ADMIN, OTHER, TA, code } from '../testing/structure-fixture';
import { StructureProfilesService } from './structure-profiles.service';

function setup(status = 'active') {
  const repo = new InMemoryStructureProfiles();
  const entries: Array<Record<string, unknown>> = [];
  const svc = new StructureProfilesService(repo, { statusOf: async () => status }, { write: async (e: Record<string, unknown>) => { entries.push(e); } } as never);
  return { repo, entries, svc };
}
const input = (word = 'Article') => ({ code: 'bye-law', name: 'Bye-law', docType: 'bye-law', words: [{ word, level: 1 }] });

describe('StructureProfilesService (US-STR01-010)', () => {
  it('defines a profile and makes a new version of it with each change (AC-STR-37, AC-STR-40)', async () => {
    const s = setup();
    expect(await s.svc.define(TA, input('Chapter'))).toMatchObject({ code: 'bye-law', version: 1, createdBy: TA.userId });
    expect(await s.svc.define(TA, input())).toMatchObject({ version: 2 });
    expect((await s.svc.get(TA, 'bye-law')).version).toBe(2);
    expect((await s.svc.get(TA, 'bye-law', 1)).definition.words[0].word).toBe('Chapter');
    expect((await s.svc.list(TA)).map((r) => [r.code, r.version])).toEqual([['bye-law', 2]]);
  });
  it('keeps a profile with its tenant: another tenant finds nothing and may use the same code (AC-STR-39)', async () => {
    const s = setup();
    await s.svc.define(TA, input());
    expect(await code(s.svc.get(OTHER, 'bye-law'))).toBe('NOT_FOUND');
    expect(await s.svc.list(OTHER)).toEqual([]);
    expect((await s.svc.define(OTHER, input('Clause'))).version).toBe(1);
    expect((await s.svc.get(TA, 'bye-law')).definition.words[0].word).toBe('Article');
  });
  it('refuses a wrong profile, naming the fields, and keeps nothing', async () => {
    const s = setup();
    const e = await s.svc.define(TA, { code: 'X', name: '', docType: 'novel', words: [{ word: '(a+)+', level: 9 }] }).catch((x: Error & { fields?: Array<{ field: string }> }) => x);
    expect((e as Error).message).toBe('VALIDATION_FAILED');
    expect((e as { fields: Array<{ field: string }> }).fields.map((f) => f.field)).toEqual(['code', 'name', 'doc_type', 'words[0].word', 'words[0].level']);
    expect(s.repo.rows).toEqual([]);
  });
  it('is refused for another role and for a closed tenant', async () => {
    const s = setup();
    expect(await code(s.svc.define(ADMIN, input()))).toBe('FORBIDDEN');
    expect(await code(setup('removed').svc.define(TA, input()))).toBe('TRANSITION_REFUSED');
  });
  it('writes who defined which profile and version in the audit trail, never the words', async () => {
    const s = setup();
    await s.svc.define(TA, input('SecretWord'));
    await code(s.svc.define(OTHER, { ...input(), docType: 'novel' }));
    expect(s.entries[0]).toMatchObject({ action: 'structure.profile_defined', actorId: TA.userId, detail: { code: 'bye-law', version: 1, doc_type: 'bye-law', words: 1 } });
    expect(JSON.stringify(s.entries)).not.toContain('SecretWord');
    expect(s.entries[1]).toMatchObject({ action: 'structure.refused', result: 'refused' });
  });
});
