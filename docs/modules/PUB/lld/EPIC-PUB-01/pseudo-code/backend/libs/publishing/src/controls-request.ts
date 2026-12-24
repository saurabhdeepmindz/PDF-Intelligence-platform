/**
 * @file    controls-request.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The body of a change of controls. In plain words: download, print and copy, each true (allowed) or false (blocked); only the ones given change.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/controls-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-006
 * @ac       AC-PUB-23, AC-PUB-24, AC-PUB-25, AC-PUB-26, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-16, API-REV-17
 * @subtask  ST-PUB01-006-BE-02
 */


export interface Problem { field: string; problem: string }
export interface ControlsInput { download?: boolean; print?: boolean; copy?: boolean }
const FIELDS = ['download', 'print', 'copy'] as const;

/** The body of PUT controls: one or more of download, print and copy, each true or false; any other field is refused. */
export function controlsRequest(input: unknown): ControlsInput | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return [{ field: 'body', problem: 'send an object with download, print and/or copy' }];
  const o = input as Record<string, unknown>;
  const extra = Object.keys(o).find((k) => !(FIELDS as readonly string[]).includes(k));
  if (extra) return [{ field: extra, problem: 'this field is not part of the contract' }];
  const out: ControlsInput = {};
  for (const f of FIELDS) {
    if (o[f] === undefined) continue;
    if (typeof o[f] !== 'boolean') return [{ field: f, problem: 'give true (allowed) or false (blocked)' }];
    out[f] = o[f] as boolean;
  }
  if (Object.keys(out).length === 0) return [{ field: 'download', problem: 'give at least one of download, print and copy' }];
  return out;
}
