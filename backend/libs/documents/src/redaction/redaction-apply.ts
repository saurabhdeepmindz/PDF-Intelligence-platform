/**
 * @file    redaction-apply.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The rules of applying a redaction. In plain words: which finds are taken out (the approved ones, and the proposed ones only when the tenant does not require a review), and how the new copy of the document is written: the text is written again with each taken-out part replaced by a mark, so that nothing of it is in the new file.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/redaction-apply.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-002
 * @ac       AC-RDX-06, AC-RDX-07, AC-RDX-08, AC-RDX-09, AC-RDX-10
 * @contract API-DOC-44, API-DOC-45, API-DOC-46
 * @subtask  ST-RDX01-002-BE-02
 */


import { textPdf } from '../generation/convert/pdf-writer';
import type { RedactionItem } from '../repositories/redactions';

export const REDACTED_MARK = '[REDACTED]';
export interface TextBlock { blockId: string; text: string; page: number }

/** Every piece of text of a document in reading order: for each section its heading and then its blocks. */
export function textBlocks(sections: ReadonlyArray<{ heading: { blockId: string; text: string; page: number } | null; blocks: ReadonlyArray<{ blockId: string; text: string; page: number }> }>): TextBlock[] {
  return sections.flatMap((s) => [...(s.heading ? [{ blockId: s.heading.blockId, text: s.heading.text, page: s.heading.page }] : []), ...s.blocks.map((b) => ({ blockId: b.blockId, text: b.text, page: b.page }))]);
}

/** The finds to take out and the finds to keep: an approved find is taken out, a rejected one stays, a proposed one is taken out only when no review is required. */
export function chosen(items: ReadonlyArray<RedactionItem>, requireReview: boolean): { apply: RedactionItem[]; kept: RedactionItem[] } {
  const apply = items.filter((i) => i.decision === 'approved' || (i.decision === 'proposed' && !requireReview));
  return { apply, kept: items.filter((i) => !apply.includes(i)) };
}

/** The finds that no longer fit the text (the block is gone or the place is outside it), by position in the list. */
export function misfits(blocks: ReadonlyArray<TextBlock>, items: ReadonlyArray<Pick<RedactionItem, 'blockId' | 'start' | 'end'>>): number[] {
  const by = new Map(blocks.map((b) => [b.blockId, b.text.length]));
  return items.flatMap((i, n) => (by.has(i.blockId) && i.start >= 0 && i.end > i.start && i.end <= (by.get(i.blockId) as number) ? [] : [n]));
}

/** The text with each place replaced by the mark; places that touch or overlap give one mark. */
export function redactText(text: string, places: ReadonlyArray<{ start: number; end: number }>, mark: string = REDACTED_MARK): string {
  const sorted = [...places].sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: Array<{ start: number; end: number }> = [];
  for (const p of sorted) {
    const last = merged[merged.length - 1];
    if (last && p.start <= last.end) last.end = Math.max(last.end, p.end); else merged.push({ start: p.start, end: p.end });
  }
  let out = '';
  let at = 0;
  for (const m of merged) { out += text.slice(at, m.start) + mark; at = m.end; }
  return out + text.slice(at);
}

/** The lines of each page, in the order of the document, with the chosen finds taken out. */
export function redactedPages(blocks: ReadonlyArray<TextBlock>, apply: ReadonlyArray<Pick<RedactionItem, 'blockId' | 'start' | 'end'>>, mark: string = REDACTED_MARK): string[][] {
  const pages = new Map<number, string[]>();
  for (const b of blocks) {
    if (!b.text.trim()) continue;
    const lines = pages.get(b.page) ?? [];
    lines.push(redactText(b.text, apply.filter((i) => i.blockId === b.blockId), mark), '');
    pages.set(b.page, lines);
  }
  return [...pages.entries()].sort((a, b) => a[0] - b[0]).map(([, lines]) => lines);
}

/** The new copy: a PDF written again from the redacted text; the original file, its pictures and its hidden parts are not carried over. */
export const redactedPdf = (blocks: ReadonlyArray<TextBlock>, apply: ReadonlyArray<Pick<RedactionItem, 'blockId' | 'start' | 'end'>>, mark: string = REDACTED_MARK): { bytes: Buffer; pages: number } => textPdf(redactedPages(blocks, apply, mark));
