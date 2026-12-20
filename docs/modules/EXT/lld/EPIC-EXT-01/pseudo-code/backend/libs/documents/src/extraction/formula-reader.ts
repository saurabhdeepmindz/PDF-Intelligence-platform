/**
 * @file    formula-reader.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Finds the formulae of a page and keeps their structure. In plain words: a line with a power, an index, a fraction bar or mathematical signs is a formula; it is written down as the characters read and as a structured form (x^{2}, \frac{a}{b}); a formula that cannot be read with confidence is marked for review and its structured form is left empty, never guessed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/formula-reader.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-009
 * @ac       AC-EXT-33, AC-EXT-34, AC-EXT-35, AC-EXT-36
 * @contract API-CNT-02
 * @subtask  ST-EXT01-009-BE-01
 */


import type { BoundingBox, FormulaItem } from './content-model';
import type { Rule, Run } from './content-stream';

const MAX_FORMULAE = 2000;
const STRONG = /[∑∏∫√±×÷≤≥≠≈∞∂∇∈∉⊂⊃∪∩→⇒⇔≡∝πθλμσΩΔαβγδεφψω]/;
const BROKEN = /[\uFFFD\uE000-\uF8FF]/;
const REVIEW_BELOW = 0.7;
const TEX: Record<string, string> = { '×': '\\times ', '÷': '\\div ', '±': '\\pm ', '≤': '\\le ', '≥': '\\ge ', '≠': '\\ne ', '≈': '\\approx ', '∞': '\\infty ', '∑': '\\sum ', '∏': '\\prod ', '∫': '\\int ', '√': '\\sqrt ',
  '∂': '\\partial ', '∇': '\\nabla ', '∈': '\\in ', '∉': '\\notin ', '⊂': '\\subset ', '⊃': '\\supset ', '∪': '\\cup ', '∩': '\\cap ', '→': '\\to ', '⇒': '\\Rightarrow ', '⇔': '\\Leftrightarrow ', '≡': '\\equiv ', '∝': '\\propto ',
  '−': '-', 'π': '\\pi ', 'θ': '\\theta ', 'λ': '\\lambda ', 'μ': '\\mu ', 'σ': '\\sigma ', 'Ω': '\\Omega ', 'Δ': '\\Delta ', 'α': '\\alpha ', 'β': '\\beta ', 'γ': '\\gamma ', 'δ': '\\delta ', 'ε': '\\epsilon ', 'φ': '\\phi ', 'ψ': '\\psi ', 'ω': '\\omega ' };
