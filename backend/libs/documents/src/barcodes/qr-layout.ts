/**
 * @file    qr-layout.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * QR code layout. In plain words: the fixed facts of a QR code of version 1 to 10 (size, blocks, check codewords, alignment squares), which squares are the fixed pattern and which carry data, the order in which the data is placed, the eight masks, and the format information with its repair.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/barcodes/qr-layout.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23, AC-RCH-24
 * @contract API-CNT-04
 * @subtask  ST-RCH01-006-BE-02
 */


export type Level = 'L' | 'M' | 'Q' | 'H';
export const MAX_VERSION = 10;
export const LEVELS: readonly Level[] = ['L', 'M', 'Q', 'H'];
const LEVEL_BITS: Record<Level, number> = { L: 1, M: 0, Q: 3, H: 2 };
/** Codewords of the whole symbol, version 1 to 10. */
export const TOTAL_CODEWORDS = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
/** [blocks, check codewords in each block] for L, M, Q, H; a short block holds the data divided by the blocks, the last (data mod blocks) blocks one more. */
export const BLOCKS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [[],
  [[1, 7], [1, 10], [1, 13], [1, 17]], [[1, 10], [1, 16], [1, 22], [1, 28]], [[1, 15], [1, 26], [2, 18], [2, 22]], [[1, 20], [2, 18], [2, 26], [4, 16]], [[1, 26], [2, 24], [4, 18], [4, 22]],
  [[2, 18], [4, 16], [4, 24], [4, 28]], [[2, 20], [4, 18], [6, 18], [5, 26]], [[2, 24], [4, 22], [6, 22], [6, 26]], [[2, 30], [5, 22], [8, 20], [8, 24]], [[4, 18], [5, 26], [8, 24], [8, 28]]];
export const ALIGNMENT: ReadonlyArray<readonly number[]> = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
export const sizeOf = (version: number): number => 17 + 4 * version;
export const dataCodewords = (version: number, level: Level): number => TOTAL_CODEWORDS[version] - BLOCKS[version][LEVELS.indexOf(level)][0] * BLOCKS[version][LEVELS.indexOf(level)][1];

/** The sizes of the data blocks, in order. */
export function blockSizes(version: number, level: Level): { data: number[]; ec: number } {
  const [count, ec] = BLOCKS[version][LEVELS.indexOf(level)];
  const total = dataCodewords(version, level);
  const base = Math.floor(total / count), longer = total % count;
  return { data: Array.from({ length: count }, (_, i) => base + (i >= count - longer ? 1 : 0)), ec };
}

/** Squares that are not data: the three corner squares with their edges and the format information, the timing lines, the alignment squares, the dark square and (from version 7) the version information. */
export function functionMask(version: number): boolean[][] {
  const n = sizeOf(version);
  const f = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const fill = (x0: number, y0: number, x1: number, y1: number): void => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (y >= 0 && y < n && x >= 0 && x < n) f[y][x] = true; };
  fill(0, 0, 8, 8); fill(n - 8, 0, n - 1, 8); fill(0, n - 8, 8, n - 1);
  fill(6, 0, 6, n - 1); fill(0, 6, n - 1, 6);
  const c = ALIGNMENT[version];
  for (const cy of c) for (const cx of c) if (!((cx === 6 && cy === 6) || (cx === 6 && cy === c[c.length - 1]) || (cx === c[c.length - 1] && cy === 6))) fill(cx - 2, cy - 2, cx + 2, cy + 2);
  if (version >= 7) { fill(n - 11, 0, n - 9, 5); fill(0, n - 11, 5, n - 9); }
  return f;
}

/** The places of the data bits in the order the codewords are written: from the bottom right, two columns at a time, up and then down, jumping over the timing column. */
export function dataPlaces(version: number): Array<[number, number]> {
  const n = sizeOf(version), f = functionMask(version);
  const out: Array<[number, number]> = [];
  let up = true;
  for (let x = n - 1; x > 0; x -= 2) {
    if (x === 6) x = 5;
    for (let k = 0; k < n; k++) {
      const y = up ? n - 1 - k : k;
      for (const cx of [x, x - 1]) if (!f[y][cx]) out.push([cx, y]);
    }
    up = !up;
  }
  return out;
}

export const MASKS: ReadonlyArray<(x: number, y: number) => boolean> = [
  (x, y) => (x + y) % 2 === 0, (_x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** The 15 format bits of a level and a mask: five data bits, ten BCH check bits, then the fixed mask 0x5412. */
export function formatBits(level: Level, mask: number): number {
  const data = (LEVEL_BITS[level] << 3) | mask;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  return ((data << 10) | rem) ^ 0x5412;
}
const popcount = (v: number): number => { let c = 0; for (let x = v; x; x >>= 1) c += x & 1; return c; };

/** Level and mask from the 15 format bits as read; up to three wrong bits are repaired by taking the nearest of the 32 valid codes. */
export function readFormat(bits: number): { level: Level; mask: number } | null {
  let best: { level: Level; mask: number; d: number } | null = null;
  for (const level of LEVELS) for (let mask = 0; mask < 8; mask++) {
    const d = popcount(formatBits(level, mask) ^ bits);
    if (!best || d < best.d) best = { level, mask, d };
  }
  return best && best.d <= 3 ? { level: best.level, mask: best.mask } : null;
}

/** The two places of the format bits as [x, y] lists, first bit (the most significant) first. */
export function formatPlaces(n: number): Array<Array<[number, number]>> {
  const one: Array<[number, number]> = [];
  for (let i = 0; i < 6; i++) one.push([i, 8]);
  one.push([7, 8], [8, 8], [8, 7]);
  for (let j = 5; j >= 0; j--) one.push([8, j]);
  const two: Array<[number, number]> = [];
  for (let j = n - 1; j >= n - 7; j--) two.push([8, j]);
  for (let i = n - 8; i < n; i++) two.push([i, 8]);
  return [one, two];
}
