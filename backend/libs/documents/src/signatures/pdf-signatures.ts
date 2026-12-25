/**
 * @file    pdf-signatures.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The finding of the digital signatures in a PDF. In plain words: each signature of a PDF names the parts of the file it covers (its byte range) and holds its data in the gap between them; this reads them with every number checked, at most 50 signatures, and says whether the signature covers the whole file.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/signatures/pdf-signatures.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-02
 */


export const MAX_SIGNATURES = 50;
const MAX_CONTENTS = 131072;

export interface FoundSignature {
  index: number; byteRange: [number, number, number, number]; contents?: Buffer; signed?: Buffer;
  /** True when nothing follows the signed parts but white space: the file is as it was signed. */
  coversWholeFile: boolean; claimedAt?: Date; problem?: string;
}

const RANGE = /\/ByteRange\s*\[\s*(\d{1,12})\s+(\d{1,12})\s+(\d{1,12})\s+(\d{1,12})\s*\]/g;
const CLAIMED = /\/M\s*\(D:(\d{14})/;

function claimed(text: string, at: number, gap: number): Date | undefined {
  const m = CLAIMED.exec(text.slice(Math.max(0, at - 500), at + gap + 500));
  if (!m) return undefined;
  const d = new Date(Date.UTC(Number(m[1].slice(0, 4)), Number(m[1].slice(4, 6)) - 1, Number(m[1].slice(6, 8)), Number(m[1].slice(8, 10)), Number(m[1].slice(10, 12)), Number(m[1].slice(12, 14))));
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/** The signatures of the file in the order of their byte ranges. A signature whose numbers do not fit the file or whose data is not readable is returned with a problem. */
export function findSignatures(file: Buffer): { items: FoundSignature[]; truncated: boolean } {
  const text = file.toString('latin1');
  const items: FoundSignature[] = [];
  let truncated = false;
  for (const m of text.matchAll(RANGE)) {
    if (items.length >= MAX_SIGNATURES) { truncated = true; break; }
    const r = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])] as [number, number, number, number];
    const base = { index: items.length + 1, byteRange: r, coversWholeFile: false };
    const [a, b, c, d] = r;
    if (a !== 0 || b < 1 || c < b + 2 || c + d > file.length || !Number.isSafeInteger(c + d)) { items.push({ ...base, problem: 'byte_range_invalid' }); continue; }
    const gap = file.subarray(b, c).toString('latin1');
    const hex = gap.startsWith('<') && gap.endsWith('>') ? gap.slice(1, -1).replace(/\s/g, '') : undefined;
    const whole = /^\s*$/.test(file.subarray(c + d).toString('latin1'));
    const at = claimed(text, m.index as number, c - b);
    if (hex === undefined || hex.length % 2 !== 0 || hex.length / 2 > MAX_CONTENTS || !/^[0-9A-Fa-f]*$/.test(hex)) { items.push({ ...base, coversWholeFile: whole, ...(at ? { claimedAt: at } : {}), problem: 'contents_unreadable' }); continue; }
    items.push({ ...base, coversWholeFile: whole, contents: Buffer.from(hex, 'hex'), signed: Buffer.concat([file.subarray(0, b), file.subarray(c, c + d)]), ...(at ? { claimedAt: at } : {}) });
  }
  return { items, truncated };
}
