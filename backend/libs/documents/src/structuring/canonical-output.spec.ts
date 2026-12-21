/**
 * @file    canonical-output.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the canonical structured output. In plain words: sections and blocks with page and place, the printed number kept apart, parents and children, notes, and the Markdown and HTML renderings (escaped).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-006
 * @ac       AC-STR-21, AC-STR-22, AC-STR-23, AC-STR-24
 * @contract API-CNT-06
 * @subtask  ST-STR01-006-BE-02
 */


import { laid } from '../testing/laid-pages';
import { buildCanonical, toHtml, toMarkdown } from './canonical-output';
import type { CanonicalInput } from './canonical-output';
import { detectHeadings } from './heading-hierarchy';
import { numberingOf } from './numbering';
import { associate } from './section-association';

const AI = { model: null, asked: 0, changed: 0, skipped: 0, limit: 20, failed: null };
const make = (pages: ReturnType<typeof laid>[], title: string | null = null): CanonicalInput => {
  const found = detectHeadings(pages);
  return { documentId: 'd1', version: 2, pageCount: pages.length, fallbackTitle: title, found, association: associate(pages, found), numbering: numberingOf(found.headings), ai: AI, chunks: { chunks: 1, retried: 0, failures: [] }, flagBelow: 0.6 };
};
const PAGES = [laid(1, [['Report', 'title'], ['preface text', 'paragraph'], ['1 Scope', 'heading'], ['first <b> & "more"', 'paragraph'], ['Figure 1: x', 'caption'], ['1.1 Aim', 'heading'], ['aim text', 'paragraph', 0.4], ['1 note', 'footnote']]), laid(2, [['Annexure A Fees', 'heading'], ['fee text', 'paragraph']])];

describe('buildCanonical (US-STR01-006)', () => {
  const d = buildCanonical(make(PAGES));
  it('is one versioned document of sections and blocks (AC-STR-21)', () => {
    expect(d.schemaVersion).toBe('1.0');
    expect(d.document).toEqual({ id: 'd1', version: 2, title: 'Report', pageCount: 2 });
    expect(d.sections.map((s) => [s.sectionId, s.parentId, s.level, s.number?.printed ?? null, s.title, s.blocks.length, s.children])).toEqual([
      ['s0', null, 0, null, null, 1, []], ['s1', null, 1, '1', 'Scope', 2, ['s2']], ['s2', 's1', 2, '1.1', 'Aim', 2, []], ['s3', null, 1, 'Annexure A', 'Fees', 1, []]]);
  });
  it('gives every block its page and place, so it can be traced to the source (AC-STR-22)', () => {
    const blocks = d.sections.flatMap((s) => s.blocks);
    expect(blocks.every((b) => b.page >= 1 && b.bbox.width > 0 && b.blockId.startsWith('p'))).toBe(true);
    expect(d.sections[1].heading).toMatchObject({ blockId: 'p1-b3', page: 1, text: '1 Scope', origin: 'rules' });
    expect(blocks.find((b) => b.text === 'aim text')).toMatchObject({ needsReview: true, reason: expect.stringMatching(/doubtful/) });
  });
  it('keeps the heading text exactly as printed beside the number and the title', () => {
    expect(d.sections[3].heading?.text).toBe('Annexure A Fees');
    expect(d.sections[3].number).toEqual({ printed: 'Annexure A', label: 'A', keyword: 'Annexure' });
  });
  it('carries the notes, the numbering observations and the processing summary', () => {
    expect(d.notes).toEqual([]);
    expect(d.processing).toMatchObject({ flagBelow: 0.6, flagged: 1, ai: { limit: 20 }, chunks: { chunks: 1 } });
    const plain = buildCanonical(make([laid(1, [['just text here', 'paragraph']])], 'File title'));
    expect(plain.notes).toEqual([expect.stringMatching(/one section/)]);
    expect(plain.document.title).toBe('File title');
    expect(buildCanonical(make([laid(1, [['1 A', 'heading'], ['3 C', 'heading']])])).observations).toMatchObject([{ kind: 'gap' }]);
  });
});

describe('renderings of the same content (AC-STR-23)', () => {
  const d = buildCanonical(make(PAGES));
  it('gives Markdown with the title first and headings one level below their level', () => {
    expect(toMarkdown(d)).toBe(['# Report', 'preface text', '## 1 Scope', 'first <b> & "more"', '*Figure 1: x*', '### 1.1 Aim', 'aim text', '> 1 note', '## Annexure A Fees', 'fee text'].join('\n\n') + '\n');
  });
  it('gives HTML with every text escaped, so that document text can never become markup', () => {
    const html = toHtml(d);
    expect(html).toContain('<h1>Report</h1>');
    expect(html).toContain('<h2 id="s1">1 Scope</h2>');
    expect(html).toContain('first &lt;b&gt; &amp; &quot;more&quot;');
    expect(html).not.toContain('<b>');
    expect(html).toContain('<p class="caption" id="p1-b5">Figure 1: x</p>');
  });
  it('uses the level itself when there is no title, and never goes past level 6', () => {
    const no = buildCanonical(make([laid(1, [['1 A', 'heading'], ['1.1 B', 'heading'], ['1.1.1 C', 'heading'], ['1.1.1.1 D', 'heading'], ['1.1.1.1.1 E', 'heading'], ['1.1.1.1.1.1 F', 'heading'], ['1.1.1.1.1.1.1 G', 'heading']])]));
    expect(toMarkdown(no).split('\n\n').map((l) => l.split(' ')[0])).toEqual(['#', '##', '###', '####', '#####', '######', '######']);
  });
});
