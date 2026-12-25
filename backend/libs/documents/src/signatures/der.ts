/**
 * @file    der.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * A small reader of DER data (the encoding of signatures and certificates). In plain words: reads the pieces of a signature block one by one with every length checked, so that broken or hostile data is refused and never read past its end.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/signatures/der.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-02
 */


export interface Tlv { tag: number; start: number; header: number; end: number }

/** Reads the piece that starts at `at`: one-byte tags and definite lengths only; anything else, or a piece that does not fit, is refused. */
export function read(buf: Buffer, at: number, limit: number = buf.length): Tlv {
  if (at < 0 || at + 2 > limit) throw new RangeError('DER: no data');
  const tag = buf[at];
  if ((tag & 0x1f) === 0x1f) throw new RangeError('DER: tag form not supported');
  let len = buf[at + 1];
  let header = 2;
  if (len & 0x80) {
    const n = len & 0x7f;
    if (n === 0 || n > 4 || at + 2 + n > limit) throw new RangeError('DER: length form not supported');
    len = 0;
    for (let i = 0; i < n; i += 1) len = len * 256 + buf[at + 2 + i];
    header = 2 + n;
  }
  const end = at + header + len;
  if (end > limit) throw new RangeError('DER: piece longer than its data');
  return { tag, start: at, header, end };
}

export const body = (buf: Buffer, t: Tlv): Buffer => buf.subarray(t.start + t.header, t.end);
export const whole = (buf: Buffer, t: Tlv): Buffer => buf.subarray(t.start, t.end);

/** The pieces inside a piece, in order (at most 200). */
export function children(buf: Buffer, t: Tlv): Tlv[] {
  const out: Tlv[] = [];
  let at = t.start + t.header;
  while (at < t.end) {
    if (out.length >= 200) throw new RangeError('DER: too many pieces');
    const c = read(buf, at, t.end);
    out.push(c);
    at = c.end;
  }
  return out;
}

/** The dotted form of an object identifier. */
export function oid(buf: Buffer, t: Tlv): string {
  const b = body(buf, t);
  if (t.tag !== 0x06 || b.length === 0) throw new RangeError('DER: not an object identifier');
  const parts: number[] = [Math.floor(b[0] / 40), b[0] % 40];
  let v = 0;
  for (let i = 1; i < b.length; i += 1) { v = v * 128 + (b[i] & 0x7f); if (!(b[i] & 0x80)) { parts.push(v); v = 0; } }
  return parts.join('.');
}

/** The time of a UTCTime or GeneralizedTime piece, or nothing when it is not readable. */
export function time(buf: Buffer, t: Tlv): Date | undefined {
  const s = body(buf, t).toString('latin1');
  const m = t.tag === 0x17 ? /^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?Z$/.exec(s) : t.tag === 0x18 ? /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?Z$/.exec(s) : null;
  if (!m) return undefined;
  const year = t.tag === 0x17 ? (Number(m[1]) >= 50 ? 1900 : 2000) + Number(m[1]) : Number(m[1]);
  const d = new Date(Date.UTC(year, Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6] ?? 0)));
  return Number.isNaN(d.getTime()) ? undefined : d;
}
