/**
 * @file    gf-rs.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Reed-Solomon over GF(256). In plain words: the arithmetic a QR code uses to repair damaged data; finds and corrects wrong codewords of a block, or says that it cannot.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/barcodes/gf-rs.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23, AC-RCH-24
 * @contract API-CNT-04
 * @subtask  ST-RCH01-006-BE-02
 */


const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

export const gfMul = (a: number, b: number): number => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);
const gfDiv = (a: number, b: number): number => (a === 0 ? 0 : EXP[(LOG[a] + 255 - LOG[b]) % 255]);
export const gfPow = (e: number): number => EXP[((e % 255) + 255) % 255];

/** The codewords of a block (data first, then the `ec` check codewords) with the wrong ones put right; null when more are wrong than `ec` can repair. `fixed` counts the codewords changed. */
export function rsCorrect(block: readonly number[], ec: number): { codewords: number[]; fixed: number } | null {
  const n = block.length;
  const cw = block.slice();
  const s: number[] = [];
  for (let i = 0; i < ec; i++) { let v = 0; for (const c of cw) v = gfMul(v, gfPow(i)) ^ c; s.push(v); }
  if (s.every((v) => v === 0)) return { codewords: cw, fixed: 0 };
  // Berlekamp-Massey: the error locator
  let C = [1], B = [1], L = 0, m = 1, b = 1;
  for (let k = 0; k < ec; k++) {
    let d = s[k];
    for (let i = 1; i <= L; i++) d ^= gfMul(C[i] ?? 0, s[k - i]);
    if (d === 0) { m++; continue; }
    const T = C.slice();
    const coef = gfDiv(d, b);
    const shifted = new Array(m).fill(0).concat(B.map((x) => gfMul(x, coef)));
    C = Array.from({ length: Math.max(C.length, shifted.length) }, (_, i) => (C[i] ?? 0) ^ (shifted[i] ?? 0));
    if (2 * L <= k) { L = k + 1 - L; B = T; b = d; m = 1; } else m++;
  }
  const positions: number[] = [];
  for (let j = 0; j < n; j++) {
    let v = 0;
    for (let i = 0; i < C.length; i++) v ^= gfMul(C[i], gfPow(-j * i));
    if (v === 0) positions.push(j);
  }
  if (positions.length !== L || L === 0 || L > ec / 2) return null;
  // Forney: the size of each error
  const omega = Array.from({ length: ec }, (_, i) => { let v = 0; for (let j = 0; j <= i; j++) v ^= gfMul(C[j] ?? 0, s[i - j]); return v; });
  for (const j of positions) {
    let num = 0, den = 0;
    for (let i = 0; i < omega.length; i++) num ^= gfMul(omega[i], gfPow(-j * i));
    for (let i = 1; i < C.length; i += 2) den ^= gfMul(C[i], gfPow(-j * (i - 1)));
    if (den === 0) return null;
    cw[n - 1 - j] ^= gfMul(gfPow(j), gfDiv(num, den));
  }
  const again: number[] = [];
  for (let i = 0; i < ec; i++) { let v = 0; for (const c of cw) v = gfMul(v, gfPow(i)) ^ c; again.push(v); }
  return again.every((v) => v === 0) ? { codewords: cw, fixed: positions.length } : null;
}

/** The check codewords of a block of data codewords (used to build test codes and to check the decoder). */
export function rsEncode(data: readonly number[], ec: number): number[] {
  let gen = [1];
  for (let i = 0; i < ec; i++) {
    const next = new Array(gen.length + 1).fill(0);
    gen.forEach((g, k) => { next[k] ^= g; next[k + 1] ^= gfMul(g, gfPow(i)); });
    gen = next;
  }
  const out = new Array(ec).fill(0);
  for (const d of data) {
    const f = d ^ out[0];
    out.shift(); out.push(0);
    if (f !== 0) for (let i = 0; i < ec; i++) out[i] ^= gfMul(gen[i + 1], f);
  }
  return out;
}
