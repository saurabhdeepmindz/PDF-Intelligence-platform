/**
 * @file    summary-model.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Summaries. In plain words: the passages a summary is drawn from, the port of the model that writes it, and a stand-in model that picks the most telling sentences of the document until a real model is connected through the gateway.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/summary-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-002
 * @ac       AC-INS-05, AC-INS-06, AC-INS-07
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-002-BE-02
 */


export const LENGTHS = { short: 3, medium: 6, long: 12 } as const;
export type Length = keyof typeof LENGTHS;
export const AUDIENCES = ['general', 'executive', 'technical'] as const;
export type Audience = (typeof AUDIENCES)[number];
/** A piece of the document the summary may be drawn from: one block, with its page and section. */
export interface Passage { id: string; page: number; sectionId: string | null; text: string }
export interface SummaryInput { passages: readonly Passage[]; sentences: number; audience: Audience }
/** One sentence of the summary and the passage it was drawn from. */
export interface SummarySentence { text: string; passageId: string }
export interface SummaryReading { sentences: SummarySentence[]; confidence: number }
/** The model behind the gateway. Anything that answers this question can stand in, including a model installed offline. */
export interface SummariserPort { readonly id: string; summarise(input: SummaryInput): Promise<SummaryReading> }

const STOP = new Set('about above after again also because been before being between both could does doing during each from have having here into just more most only other over same should some such than that their them then there these they this those through under until very were what when where which while will with would your'.split(' '));
const EXECUTIVE = /\d|total|risk|cost|decision|must|summary|conclusion|recommend/i;
const TECHNICAL = /\b(system|process|method|configuration|data|interface|model|version|parameter)\b/i;
const split = (t: string): string[] => t.split(/(?<=[.!?])\s+(?=[\p{Lu}\d"'(])/u).map((s) => s.trim()).filter((s) => s.length >= 20 && s.length <= 500);
const wordsOf = (s: string): string[] => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4 && !STOP.has(w));

/** A stand-in for the model of the gateway: it takes whole sentences of the document (never new words), the ones that use the words most used in the document, with a lean towards figures for an executive and technical words for a technical reader, and keeps them in the order of the document. Its confidence is low by design. */
export class StandInSummariser implements SummariserPort {
  readonly id = 'stand-in-summariser-1';
  async summarise(input: SummaryInput): Promise<SummaryReading> {
    const all = input.passages.flatMap((p, pi) => split(p.text).map((text, si) => ({ text, passageId: p.id, order: pi * 1000 + si })));
    const freq = new Map<string, number>();
    for (const s of all) for (const w of wordsOf(s.text)) freq.set(w, (freq.get(w) ?? 0) + 1);
    const scored = all.map((s) => {
      const ws = wordsOf(s.text);
      const base = ws.reduce((n, w) => n + (freq.get(w) ?? 0), 0) / Math.sqrt(ws.length + 1);
      const lean = (input.audience === 'executive' && EXECUTIVE.test(s.text)) || (input.audience === 'technical' && TECHNICAL.test(s.text)) ? 3 : 0;
      return { ...s, score: base + lean };
    });
    const chosen = [...scored].sort((a, b) => b.score - a.score || a.order - b.order).slice(0, input.sentences).sort((a, b) => a.order - b.order);
    return { sentences: chosen.map(({ text, passageId }) => ({ text, passageId })), confidence: chosen.length === 0 ? 0 : chosen.length >= input.sentences ? 0.5 : 0.35 };
  }
}
