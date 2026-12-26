/**
 * @file    der-build.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * A small writer of DER data (the encoding of signatures and certificates). In plain words: puts the pieces of a signature block together with their lengths, the reverse of the reader.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/signatures/der-build.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-02
 */


const lengthOf = (n: number): Buffer => {
  if (n < 128) return Buffer.from([n]);
  const bytes: number[] = [];
  for (let v = n; v > 0; v = Math.floor(v / 256)) bytes.unshift(v % 256);
  return Buffer.from([0x80 | bytes.length, ...bytes]);
};

/** One piece: its tag, its length and the pieces inside. */
export const tlv = (tag: number, ...parts: Buffer[]): Buffer => {
  const body = Buffer.concat(parts);
  return Buffer.concat([Buffer.from([tag]), lengthOf(body.length), body]);
};
export const seq = (...parts: Buffer[]): Buffer => tlv(0x30, ...parts);
export const set = (...parts: Buffer[]): Buffer => tlv(0x31, ...parts);
export const octets = (b: Buffer): Buffer => tlv(0x04, b);
export const nul = (): Buffer => Buffer.from([0x05, 0x00]);
/** A tagged piece of the form [n] with the pieces inside (constructed). */
export const ctx = (n: number, ...parts: Buffer[]): Buffer => tlv(0xa0 + n, ...parts);
export const utf8 = (s: string): Buffer => tlv(0x0c, Buffer.from(s, 'utf8'));
/** A whole number from its bytes (a leading zero is added when the first bit is set). */
export const integer = (b: Buffer): Buffer => { const t = b.length === 0 ? Buffer.from([0]) : b; return tlv(0x02, t[0] & 0x80 ? Buffer.concat([Buffer.from([0]), t]) : t); };

export function oid(dotted: string): Buffer {
  const n = dotted.split('.').map(Number);
  if (n.length < 2 || n.some((x) => !Number.isInteger(x) || x < 0)) throw new RangeError('bad object identifier');
  const out: number[] = [n[0] * 40 + n[1]];
  for (const v of n.slice(2)) {
    const part: number[] = [v & 0x7f];
    for (let r = Math.floor(v / 128); r > 0; r = Math.floor(r / 128)) part.unshift((r & 0x7f) | 0x80);
    out.push(...part);
  }
  return tlv(0x06, Buffer.from(out));
}

/** A time as UTCTime (years 1950 to 2049) or GeneralizedTime. */
export function time(d: Date): Buffer {
  const p = (v: number, w = 2): string => String(v).padStart(w, '0');
  const y = d.getUTCFullYear();
  const rest = `${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;
  return y >= 1950 && y < 2050 ? tlv(0x17, Buffer.from(`${p(y % 100)}${rest}`, 'latin1')) : tlv(0x18, Buffer.from(`${p(y, 4)}${rest}`, 'latin1'));
}
