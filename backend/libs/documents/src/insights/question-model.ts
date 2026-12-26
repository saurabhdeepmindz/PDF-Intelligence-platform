/**
 * @file    question-model.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The model of the question answering. In plain words: the question put to the model (the question and the passages of the document) and a stand-in that answers with the sentences of the document that share the most words with the question; the real model of the gateway replaces it without a change elsewhere.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/question-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-005
 * @ac       AC-INS-19, AC-INS-20, AC-INS-21
 * @contract API-CNT-12
 * @subtask  ST-INS01-005-BE-05
 */


/** A piece of the document the model reads: one block with its page. */
export interface QuestionPassage { id: string; page: number; text: string }
export interface QuestionInput { question: string; language: string | null; passages: readonly QuestionPassage[] }
/** The sentence the answer rests on: the block it stands in and where (start and end of the characters). */
export interface Evidence { passageId: string; text: string; start: number; end: number }
/** An answer only from the document: with no evidence there is no answer. Confidence is from 0 to 1. */
export interface QuestionReading { answered: boolean; answer: string; evidence: Evidence[]; confidence: number }
/** The model behind the gateway. Anything that answers this question can stand in, including a model installed offline. */
export interface QuestionModelPort { readonly id: string; /** True when the model runs outside the platform: its input is then masked (EPIC-RDX-01). */ readonly external?: boolean; answer(input: QuestionInput): Promise<QuestionReading> }

const STOP = new Set('what which who whom whose when where why how is are was were the an of in on to for and or does do did this that these those with by from at be been it its as about document text say says said mention mentions tell please there any have has had can will shall would should could are not than then also into over under between'.split(' '));
const stem = (w: string): string => (w.length > 4 && w.endsWith('es') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);
const words = (t: string): string[] => (t.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => !STOP.has(w) && (w.length >= 3 || /\d/.test(w))).map(stem);
const split = (t: string): Array<{ text: string; start: number }> => {
  const out: Array<{ text: string; start: number }> = [];
  for (const m of t.matchAll(/(?:[^.!?\n]|[.!?](?!\s|$))+(?:[.!?]+(?=\s|$)|$)/g)) { const text = m[0].trim(); if (text.length >= 8) out.push({ text, start: (m.index ?? 0) + m[0].indexOf(text) }); }
  return out;
};

/** A stand-in for the model of the gateway: the sentences that share the most words with the question answer it, and nothing answers when fewer than half of the words of the question are found. Its confidence is lower than a model's by design. */
export class StandInQuestionModel implements QuestionModelPort {
  readonly id = 'stand-in-questions-1';
  async answer(input: QuestionInput): Promise<QuestionReading> {
    const key = [...new Set(words(input.question))];
    const none: QuestionReading = { answered: false, answer: '', evidence: [], confidence: 0 };
    if (key.length === 0) return none;
    const scored = input.passages.flatMap((p) => split(p.text).map((s) => {
      const have = new Set(words(s.text));
      return { passageId: p.id, text: s.text, start: s.start, score: key.filter((k) => have.has(k)).length / key.length };
    }));
    const best = Math.max(0, ...scored.map((s) => s.score));
    if (best < 0.5) return none;
    const top = scored.filter((s) => s.score === best).slice(0, 2);
    return { answered: true, answer: top.map((s) => s.text).join(' '), evidence: top.map((s) => ({ passageId: s.passageId, text: s.text, start: s.start, end: s.start + s.text.length })), confidence: Math.round(Math.min(0.9, 0.3 + 0.6 * best) * 100) / 100 };
  }
}
