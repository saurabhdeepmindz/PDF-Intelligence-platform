/**
 * @file    key-points-model.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The model of the key points task. In plain words: the question put to the model (the passages of the document and the kinds of item wanted) and a stand-in that reads obligations, deadlines, risks and action items from the words of each sentence; the real model of the gateway replaces it without a change elsewhere.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/key-points-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-007
 * @ac       AC-INS-28, AC-INS-30
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-007-BE-03
 */


import { checkValue } from './extraction-schema';
import type { ItemKind } from './key-points-options';

/** A piece of the document the model reads: one block with its page; `first` is true for the first text of a section. */
export interface KeyPassage { id: string; page: number; text: string; first: boolean }
export interface KeyPointsInput { passages: readonly KeyPassage[]; items: readonly ItemKind[] }
/** One item found: its kind, the sentence it is read from (where it stands in the block), a confidence from 0 to 1 and, for a deadline, the date as an ISO date, the text it was read from and the period in days. */
export interface FoundItem { kind: ItemKind; text: string; passageId: string; start: number; end: number; confidence: number; date: string | null; dateText: string | null; periodDays: number | null }
export interface KeyPointsReading { items: FoundItem[] }
/** The model behind the gateway. Anything that answers this question can stand in, including a model installed offline. */
export interface KeyPointsModelPort { readonly id: string; read(input: KeyPointsInput): Promise<KeyPointsReading> }

const OBLIGATION = /\b(shall|must|is required to|are required to|agrees? to|undertakes? to|is obliged to|are obliged to|responsible for)\b/i;
const RISK = /\b(liable|liability|penalt\w+|breach\w*|default\w*|terminat\w+|indemnif\w+|damages|risks?|fail(?:s|ure)? to|forfeit\w*|late payment)\b/i;
const ACTION = /\b(please|kindly|to be (?:submitted|provided|completed|sent|signed)|action required|must be (?:submitted|provided|completed|sent|signed)|should (?:submit|provide|send|complete|sign)|(?:is|are) to (?:submit|provide|send|complete|sign))\b/i;
const CUE = /\b(by|before|no later than|due|until|on or before|deadline|expires?|expiry)\b/i;
const DATE = /\d{4}-\d{2}-\d{2}|\d{1,2}[/.-]\d{1,2}[/.-]\d{4}|\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]{3,9}\.?,?\s+\d{4}|[A-Za-z]{3,9}\.?\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4}/;
const PERIOD = /\bwithin\s+(\d{1,4}|(?:one|two|three|four|five|six|seven|ten|fifteen|twenty|thirty|forty|forty five|sixty|ninety))\s+(day|week)s?\b/i;
const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, ten: 10, fifteen: 15, twenty: 20, thirty: 30, forty: 40, 'forty five': 45, sixty: 60, ninety: 90 };
const DATE_SPEC = { name: 'd', type: 'date' as const, description: '', enum: null, minLength: null, maxLength: null, minimum: null, maximum: null };

const sentences = (t: string): Array<{ text: string; start: number }> => {
  const out: Array<{ text: string; start: number }> = [];
  for (const m of t.matchAll(/(?:[^.!?\n]|[.!?](?!\s|$))+(?:[.!?]+(?=\s|$)|$)/g)) { const text = m[0].trim(); if (text.length >= 12) out.push({ text, start: (m.index ?? 0) + m[0].indexOf(text) }); }
  return out;
};

/** A stand-in for the model of the gateway: it reads each sentence for the words of an obligation, a risk, an action or a deadline (a date after a word such as by or before, or a period such as within 30 days). Its confidence is lower than a model's by design. */
export class StandInKeyPointsModel implements KeyPointsModelPort {
  readonly id = 'stand-in-key-points-1';
  async read(input: KeyPointsInput): Promise<KeyPointsReading> {
    const want = new Set<ItemKind>(input.items), items: FoundItem[] = [];
    for (const p of input.passages) {
      sentences(p.text).forEach((s, i) => {
        const put = (kind: ItemKind, confidence: number, extra: Partial<FoundItem> = {}): void => { if (want.has(kind)) items.push({ kind, text: s.text, passageId: p.id, start: s.start, end: s.start + s.text.length, confidence, date: null, dateText: null, periodDays: null, ...extra }); };
        if (OBLIGATION.test(s.text)) put('obligation', /\b(shall|must)\b/i.test(s.text) ? 0.75 : 0.65);
        const raw = DATE.exec(s.text)?.[0], when = raw && CUE.test(s.text) ? checkValue(DATE_SPEC, raw) : null, per = PERIOD.exec(s.text);
        if (when && 'value' in when) put('deadline', 0.75, { date: when.value as string, dateText: raw as string });
        else if (per) put('deadline', 0.65, { dateText: per[0], periodDays: (Number(per[1]) || WORDS[per[1].toLowerCase()]) * (per[2].toLowerCase() === 'week' ? 7 : 1) });
        if (RISK.test(s.text)) put('risk', 0.65);
        if (ACTION.test(s.text)) put('action_item', 0.65);
        if (p.first && i === 0) put('key_point', 0.5);
      });
    }
    return { items };
  }
}
