/**
 * @file    masking.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The masking of sensitive data in text. In plain words: replaces each personal or sensitive value with a placeholder such as [AADHAAR_1] (the same value always gets the same placeholder), keeps the map only in memory for one request, puts the values back in an answer and says where an answer's positions fall in the original text.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/masking.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-005
 * @ac       AC-RDX-20, AC-RDX-21, AC-RDX-22, AC-RDX-23, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract none
 * @subtask  ST-RDX01-005-BE-02
 */


import { MAX_TEXT_CHARS, BUILTIN_TYPES, detect } from './detectors';
import type { CustomType } from './detectors';

export interface MaskSpan { start: number; end: number; maskedStart: number; maskedEnd: number }
export interface Masked { text: string; spans: MaskSpan[] }
const PLACEHOLDER = /\[([A-Z][A-Z0-9_]*)_(\d{1,6})\]/g;
const CHUNK = Math.floor(MAX_TEXT_CHARS * 0.9);

/** One request's masking: the values found, by placeholder. The map is never kept beyond the request and never written anywhere. */
export class MaskSession {
  private readonly byValue = new Map<string, string>();
  private readonly values = new Map<string, string>();
  private readonly counts = new Map<string, number>();
  private readonly numbers = new Map<string, number>();
  private restored = 0;

  constructor(private readonly custom: ReadonlyArray<CustomType> = []) {}

  /** The text with every value found replaced; `spans` say where each replacement stands in both texts. */
  mask(text: string): Masked {
    const found = [];
    for (let at = 0; at < text.length;) {
      let end = Math.min(text.length, at + CHUNK);
      if (end < text.length) { const cut = text.lastIndexOf(' ', end); const nl = text.lastIndexOf('\n', end); end = Math.max(cut, nl) > at ? Math.max(cut, nl) : end; }
      for (const f of detect(text.slice(at, end), [...BUILTIN_TYPES, ...this.custom.map((c) => c.name)], this.custom)) found.push({ ...f, start: f.start + at, end: f.end + at });
      at = end;
    }
    let out = '';
    let pos = 0;
    const spans: MaskSpan[] = [];
    for (const f of found.sort((a, b) => a.start - b.start)) {
      if (f.start < pos) continue;
      const value = text.slice(f.start, f.end);
      const key = `${f.type}\u0000${value}`;
      let ph = this.byValue.get(key);
      if (!ph) {
        const n = (this.numbers.get(f.type) ?? 0) + 1;
        this.numbers.set(f.type, n);
        ph = `[${f.type.toUpperCase()}_${n}]`;
        this.byValue.set(key, ph);
        this.values.set(ph, value);
      }
      out += text.slice(pos, f.start);
      spans.push({ start: f.start, end: f.end, maskedStart: out.length, maskedEnd: out.length + ph.length });
      out += ph;
      pos = f.end;
      this.counts.set(f.type, (this.counts.get(f.type) ?? 0) + 1);
    }
    return { text: out + text.slice(pos), spans };
  }

  /** The answer with every placeholder this session made replaced by its value; any other text in brackets is left alone. */
  restore(text: string): string {
    return text.replace(PLACEHOLDER, (all) => { const v = this.values.get(all); if (v === undefined) return all; this.restored += 1; return v; });
  }

  /** Numbers for the record: how many values were masked, by type, how many placeholders were put back. */
  stats(): { masked: number; distinct: number; byType: Record<string, number>; restored: number } {
    const byType: Record<string, number> = {};
    let masked = 0;
    for (const [t, n] of this.counts) { byType[t] = n; masked += n; }
    return { masked, distinct: this.values.size, byType, restored: this.restored };
  }
}

/** Where a position of the masked text stands in the original: inside a placeholder, the start moves to the start of the value and the end to its end. */
export function toOriginal(spans: ReadonlyArray<MaskSpan>, pos: number, edge: 'start' | 'end'): number {
  let shift = 0;
  for (const s of spans) {
    if (pos >= s.maskedEnd) { shift = s.end - s.maskedEnd; continue; }
    if (pos > s.maskedStart || (pos === s.maskedStart && edge === 'end')) return edge === 'start' ? s.start : s.end;
    break;
  }
  return pos + shift;
}
