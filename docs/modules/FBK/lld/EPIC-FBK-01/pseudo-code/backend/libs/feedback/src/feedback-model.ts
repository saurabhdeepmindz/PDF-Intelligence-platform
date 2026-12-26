/**
 * @file    feedback-model.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The rules of one piece of feedback. In plain words: what a request to leave feedback may hold and how a place in a document is checked against the text of the document. No I/O.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/feedback-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-002
 * @ac       AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-01
 * @subtask  ST-FBK01-002-BE-05
 */


import { isObject, plain, UUID, unknownKeys } from './problem';
import type { Problem } from './problem';

export const MAX_BODY = 4000;
export const MAX_QUOTE = 2000;
const KEY = /^[a-z][a-z0-9_]{1,39}$/;
const NODE = /^[A-Za-z0-9._:-]{1,100}$/;

export interface AnchorInput { sectionId?: string; blockId?: string; start?: number; end?: number; quote?: string }
export interface FeedbackRequest { documentId: string; type?: string; body: string; anchor: AnchorInput }
export type AnchorKind = 'document' | 'section' | 'subsection' | 'text';
export interface Place { kind: AnchorKind; sectionId: string | null; blockId: string | null; start: number | null; end: number | null; quote: string | null; page: number | null }

/** What the document is made of, as far as a place is concerned: its sections and the text blocks of each. */
export interface DocumentText { sections: ReadonlyArray<{ id: string; parentId: string | null }>; blocks: ReadonlyArray<{ blockId: string; sectionId: string; page: number; text: string }> }

/** A request to leave feedback, or the problems found. */
export function feedbackRequest(input: unknown): FeedbackRequest | Problem[] {
  if (!isObject(input)) return [{ field: '(body)', problem: 'must be an object with document_id and body' }];
  const problems = unknownKeys(input, ['document_id', 'type', 'body', 'anchor']);
  if (typeof input.document_id !== 'string' || !UUID.test(input.document_id)) problems.push({ field: 'document_id', problem: 'must be the identifier of a document' });
  if (input.type !== undefined && (typeof input.type !== 'string' || !KEY.test(input.type))) problems.push({ field: 'type', problem: 'must be the key of a feedback type' });
  if (typeof input.body !== 'string' || input.body.trim().length < 1) problems.push({ field: 'body', problem: 'must not be empty' });
  else if (input.body.length > MAX_BODY) problems.push({ field: 'body', problem: `must be at most ${MAX_BODY} characters` });
  else if (!plain(input.body)) problems.push({ field: 'body', problem: 'must not hold control characters' });
  const anchor = input.anchor === undefined ? {} : anchorInput(input.anchor, problems);
  if (problems.length) return problems;
  return { documentId: (input.document_id as string).toLowerCase(), ...(input.type !== undefined ? { type: input.type as string } : {}), body: (input.body as string).trim(), anchor };
}

function anchorInput(v: unknown, problems: Problem[]): AnchorInput {
  if (!isObject(v)) { problems.push({ field: 'anchor', problem: 'must be an object' }); return {}; }
  problems.push(...unknownKeys(v, ['section_id', 'block_id', 'start', 'end', 'quote'], 'anchor.'));
  const out: AnchorInput = {};
  for (const [k, f] of [['section_id', 'sectionId'], ['block_id', 'blockId']] as const) {
    if (v[k] === undefined) continue;
    if (typeof v[k] !== 'string' || !NODE.test(v[k] as string)) problems.push({ field: `anchor.${k}`, problem: 'must be the identifier of a section or block of the document' }); else out[f] = v[k] as string;
  }
  for (const k of ['start', 'end'] as const) {
    if (v[k] === undefined) continue;
    if (!Number.isInteger(v[k]) || (v[k] as number) < 0 || (v[k] as number) > 10_000_000) problems.push({ field: `anchor.${k}`, problem: 'must be a whole number from 0' }); else out[k] = v[k] as number;
  }
  if (v.quote !== undefined) {
    if (typeof v.quote !== 'string' || v.quote.length < 1 || v.quote.length > MAX_QUOTE || !plain(v.quote)) problems.push({ field: 'anchor.quote', problem: `must be 1 to ${MAX_QUOTE} characters of text` }); else out.quote = v.quote;
  }
  const text = out.blockId !== undefined || out.start !== undefined || out.end !== undefined || out.quote !== undefined;
  if (text && (out.blockId === undefined || out.start === undefined || out.end === undefined)) problems.push({ field: 'anchor', problem: 'a selected text needs block_id, start and end' });
  else if (out.start !== undefined && out.end !== undefined && out.end <= out.start) problems.push({ field: 'anchor.end', problem: 'must be after start' });
  return out;
}

/** The place the feedback is about, checked against the text of the document, or the problems found. The selected text is kept as it is in the document. */
export function placeOf(anchor: AnchorInput, doc: DocumentText): Place | Problem[] {
  const section = anchor.sectionId === undefined ? undefined : doc.sections.find((s) => s.id === anchor.sectionId);
  if (anchor.sectionId !== undefined && !section) return [{ field: 'anchor.section_id', problem: 'is not a section of this document' }];
  if (anchor.blockId === undefined) {
    return section ? { kind: section.parentId ? 'subsection' : 'section', sectionId: section.id, blockId: null, start: null, end: null, quote: null, page: null } : { kind: 'document', sectionId: null, blockId: null, start: null, end: null, quote: null, page: null };
  }
  const block = doc.blocks.find((b) => b.blockId === anchor.blockId);
  if (!block) return [{ field: 'anchor.block_id', problem: 'is not a text block of this document' }];
  const { start, end } = anchor as { start: number; end: number };
  if (end > block.text.length) return [{ field: 'anchor.end', problem: 'is past the end of the text of the block' }];
  if (end - start > MAX_QUOTE) return [{ field: 'anchor.end', problem: `a selected text can hold at most ${MAX_QUOTE} characters` }];
  const selected = block.text.slice(start, end);
  if (anchor.quote !== undefined && anchor.quote !== selected) return [{ field: 'anchor.quote', problem: 'is not the text of the document at this place' }];
  if (anchor.sectionId !== undefined && anchor.sectionId !== block.sectionId) return [{ field: 'anchor.section_id', problem: 'is not the section of this block' }];
  return { kind: 'text', sectionId: block.sectionId, blockId: block.blockId, start, end, quote: selected, page: block.page };
}
