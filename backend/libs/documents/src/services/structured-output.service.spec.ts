/**
 * @file    structured-output.service.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the structured output on real PDF files. In plain words: a report gives the canonical document as JSON, Markdown and HTML; the schema version and format are checked; the tenant settings are used; the layout checks refuse other tenants and roles.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-006
 * @ac       AC-STR-21, AC-STR-22, AC-STR-23, AC-STR-24
 * @contract API-CNT-06
 * @subtask  ST-STR01-006-BE-01
 */


import { ADMIN, OTHER, TA, build, code } from '../testing/structure-fixture';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import { LargeDocumentService } from './large-document.service';
import { StructuredOutputService } from './structured-output.service';

async function service(settings?: ConstructorParameters<typeof StructuredOutputService>[2]) {
  const s = await build();
  return { id: s.id, svc: new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()), settings) };
}

describe('StructuredOutputService (US-STR01-006)', () => {
  it('gives the report as the canonical document in the latest schema (AC-STR-21, AC-STR-22)', async () => {
    const s = await service();
    const r = await s.svc.getContentStructure(TA, { document_id: s.id }, {});
    expect(r).toMatchObject({ format: 'json', schemaVersion: '1.0', content: null });
    expect(r.document.sections.map((x) => [x.number?.printed, x.title, x.level, x.blocks.length])).toEqual([['1', 'Introduction', 1, 2], ['1.1', 'Purpose', 2, 2], ['2', 'Results', 1, 2], ['2.1', 'Detail', 2, 2]]);
    expect(r.document.document).toMatchObject({ id: s.id, version: 1, title: 'Annual Report', pageCount: 2 });
    expect(r.document.sections.flatMap((x) => x.blocks).every((b) => b.page >= 1 && b.bbox.width > 0)).toBe(true);
  });
  it('gives the same content as Markdown or HTML when asked (AC-STR-23)', async () => {
    const s = await service();
    const md = await s.svc.getContentStructure(TA, { document_id: s.id }, { format: 'markdown' });
    expect(md.content).toMatch(/^# Annual Report\n\n## 1 Introduction\n\n/);
    expect(md.content).toContain('### 1.1 Purpose');
    const html = await s.svc.getContentStructure(TA, { document_id: s.id }, { format: 'html', schema_version: '1.0' });
    expect(html.content).toContain('<h1>Annual Report</h1>');
    expect(html.content).toContain('<h2 id="s0">1 Introduction</h2>');
  });
  it('refuses a format or a schema version that is not offered, naming the field (AC-STR-24)', async () => {
    const s = await service();
    expect(await code(s.svc.getContentStructure(TA, { document_id: s.id }, { format: 'docx' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.svc.getContentStructure(TA, { document_id: s.id }, { schema_version: '0.1' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.svc.getContentStructure(TA, { document_id: s.id }, { colour: 'red' }))).toBe('VALIDATION_FAILED');
  });
  it('uses the settings of the tenant: the confidence below which content is flagged', async () => {
    const asked: string[] = [];
    const s = await service({ of: async (t) => { asked.push(t); return { aiLimit: 0, chunks: { size: 1, overlap: 0, retries: 0 }, flagBelowPercent: 100 }; } });
    const r = await s.svc.getContentStructure(TA, { document_id: s.id }, {});
    expect(asked).toEqual([TA.tenantId]);
    expect(r.document.processing).toMatchObject({ flagBelow: 1, chunks: { chunks: 2 }, ai: { limit: 0 } });
    expect(r.document.processing.flagged).toBeGreaterThan(0);
  });

  /** A model that rewrites the first heading on every attempt where `bad` says so. */
  async function rewriting(bad: (n: number) => boolean, attempts?: number) {
    const s = await build();
    const real = new LargeDocumentService(s.layout, new StandInStructureModel());
    const calls: number[] = [];
    const large = { fromLayout: async (l: Parameters<LargeDocumentService['fromLayout']>[0], limit: number, c: Parameters<LargeDocumentService['fromLayout']>[2]) => { calls.push(limit); const r = await real.fromLayout(l, limit, c); return bad(calls.length) ? { ...r, found: { ...r.found, headings: r.found.headings.map((h, i) => (i === 0 ? { ...h, text: 'A heading nobody wrote' } : h)) } } : r; } };
    return { id: s.id, calls, svc: new StructuredOutputService(s.layout, large, undefined, attempts) };
  }

  it('builds again without the model when the checks find invented content, and records both attempts (AC-STR-27, AC-STR-28)', async () => {
    const s = await rewriting((n) => n === 1);
    const r = await s.svc.getContentStructure(TA, { document_id: s.id }, {});
    expect(s.calls).toEqual([20, 0]);
    expect(r.validation).toMatchObject({ status: 'valid', attempts: 2, reason: null });
    expect(r.validation.checks.filter((c) => !c.passed).map((c) => [c.attempt, c.check, c.problems[0].problem])).toEqual([[1, 'source', 'changed: the text differs from the source']]);
    expect(r.document.sections[0].heading?.text).toBe('1 Introduction');
  });
  it('marks the document for human review with the reason when the tries are used up (AC-STR-26)', async () => {
    const s = await rewriting(() => true, 2);
    const r = await s.svc.getContentStructure(TA, { document_id: s.id }, {});
    expect(s.calls).toHaveLength(2);
    expect(r.validation.status).toBe('needs_review');
    expect(r.validation.reason).toMatch(/after 2 attempt\(s\).*changed/);
  });
  it('reports a clean structure as valid at the first attempt (AC-STR-25)', async () => {
    const s = await service();
    const r = await s.svc.getContentStructure(TA, { document_id: s.id }, {});
    expect(r.validation).toMatchObject({ status: 'valid', attempts: 1 });
    expect(r.validation.checks.map((c) => c.check)).toEqual(['schema', 'source']);
  });
  it('gives the review of the structure: a score per node and the flags at the threshold of the tenant (AC-STR-29, AC-STR-32)', async () => {
    const clear = await service();
    const a = await clear.svc.getContentStructure(TA, { document_id: clear.id }, {});
    expect(a.review).toMatchObject({ required: false, flagCount: 0, threshold: 0.6 });
    expect(a.document.sections.every((x) => x.confidence > 0 && x.confidence <= 1)).toBe(true);
    const strict = await service({ of: async () => ({ aiLimit: 20, chunks: { size: 50, overlap: 2, retries: 2 }, flagBelowPercent: 100 }) });
    const b = await strict.svc.getContentStructure(TA, { document_id: strict.id }, {});
    expect(b.review.flagCount).toBeGreaterThan(0);
    expect(b.review.flags.every((f) => (f.page === 1 || f.page === 2) && f.what.length > 0)).toBe(true);
  });
  it('is refused as the layout route refuses', async () => {
    const s = await service();
    expect(await code(s.svc.getContentStructure(ADMIN, { document_id: s.id }, {}))).toBe('FORBIDDEN');
    expect(await code(s.svc.getContentStructure(OTHER, { document_id: s.id }, {}))).toBe('NOT_FOUND');
    expect(await code(s.svc.getContentStructure(TA, { document_id: 'x' }, {}))).toBe('VALIDATION_FAILED');

  });
});