const tex = (s: string): string => [...s].map((c) => TEX[c] ?? (/[#$%&_{}^~\\]/.test(c) ? `\\${c}` : c)).join('');

interface Piece extends Run { latex?: string; plain?: string }
interface Composed { text: string; latex: string; roles: Set<string>; headless: boolean }

/** One line of pieces, left to right: base text, raised text (powers) and lowered text (indices). */
function compose(pieces: Piece[]): Composed {
  const main = Math.max(...pieces.map((p) => p.size)), base = pieces.find((p) => p.size === main)?.y ?? 0;
  const roles = new Set<string>();
  let text = '', latex = '', role = 'base', end = pieces[0].x, headless = false;
  const close = (): void => { if (role !== 'base') latex += '}'; };
  pieces.sort((a, b) => a.x - b.x).forEach((p, n) => {
    const dy = p.y - base, small = p.size <= 0.85 * main && !p.latex;
    const r = small && dy > 0.2 * main ? 'sup' : small && dy < -0.12 * main ? 'sub' : 'base';
    if (n === 0 && r !== 'base') headless = true;
    const gap = p.x - end > 0.25 * p.size && r === 'base' ? ' ' : '';
    if (r !== role) { close(); latex += r === 'sup' ? '^{' : r === 'sub' ? '_{' : ''; if (r !== 'base') roles.add(r === 'sup' ? 'power' : 'index'); role = r; }
    text += gap + (p.plain ?? p.text); latex += gap + (p.latex ?? tex(p.text)); end = p.x + p.width;
  });
  close();
  return { text: text.replace(/\s+/g, ' ').trim(), latex: latex.replace(/\s+/g, ' ').trim(), roles, headless };
}

/** Replaces the runs above and below a bar by one piece that holds the fraction. */
function fractions(runs: Run[], rules: Rule[]): { pieces: Piece[] } {
  let pool: Piece[] = runs.slice();
  const made: Piece[] = [];
  for (const rule of rules) {
    const over = (r: Run): boolean => r.x + r.width / 2 >= rule.x0 - 2 && r.x + r.width / 2 <= rule.x1 + 2;
    const up = pool.filter((r) => over(r) && r.y > rule.y && r.y - rule.y < 1.8 * r.size), down = pool.filter((r) => over(r) && r.y + 0.5 * r.size < rule.y && rule.y - r.y < 1.8 * r.size);
    if (!up.length || !down.length) continue;
    const n = compose(up), d = compose(down), size = Math.max(...up.map((r) => r.size), ...down.map((r) => r.size));
    pool = pool.filter((r) => !up.includes(r) && !down.includes(r));
    made.push({ text: `(${n.text})/(${d.text})`, plain: `(${n.text})/(${d.text})`, latex: `\\frac{${n.latex}}{${d.latex}}`, x: rule.x0, y: rule.y - 0.25 * size, width: rule.x1 - rule.x0, size, font: up[0].font, color: up[0].color, angle: 0 });
  }
  return { pieces: [...pool, ...made] };
}

/** The formulae of one page. `unreadable` lowers the confidence, because a font that could not be decoded may hide part of a formula. */
export function readFormulae(page: number, runs: Run[], rules: Rule[], height: number, left: number, bottom: number, unreadable: boolean): FormulaItem[] {
  const { pieces } = fractions(runs.filter((r) => r.angle % 90 === 0), rules);
  const clusters: Array<{ base: number; main: number; items: Piece[] }> = [];
  for (const p of [...pieces].sort((a, b) => b.size - a.size || a.x - b.x)) {
    const c = clusters.find((k) => p.y - k.base <= 0.9 * k.main && k.base - p.y <= 0.6 * k.main);
    if (c) c.items.push(p); else clusters.push({ base: p.y, main: p.size, items: [p] });
  }
  const out: FormulaItem[] = [];
  for (const c of clusters.sort((a, b) => b.base - a.base)) {
    const k = compose(c.items.slice()), words = k.text.split(' ').length;
    const structure = [...k.roles, ...(c.items.some((p) => p.latex) ? ['fraction'] : [])];
    const prose = k.text.split(' ').filter((w) => /^\p{L}{4,}$/u.test(w)).length >= 3 && !k.text.includes('=') && !STRONG.test(k.text);
    const signal = !prose && ( structure.length > 0 && (words <= 3 || structure.includes('fraction') || k.text.includes('=') || STRONG.test(k.text)) || STRONG.test(k.text) && words <= 12 || (/[=]/.test(k.text) && words <= 6 && /[\p{L}\d]\s*=\s*[\p{L}\d(]/u.test(k.text)));
    if (!signal || out.length >= MAX_FORMULAE) continue;
    let confidence = 0.92;
    const why: string[] = [];
    if (BROKEN.test(k.text)) { confidence -= 0.35; why.push('a character could not be mapped'); }
    if (unreadable) { confidence -= 0.25; why.push('a font of this page could not be decoded'); }
    if (k.headless) { confidence -= 0.2; why.push('a raised or lowered part has nothing before it'); }
    const x0 = Math.min(...c.items.map((p) => p.x)), x1 = Math.max(...c.items.map((p) => p.x + p.width));
    const top = Math.max(...c.items.map((p) => p.y + 0.8 * p.size)), low = Math.min(...c.items.map((p) => p.y - 0.2 * p.size));
    const bbox: BoundingBox = { x: Math.round((x0 - left) * 100) / 100, y: Math.round((height - (top - bottom)) * 100) / 100, width: Math.round((x1 - x0) * 100) / 100, height: Math.round((top - low) * 100) / 100 };
    const needsReview = confidence < REVIEW_BELOW;
    out.push({ page, bbox, text: k.text, latex: needsReview ? null : k.latex, structure, confidence: Math.round(confidence * 100) / 100, needsReview, reason: why.length ? why.join('; ') : null });
  }
  return out;
}
