/**
 * @file    anchored-feedback.service.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of leaving feedback: the place and the version are kept, only documents the person may see, the type, the limits and the audit entries.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/anchored-feedback.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-002
 * @ac       AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-01
 * @subtask  ST-FBK01-002-BE-02
 */


import { randomUUID } from 'node:crypto';
import { InMemoryFeedbackItems } from '../testing/in-memory-feedback-items';
import { InMemoryFeedbackTypes } from '../testing/in-memory-feedback-types';
import { AnchoredFeedbackService } from './anchored-feedback.service';
import type { FeedbackDocument } from './anchored-feedback.service';
import { FeedbackTypesService } from './feedback-types.service';

const T1 = randomUUID();
const T2 = randomUUID();
const DOC = randomUUID();
const admin = { userId: 'u1', tenantId: T1, role: 'A4' };
const reader = { userId: 'u9', tenantId: T1, role: 'A6' };
const doc = (over: Partial<FeedbackDocument> = {}): FeedbackDocument => ({ id: DOC, title: 'Fee policy', version: 3, published: false, sections: [{ id: 's1', parentId: null }, { id: 's1.1', parentId: 's1' }], blocks: [{ blockId: 'b1', sectionId: 's1.1', page: 2, text: 'Late fees apply.' }], ...over });

function build(document: FeedbackDocument | null = doc()) {
  const audit: Array<Record<string, unknown>> = [];
  const auditPort = { write: async (e: unknown) => { audit.push(e as Record<string, unknown>); } };
  const items = new InMemoryFeedbackItems();
  const types = new FeedbackTypesService(new InMemoryFeedbackTypes(), auditPort);
  const service = new AnchoredFeedbackService({ read: async (c) => (document && c.tenantId === T1 ? document : undefined) }, types, items, auditPort, () => new Date('2026-12-26T10:00:00Z'));
  return { audit, items, types, service };
}

describe('AnchoredFeedbackService', () => {
  it('keeps feedback with the document, its version now, who wrote it and when (AC-FBK-01)', async () => {
    const { service, items, audit } = build();
    const row = await service.createFeedback(admin, { document_id: DOC, body: 'Please add the due date.' });
    expect(row).toMatchObject({ documentId: DOC, version: 3, anchorKind: 'document', typeKey: 'general_comment', status: 'pending', authorId: 'u1', tenantId: T1, createdAt: new Date('2026-12-26T10:00:00Z') });
    expect(items.rows).toHaveLength(1);
    expect(audit.filter((a) => a.action === 'feedback.created')).toMatchObject([{ result: 'success', targetId: row.id, detail: { anchor: 'document', type: 'general_comment', length: 24 } }]);
    expect(JSON.stringify(audit)).not.toContain('due date');
  });
  it('keeps the exact selected text and its place (AC-FBK-02)', async () => {
    const { service } = build();
    const row = await service.createFeedback(admin, { document_id: DOC, type: 'concern', body: 'Too harsh.', anchor: { block_id: 'b1', start: 0, end: 9 } });
    expect(row).toMatchObject({ anchorKind: 'text', sectionId: 's1.1', blockId: 'b1', start: 0, end: 9, quote: 'Late fees', page: 2, typeKey: 'concern' });
  });
  it('keeps a section and a subsection as such', async () => {
    const { service } = build();
    expect((await service.createFeedback(admin, { document_id: DOC, body: 'x', anchor: { section_id: 's1' } })).anchorKind).toBe('section');
    expect((await service.createFeedback(admin, { document_id: DOC, body: 'x', anchor: { section_id: 's1.1' } })).anchorKind).toBe('subsection');
  });
  it('accepts feedback only on a document the person may see (AC-FBK-03)', async () => {
    const { service, audit, items } = build();
    await expect(service.createFeedback({ ...admin, tenantId: T2 }, { document_id: DOC, body: 'x' })).rejects.toThrow('NOT_FOUND');
    await expect(service.createFeedback(reader, { document_id: DOC, body: 'x' })).rejects.toThrow('NOT_FOUND');
    expect(items.rows).toHaveLength(0);
    expect(audit.filter((a) => (a.detail as { code?: string }).code === 'NOT_FOUND')).toHaveLength(2);
    const open = build(doc({ published: true }));
    expect((await open.service.createFeedback(reader, { document_id: DOC, body: 'Looks good' })).authorId).toBe('u9');
    const gone = build(null);
    await expect(gone.service.createFeedback(admin, { document_id: DOC, body: 'x' })).rejects.toThrow('NOT_FOUND');
  });
  it('refuses empty feedback, a place that does not fit and a type that is not in use, and stores nothing (AC-FBK-04)', async () => {
    const { service, items, types, audit } = build();
    await expect(service.createFeedback(admin, { document_id: DOC, body: '  ' })).rejects.toMatchObject({ message: 'VALIDATION_FAILED', fields: [{ field: 'body' }] });
    await expect(service.createFeedback(admin, { document_id: DOC, body: 'x', anchor: { section_id: 'zz' } })).rejects.toMatchObject({ fields: [{ field: 'anchor.section_id' }] });
    await expect(service.createFeedback(admin, { document_id: DOC, body: 'x', type: 'nope' })).rejects.toMatchObject({ fields: [{ field: 'type' }] });
    const q = (await types.list(admin, {})).find((t) => t.key === 'question');
    await types.update(admin, { type_id: q?.id }, { retired: true });
    await expect(service.createFeedback(admin, { document_id: DOC, body: 'x', type: 'question' })).rejects.toMatchObject({ fields: [{ field: 'type' }] });
    expect(items.rows).toHaveLength(0);
    expect(audit.filter((a) => a.action === 'feedback.refused')).toHaveLength(4);
  });
  it('lets the roles of feedback write and refuses the platform administrator', async () => {
    const { service } = build();
    await expect(service.createFeedback({ userId: 'p', tenantId: T1, role: 'A3' }, { document_id: DOC, body: 'x' })).rejects.toThrow('FORBIDDEN');
    await expect(service.createFeedback({ userId: 'a', tenantId: T1, role: 'A7' }, { document_id: DOC, body: 'x' })).rejects.toThrow('FORBIDDEN');
  });
});
