/**
 * @file    classification-model.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Classification. In plain words: the types a tenant defines, the port of the model that chooses one of them for a document, and a stand-in model that counts the words of each type until a real model is connected through the gateway.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/classification-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-001
 * @ac       AC-INS-01, AC-INS-02, AC-INS-03
 * @contract API-CNT-09
 * @subtask  ST-INS01-001-BE-03
 */


/** One type of document a tenant defines: its name, an optional category and optional words that point to it. */
export interface TypeDefinition { name: string; category: string | null; keywords: string[] }
/** What the model is shown: the types and the text of the document (first pages, in reading order). The text is never kept. */
export interface ClassificationInput { types: readonly TypeDefinition[]; text: string; firstLines: readonly string[] }
export interface TypeScore { type: string; category: string | null; confidence: number }
/** The answer of the model: the types ordered from the most to the least likely, each with a confidence from 0 to 1. */
export interface ClassificationReading { scores: TypeScore[] }
/** The model behind the gateway. Anything that answers this question can stand in, including a model installed offline. */
export interface ClassifierPort { readonly id: string; classify(input: ClassificationInput): Promise<ClassificationReading> }

const words = (s: string): string[] => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3);
const count = (hay: string, needle: string): number => { let n = 0, at = hay.indexOf(needle); while (at >= 0) { n += 1; at = hay.indexOf(needle, at + needle.length); } return n; };

/** The phrases that point to a type: its name, the words of its name and its keywords. */
export function cuesOf(t: TypeDefinition): string[] {
  const all = [t.name.toLowerCase(), ...words(t.name), ...t.keywords.map((k) => k.toLowerCase())];
  return [...new Set(all.filter((c) => c.length >= 3))];
}

/** A stand-in for the model of the gateway: each type scores the places its cues are found in, a cue in the first lines (the title) counting three times; the confidence is the share of the type among all, kept low when there is little evidence. */
export class StandInClassifier implements ClassifierPort {
  readonly id = 'stand-in-classifier-1';
  async classify(input: ClassificationInput): Promise<ClassificationReading> {
    const body = input.text.toLowerCase(), head = input.firstLines.join(' ').toLowerCase();
    const raw = input.types.map((t) => ({ t, hits: cuesOf(t).reduce((n, c) => n + Math.min(count(body, c), 20) + 3 * Math.min(count(head, c), 5), 0) }));
    const total = raw.reduce((n, r) => n + r.hits, 0);
    const scores = raw.map(({ t, hits }) => ({ type: t.name, category: t.category, hits, confidence: total === 0 ? 0 : Math.min(0.95, (hits / total) * (hits / (hits + 2))) }));
    scores.sort((a, b) => b.hits - a.hits || a.type.localeCompare(b.type));
    return { scores: scores.map(({ type, category, confidence }) => ({ type, category, confidence: Math.round(confidence * 100) / 100 })) };
  }
}
