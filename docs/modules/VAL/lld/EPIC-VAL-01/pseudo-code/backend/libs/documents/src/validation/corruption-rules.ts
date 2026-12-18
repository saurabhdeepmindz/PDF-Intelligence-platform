/**
 * @file    corruption-rules.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * Damage detection and the simple repairs. In plain words: finds a PDF that was cut short or whose cross-reference pointer is wrong, repairs those two cases without touching the original bytes, and says what could not be recovered.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md
 * @lld-file      docs/modules/VAL/lld/EPIC-VAL-01/LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md
 * @pseudo-source docs/modules/VAL/lld/EPIC-VAL-01/pseudo-code/backend/libs/documents/src/validation/corruption-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-VAL01-003
 * @ac       AC-VAL-09, AC-VAL-10, AC-VAL-11, AC-VAL-12, AC-VAL-13, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04
 * @contract none
 * @subtask  ST-VAL01-003-BE-01, ST-VAL01-003-BE-02
 */


export type StructureState = 'sound' | 'repaired' | 'unrepairable';
export interface StructureReport {
  state: StructureState;
  /** What was found wrong, in plain words. */
  findings: string[];
  /** The repaired copy; the bytes that were given are never changed. */
  repaired?: Buffer;
  /** What could not be recovered. */
  unrecovered: string[];
}

const END_MARKER = '%%EOF';
const text = (b: Buffer, from: number, to: number): string => b.toString('latin1', from, Math.min(b.length, to));

/** The offset the last startxref names, or undefined when there is no startxref or no number after it. */
function startXref(b: Buffer): { at: number; offset?: number } | undefined {
  const at = b.lastIndexOf('startxref');
  if (at < 0) return undefined;
  const m = /^startxref\s+(\d{1,12})/.exec(text(b, at, at + 40));
  return { at, offset: m ? Number(m[1]) : undefined };
}

/** True when the offset leads to a cross-reference table or to an object (a cross-reference stream is an object). */
const pointsAtStructure = (b: Buffer, offset: number): boolean => offset < b.length && /^(xref|\d+\s+\d+\s+obj)/.test(text(b, offset, offset + 30));

/**
 * Looks for the two damages that can be told from the bytes and mended without a PDF parser:
 * a file cut short (no %%EOF) and a startxref pointer that leads nowhere while a cross-reference table exists.
 * A file with no sign of either is called sound; this is a first line of defence and the worker step reads the file in full.
 */
export function assessStructure(bytes: Buffer): StructureReport {
  const findings: string[] = [];
  const unrecovered: string[] = [];
  let out = bytes;
  if (bytes.lastIndexOf(END_MARKER) < 0) {
    findings.push('the end marker %%EOF is missing, so the file looks cut short');
    const lastObject = bytes.lastIndexOf('endobj');
    if (lastObject < 0) return { state: 'unrepairable', findings, unrecovered: ['no complete object could be found'] };
    const pointer = bytes.lastIndexOf('startxref');
    const keep = pointer > lastObject ? bytes.length : lastObject + 'endobj'.length;
    if (keep < bytes.length) unrecovered.push(`${bytes.length - keep} bytes after the last complete object were dropped`);
    out = Buffer.concat([bytes.subarray(0, keep), Buffer.from(`\n${END_MARKER}\n`)]);
  }
  const pointer = startXref(out);
  if (pointer && (pointer.offset === undefined || !pointsAtStructure(out, pointer.offset))) {
    const table = out.lastIndexOf('\nxref');
    findings.push('the cross-reference pointer (startxref) leads to the wrong place');
    if (table < 0) return { state: 'unrepairable', findings, unrecovered: [...unrecovered, 'the cross-reference table could not be found to rebuild the pointer'] };
    out = Buffer.concat([out.subarray(0, pointer.at), Buffer.from(`startxref\n${table + 1}\n${END_MARKER}\n`)]);
  }
  if (!findings.length) return { state: 'sound', findings, unrecovered };
  return { state: 'repaired', findings, repaired: out, unrecovered };
}

/** The sentence kept in the history of the document when a repair was made. */
export function repairNote(r: StructureReport): string {
  return `Repaired on intake: ${r.findings.join('; ')}.${r.unrecovered.length ? ` Not recovered: ${r.unrecovered.join('; ')}.` : ''}`;
}
