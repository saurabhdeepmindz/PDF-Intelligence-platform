/**
 * @file    publication-request.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The body of a publish or unpublish call. In plain words: an optional note of up to 500 characters; any other field is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/publication-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-001-BE-02
 */


export interface Problem { field: string; problem: string }
export interface PublicationInput { note: string | null }
export const MAX_NOTE = 500;
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

/** The body of publish or unpublish: nothing, or an object with one optional `note` of up to 500 characters without control characters. */
export function publicationRequest(input: unknown): PublicationInput | Problem[] {
  if (input === undefined || input === null) return { note: null };
  if (typeof input !== 'object' || Array.isArray(input)) return [{ field: 'body', problem: 'send an object, or nothing' }];
  const o = input as Record<string, unknown>;
  const extra = Object.keys(o).find((k) => k !== 'note');
  if (extra) return [{ field: extra, problem: 'this field is not part of the contract' }];
  const v = o.note;
  if (v === undefined || v === null) return { note: null };
  if (typeof v !== 'string' || v.length > MAX_NOTE || CONTROL.test(v)) return [{ field: 'note', problem: `give a text of up to ${MAX_NOTE} characters, without control characters` }];
  const text = v.trim();
  return { note: text.length === 0 ? null : text };
}
