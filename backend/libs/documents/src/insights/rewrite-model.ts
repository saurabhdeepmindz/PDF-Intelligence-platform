/**
 * @file    rewrite-model.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The model of the rewrite. In plain words: the question put to the model (the pieces of text and the reading level wanted) and a stand-in that swaps legal and formal words for plain ones and splits long sentences; the real model of the gateway replaces it without a change elsewhere.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/rewrite-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-008
 * @ac       AC-INS-32, AC-INS-33, AC-INS-35
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-008-BE-03
 */


import type { Level } from './rewrite-options';

/** One piece of text to rewrite: a title or a block, with the identifier to find it again. */
export interface RewriteUnit { id: string; text: string }
export interface RewriteInput { level: Level; units: readonly RewriteUnit[] }
export interface RewriteReading { units: RewriteUnit[]; confidence: number }
/** The model behind the gateway. `levels` are the reading levels it writes at. Anything that answers this question can stand in, including a model installed offline. */
export interface RewriteModelPort { readonly id: string; readonly levels: readonly Level[]; rewrite(input: RewriteInput): Promise<RewriteReading> }

const PHRASES: Array<[RegExp, string]> = [
  [/\bin the event that\b/gi, 'if'], [/\bpursuant to\b/gi, 'under'], [/\bprior to\b/gi, 'before'], [/\bsubsequent to\b/gi, 'after'], [/\bnotwithstanding\b/gi, 'despite'], [/\bwith respect to\b/gi, 'about'], [/\bin accordance with\b/gi, 'following'], [/\bat the expense of\b/gi, 'paid by'],
];
const WORDS: Record<string, string> = {
  hereinafter: 'from now on', herein: 'in this document', thereof: 'of it', thereto: 'to it', whereas: 'since', forthwith: 'at once', aforementioned: 'earlier', remuneration: 'pay', remunerate: 'pay', utilise: 'use', commence: 'start', commencement: 'start', terminate: 'end', cease: 'stop', requisite: 'needed', approximately: 'about', additional: 'extra', assist: 'help', endeavour: 'try', purchaser: 'buyer', obligations: 'duties', liable: 'responsible', consideration: 'payment', shall: 'must', indemnify: 'cover the loss of',
};
const recase = (from: string, to: string): string => (from[0] === from[0].toUpperCase() && from[0] !== from[0].toLowerCase() ? to[0].toUpperCase() + to.slice(1) : to);
const plain = (text: string): string => {
  let t = text;
  for (const [re, to] of PHRASES) t = t.replace(re, (m) => recase(m, to));
  return t.replace(/\p{L}+/gu, (w) => { const r = WORDS[w.toLowerCase()]; return r ? recase(w, r) : w; });
};
/** A long sentence is cut at a semicolon, or at ", and" after its twelfth word, so that each part stands alone. */
const split = (text: string): string => text.split(/(?<=[.!?])\s+/).map((s) => {
  const parts = s.split(/;\s+/);
  const cut = parts.flatMap((p) => { const w = p.split(/\s+/); const i = w.findIndex((x, k) => k >= 12 && /,$/.test(x) && /^(?:and|but)$/i.test(w[k + 1] ?? '')); return w.length > 25 && i > 0 ? [`${w.slice(0, i + 1).join(' ').replace(/,$/, '')}.`, w.slice(i + 2).join(' ')] : [p]; });
  return cut.map((p, k) => (k === 0 ? p : p[0].toUpperCase() + p.slice(1))).map((p, k, a) => (k < a.length - 1 && !/[.!?]$/.test(p) ? `${p}.` : p)).join(' ');
}).join(' ');

/** A stand-in for the model of the gateway: it swaps legal and formal words and phrases for plain ones and, at the simple level, cuts long sentences. It writes at the simple and standard levels only; its confidence is low by design. */
export class StandInRewriter implements RewriteModelPort {
  readonly id = 'stand-in-rewriter-1';
  readonly levels: readonly Level[] = ['simple', 'standard'];
  async rewrite(input: RewriteInput): Promise<RewriteReading> {
    let changed = 0;
    const units = input.units.map((u) => { const t = input.level === 'simple' ? split(plain(u.text)) : plain(u.text); if (t !== u.text) changed += 1; return { id: u.id, text: t }; });
    return { units, confidence: Math.round((input.units.length === 0 ? 0 : 0.4 + 0.3 * (changed / input.units.length)) * 100) / 100 };
  }
}
