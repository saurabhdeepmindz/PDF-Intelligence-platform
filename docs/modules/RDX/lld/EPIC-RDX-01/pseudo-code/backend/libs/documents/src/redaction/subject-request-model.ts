/**
 * @file    subject-request-model.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The rules of a data-subject request. In plain words: what a request may ask (look up, correct or erase a person's data), how the value to look for is checked, and how its places in the text of a document are found; the value itself is only ever held in memory while the request runs.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/subject-request-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-006
 * @ac       AC-RDX-24, AC-RDX-25, AC-RDX-26, AC-RDX-27, AC-RDX-28, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-53, API-DOC-54, API-DOC-55
 * @subtask  ST-RDX01-006-BE-02
 */


export const KINDS = ['access', 'correction', 'erasure'] as const;
export type Kind = (typeof KINDS)[number];
export const ERASED_MARK = '[ERASED]';
export const MAX_DOCUMENTS = 200;
export const DUE_DAYS = 30;
const FIELDS = new Set(['kind', 'identifier', 'replacement', 'reference', 'purpose']);
const TEXT = /^[\x20-\x7e]+$/;

export interface SubjectRequest { kind: Kind; identifier: string; replacement?: string; reference?: string; purpose?: string }
export interface Problem { field: string; problem: string }
export interface Place { blockId: string; page: number; start: number; end: number }

/** The request as it may be acted on, or the problems with it. */
export function subjectRequest(input: unknown): SubjectRequest | Problem[] {
  const o = (input && typeof input === 'object' && !Array.isArray(input) ? input : null) as Record<string, unknown> | null;
  if (!o) return [{ field: 'kind', problem: 'is required: access, correction or erasure' }];
  const bad: Problem[] = Object.keys(o).filter((k) => !FIELDS.has(k)).map((k) => ({ field: k, problem: 'is not a field of a data-subject request' }));
  if (!KINDS.includes(o.kind as Kind)) bad.push({ field: 'kind', problem: 'is required: access, correction or erasure' });
  const id = typeof o.identifier === 'string' ? o.identifier.trim() : '';
  if (id.length < 3 || id.length > 200 || /[\u0000-\u001f\u007f]/.test(id)) bad.push({ field: 'identifier', problem: 'is required: the value to look for, 3 to 200 characters, no control characters' });
  if (o.kind === 'correction') {
    const r = typeof o.replacement === 'string' ? o.replacement.trim() : '';
    if (r.length < 1 || r.length > 200 || /[\u0000-\u001f\u007f]/.test(r)) bad.push({ field: 'replacement', problem: 'is required for a correction: the corrected value, 1 to 200 characters' });
    else if (id && r.toLowerCase().includes(id.toLowerCase())) bad.push({ field: 'replacement', problem: 'must not contain the value to look for' });
  } else if (o.replacement !== undefined) bad.push({ field: 'replacement', problem: 'is only for a correction' });
  for (const [f, max] of [['reference', 100], ['purpose', 200]] as const) if (o[f] !== undefined && (typeof o[f] !== 'string' || !TEXT.test(o[f] as string) || (o[f] as string).length > max)) bad.push({ field: f, problem: `must be 1 to ${max} printable ASCII characters` });
  if (bad.length) return bad;
  return { kind: o.kind as Kind, identifier: id, ...(typeof o.replacement === 'string' ? { replacement: o.replacement.trim() } : {}), ...(typeof o.reference === 'string' ? { reference: o.reference } : {}), ...(typeof o.purpose === 'string' ? { purpose: o.purpose } : {}) };
}

/** Every place of the value in the blocks (without regard to case), in the order of the document. */
export function placesOf(blocks: ReadonlyArray<{ blockId: string; text: string; page: number }>, value: string): Place[] {
  const re = new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu');
  const out: Place[] = [];
  for (const b of blocks) for (const m of b.text.matchAll(re)) if (m[0].length > 0) out.push({ blockId: b.blockId, page: b.page, start: m.index as number, end: (m.index as number) + m[0].length });
  return out;
}
