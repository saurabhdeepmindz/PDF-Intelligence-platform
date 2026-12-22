/**
 * @file    extraction-model.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The model of the data extraction. In plain words: the question put to the model (the passages and the values wanted) and a stand-in that reads a value next to its label; the real model of the gateway replaces it without a change elsewhere.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/extraction-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-004
 * @ac       AC-INS-15, AC-INS-16, AC-INS-17
 * @contract API-CNT-11
 * @subtask  ST-INS01-004-BE-05
 */


import type { FieldSpec } from './extraction-schema';

/** A piece of the document the model reads: one block with its page. */
export interface ExtractionPassage { id: string; page: number; text: string }
export interface ExtractionInput { passages: readonly ExtractionPassage[]; fields: readonly FieldSpec[] }
/** The text found for one value, where it stands in the block (start and end of the characters) and a confidence from 0 to 1. A value the model did not find is left out, never guessed. */
export interface FoundValue { field: string; raw: string; passageId: string; start: number; end: number; confidence: number }
export interface ExtractionReading { values: FoundValue[] }
/** The model behind the gateway. Anything that answers this question can stand in, including a model installed offline. */
export interface ExtractionModelPort { readonly id: string; extract(input: ExtractionInput): Promise<ExtractionReading> }

const DATE = '\\d{4}-\\d{2}-\\d{2}|\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|\\d{1,2}(?:st|nd|rd|th)?\\s+[A-Za-z]{3,9}\\.?,?\\s+\\d{4}|[A-Za-z]{3,9}\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+\\d{4}';
const NUMBER = '(?:₹|Rs\\.?|INR|\\$|USD|EUR|€|£)?\\s?-?\\d[\\d,]*(?:\\.\\d+)?';
const CODE = '[A-Za-z0-9][\\w\\-/.]*[A-Za-z0-9]|[A-Za-z0-9]';
const PHRASE = '[^\\n;]{1,80}?(?=\\s{2,}|[;\\n]|\\.\\s*$|\\s+(?:for|payable|dated|due|issued|effective)\\s|$)';
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ALIAS: Record<string, string> = { number: '(?:number|no\\.?|#)', no: '(?:number|no\\.?|#)' };

/** The words of a name: `invoice_number` and `invoiceNumber` both give invoice, number. */
const wordsOf = (name: string): string[] => name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(/[_\s]+/).filter(Boolean).map((w) => w.toLowerCase());

function valueShape(f: FieldSpec, words: string[]): string {
  if (f.type === 'date') return DATE;
  if (f.type === 'number' || f.type === 'integer') return NUMBER;
  if (f.type === 'boolean') return '(?:yes|no|true|false)\\b';
  if (f.enum) return `(?:${f.enum.map(escape).join('|')})(?![A-Za-z0-9])`;
  return /^(id|no|number|code|ref|reference)$/.test(words[words.length - 1]) ? CODE : PHRASE;
}

function pattern(f: FieldSpec): RegExp | null {
  const words = wordsOf(f.name);
  if (words.length === 0) return null;
  const label = words.map((w) => ALIAS[w] ?? escape(w)).join('[\\s_-]*');
  return new RegExp(`(?<![A-Za-z0-9])${label}(?![A-Za-z0-9])\\s*(?<d>[:=]|[-\u2013]|\\b(?:is|of)\\b)?\\s*(?<v>${valueShape(f, words)})`, 'gi');
}

/** A stand-in for the model of the gateway: it reads the value that stands right after the name of the field ("Invoice No: INV-1"). It finds nothing when the label is absent, and its confidence is lower than a model's by design. */
export class StandInExtractionModel implements ExtractionModelPort {
  readonly id = 'stand-in-extraction-1';
  async extract(input: ExtractionInput): Promise<ExtractionReading> {
    const values: FoundValue[] = [];
    for (const f of input.fields) {
      const re = pattern(f);
      if (!re) continue;
      let best: FoundValue | null = null;
      for (const p of input.passages) {
        for (const m of p.text.matchAll(new RegExp(re.source, re.flags))) {
          const raw = (m.groups?.v ?? '').trim().replace(/[.,]$/, '');
          if (!raw) continue;
          const d = m.groups?.d;
          const confidence = d === ':' || d === '=' ? 0.85 : d ? 0.7 : 0.55;
          const start = (m.index ?? 0) + m[0].lastIndexOf(m.groups?.v ?? raw);
          if (!best || confidence > best.confidence) best = { field: f.name, raw, passageId: p.id, start, end: start + raw.length, confidence };
        }
      }
      if (best) values.push(best);
    }
    return { values };
  }
}
