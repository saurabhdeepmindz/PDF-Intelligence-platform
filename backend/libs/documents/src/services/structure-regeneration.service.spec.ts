/**
 * @file    structure-regeneration.service.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the re-generation on real PDF files. In plain words: the whole document, some pages or one section is built again; the earlier build stays as a numbered version; who asked, the range and the model are recorded; the parts outside the range stay as they were; wrong requests, other tenants and other roles are refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-009
 * @ac       AC-STR-33, AC-STR-34, AC-STR-35, AC-STR-36
 * @contract API-CNT-07
 * @subtask  ST-STR01-009-BE-01
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { InMemoryStructureProfiles } from '../testing/in-memory-structure-profiles';
import { InMemoryStructureVersions } from '../testing/in-memory-structure-versions';
import { ADMIN, OTHER, TA, build, code } from '../testing/structure-fixture';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import { LargeDocumentService } from './large-document.service';
import { StructuredOutputService } from './structured-output.service';
import { StructureRegenerationService } from './structure-regeneration.service';

async function setup() {
  const s = await build();
  const operations = new InMemoryOperations(), versions = new InMemoryStructureVersions(), profiles = new InMemoryStructureProfiles();
  const entries: Array<Record<string, unknown>> = [];
  const audit = { write: async (e: Record<string, unknown>) => { entries.push(e); } };
  const svc = new StructureRegenerationService(operations, s.docs, { statusOf: async () => 'active' }, new RequestValidator(), audit as never, { intercept: async <T>(_t: string, _k: string, run: () => Promise<T>) => run() } as never, s.layout, versions, { rules: null, 'stand-in-structure-1': new StandInStructureModel() }, 'stand-in-structure-1', undefined, undefined, profiles);
  const read = new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, null), undefined, undefined, versions);
  return { ...s, operations, versions, profiles, entries, svc, read };
}

describe('StructureRegenerationService (US-STR01-009)', () => {
  it('builds the whole document again, keeps each build as a numbered version, and records who asked, the range and the model (AC-STR-33, AC-STR-35)', async () => {
    const s = await setup();
    const a = await s.svc.regenerate(TA, s.id, {});
    const b = await s.svc.regenerate(TA, s.id, { model: 'rules', profile: 'extract_and_structure' });
    expect([a.state, a.structureVersion, a.scope.kind, a.model]).toEqual(['completed', 1, 'all', 'stand-in-structure-1']);
    expect([b.structureVersion, b.model]).toEqual([2, 'rules']);
    expect(s.versions.rows.map((r) => [r.number, r.requestedBy, r.model, r.profile, r.operationId === a.jobId || r.operationId === b.jobId])).toEqual([[1, TA.userId, 'stand-in-structure-1', null, true], [2, TA.userId, 'rules', 'extract_and_structure', true]]);
    expect(s.operations.rows.map((r) => [r.kind, r.state, r.requestedBy])).toEqual([['structure', 'completed', TA.userId], ['structure', 'completed', TA.userId]]);
    expect(s.versions.rows[0].result.document.sections).toHaveLength(4);
  });
  it('builds some pages again and leaves everything outside the range as it was (AC-STR-34)', async () => {
    const s = await setup();
    await s.svc.regenerate(TA, s.id, {});
    const r = await s.svc.regenerate(TA, s.id, { pages: '2' });
    expect(r.scope).toEqual({ kind: 'pages', fromPage: 2, toPage: 2, sectionId: null });
    const [first, second] = s.versions.rows;
    expect(second.result.document.sections.filter((x) => x.heading!.page === 1)).toEqual(first.result.document.sections.filter((x) => x.heading!.page === 1));
    expect(second.result.document.sections.map((x) => x.title)).toEqual(['Introduction', 'Purpose', 'Results', 'Detail']);
    expect(second.scope).toEqual(r.scope);
  });
  it('builds one section again, taking its pages from the last build', async () => {
    const s = await setup();
    expect(await code(s.svc.regenerate(TA, s.id, { section_id: 's2' }))).toBe('VALIDATION_FAILED');
    await s.svc.regenerate(TA, s.id, {});
    const r = await s.svc.regenerate(TA, s.id, { section_id: 's2' });
    expect(r.scope).toEqual({ kind: 'section', fromPage: 2, toPage: 2, sectionId: 's2' });
    expect(await code(s.svc.regenerate(TA, s.id, { section_id: 's9' }))).toBe('VALIDATION_FAILED');
  });
  it('shows the last build to the structure route, and an earlier one when its number is asked for (AC-STR-35)', async () => {
    const s = await setup();
    expect((await s.read.getContentStructure(TA, { document_id: s.id }, {})).generated).toBeNull();
    await s.svc.regenerate(TA, s.id, {}); await s.svc.regenerate(TA, s.id, { model: 'rules' });
    const last = await s.read.getContentStructure(TA, { document_id: s.id }, {});
    expect(last.generated).toMatchObject({ number: 2, model: 'rules', requestedBy: TA.userId, scope: { kind: 'all' } });
    expect((await s.read.getContentStructure(TA, { document_id: s.id }, { structure_version: '1' })).generated).toMatchObject({ number: 1, model: 'stand-in-structure-1' });
    expect(await code(s.read.getContentStructure(TA, { document_id: s.id }, { structure_version: '7' }))).toBe('NOT_FOUND');
    expect(await code(s.read.getContentStructure(TA, { document_id: s.id }, { structure_version: '0' }))).toBe('VALIDATION_FAILED');
  });
  it('builds with a document type profile of the tenant and records the profile and its version in the result (AC-STR-38, AC-STR-40)', async () => {
    const s = await setup();
    await s.profiles.save({ tenantId: TA.tenantId, code: 'plain', name: 'Plain', docType: 'report', definition: { words: [{ word: 'Ordinary', level: 1 }], flagBelowPercent: 5 }, createdBy: 'u1' });
    const a = await s.svc.regenerate(TA, s.id, { type_profile: 'plain' });
    expect(a.state).toBe('completed');
    const doc = s.versions.rows[0].result.document;
    expect(doc.processing.typeProfile).toEqual({ code: 'plain', version: 1, docType: 'report' });
    expect(doc.sections.filter((x) => x.heading?.source === 'profile').length).toBeGreaterThan(4);
    expect(doc.processing.flagBelow).toBe(0.05);
    await s.profiles.save({ tenantId: TA.tenantId, code: 'plain', name: 'Plain', docType: 'report', definition: { words: [{ word: 'Ordinary', level: 1 }], flagBelowPercent: null }, createdBy: 'u1' });
    await s.svc.regenerate(TA, s.id, { type_profile: 'plain' });
    expect(s.versions.rows[1].result.document.processing.typeProfile).toMatchObject({ version: 2 });
    expect(s.entries.find((e) => e.action === 'document.structure_requested')).toMatchObject({ detail: { type_profile: 'plain', type_profile_version: 1 } });
  });
  it('does not use a profile of another tenant, or one that does not exist (AC-STR-39)', async () => {
    const s = await setup();
    await s.profiles.save({ tenantId: OTHER.tenantId, code: 'theirs', name: 'Theirs', docType: 'report', definition: { words: [{ word: 'Ordinary', level: 1 }], flagBelowPercent: null }, createdBy: 'u2' });
    expect(await code(s.svc.regenerate(TA, s.id, { type_profile: 'theirs' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.svc.regenerate(TA, s.id, { type_profile: 'missing' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.svc.regenerate(TA, s.id, { type_profile: 'BAD CODE' }))).toBe('VALIDATION_FAILED');
    expect(s.versions.rows).toEqual([]);
  });
  it('refuses a request that is wrong, naming the field, and records nothing (AC-STR-36)', async () => {
    const s = await setup();
    for (const body of [{ pages: '1', section_id: 's0' }, { pages: '5' }, { pages: '2-1' }, { pages: 'x' }, { model: 'gpt' }, { profile: 'nope' }, { extra: 1 }]) expect(await code(s.svc.regenerate(TA, s.id, body))).toBe('VALIDATION_FAILED');
    expect(s.versions.rows).toEqual([]);
    expect(s.operations.rows).toEqual([]);
  });
  it('is refused for another tenant, another role and an unknown document, and says nothing of the text in the audit entry', async () => {
    const s = await setup();
    expect(await code(s.svc.regenerate(OTHER, s.id, {}))).toBe('NOT_FOUND');
    expect(await code(s.svc.regenerate(ADMIN, s.id, {}))).toBe('FORBIDDEN');
    expect(await code(s.svc.regenerate(TA, 'x', {}))).toBe('NOT_FOUND');
    await s.svc.regenerate(TA, s.id, { pages: '1' });
    const asked = s.entries.find((e) => e.action === 'document.structure_requested') as { detail: Record<string, unknown> };
    expect(asked.detail).toMatchObject({ scope: 'pages', from_page: 1, to_page: 1, model: 'stand-in-structure-1' });
    expect(JSON.stringify(asked)).not.toContain('Introduction');
  });
});
