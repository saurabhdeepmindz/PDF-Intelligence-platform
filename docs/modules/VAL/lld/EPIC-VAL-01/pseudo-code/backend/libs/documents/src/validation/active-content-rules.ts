/**
 * @file    active-content-rules.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * What a PDF carries that can act on its own. In plain words: finds scripts, launch actions, embedded files and rich media in the bytes of a PDF, and turns any finding, or a scanner verdict, into the reasons for quarantine.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md
 * @lld-file      docs/modules/VAL/lld/EPIC-VAL-01/LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md
 * @pseudo-source docs/modules/VAL/lld/EPIC-VAL-01/pseudo-code/backend/libs/documents/src/validation/active-content-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-VAL01-005
 * @ac       AC-VAL-18, AC-VAL-19, AC-VAL-20, AC-VAL-21, AC-VAL-22, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04
 * @contract none
 * @subtask  ST-VAL01-005-BE-01, ST-VAL01-005-BE-02
 */


export type ActiveKind = 'javascript' | 'launch' | 'embedded_file' | 'rich_media';
export interface ActiveFinding { kind: ActiveKind; label: string }

/** The names a PDF uses for the things that can act on their own; a name ends where a letter or digit no longer follows. */
const NAMES: ReadonlyArray<{ kind: ActiveKind; label: string; token: string }> = [
  { kind: 'javascript', label: 'embedded script (JavaScript)', token: '/JavaScript' },
  { kind: 'javascript', label: 'embedded script (JavaScript)', token: '/JS' },
  { kind: 'launch', label: 'launch action', token: '/Launch' },
  { kind: 'embedded_file', label: 'embedded file', token: '/EmbeddedFile' },
  { kind: 'embedded_file', label: 'embedded file', token: '/EmbeddedFiles' },
  { kind: 'rich_media', label: 'rich media (Flash, video or 3D)', token: '/RichMedia' },
];

const NAME_CHAR = /[A-Za-z0-9]/;

function holds(bytes: Buffer, token: string): boolean {
  let from = 0;
  for (;;) {
    const at = bytes.indexOf(token, from);
    if (at < 0) return false;
    from = at + token.length;
    const next = bytes.toString('latin1', from, from + 1);
    if (!NAME_CHAR.test(next)) return true;
  }
}

/** Every kind of active content found, once each, in the order of the table above. The result for a file with none is empty. */
export function scanActiveContent(bytes: Buffer): ActiveFinding[] {
  const found = new Map<ActiveKind, ActiveFinding>();
  for (const n of NAMES) if (!found.has(n.kind) && holds(bytes, n.token)) found.set(n.kind, { kind: n.kind, label: n.label });
  return [...found.values()];
}

/** The reasons a file goes to quarantine: each finding of active content and the signature a scanner reported. */
export function quarantineReasons(active: ActiveFinding[], signature?: string): string[] {
  return [...active.map((f) => `contains an ${f.label}`.replace('an rich', 'rich')), ...(signature ? [`was reported by the scanner as ${signature}`] : [])];
}
