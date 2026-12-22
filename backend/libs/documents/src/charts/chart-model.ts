/**
 * @file    chart-model.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Chart model port. In plain words: the questions the platform asks a model about a chart (what kind it is, what it says, what values it shows), so that any model of the gateway can answer them and be replaced; and a stand-in that answers from the words and numbers printed on the chart until a real model is connected.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/charts/chart-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-005
 * @ac       AC-RCH-18, AC-RCH-19, AC-RCH-20, AC-RCH-21
 * @contract API-CNT-04
 * @subtask  ST-RCH01-005-BE-01
 */


import type { BoundingBox } from '../extraction/content-model';

export const CHART_TYPES = ['bar', 'line', 'pie', 'diagram', 'unknown'] as const;
export type ChartType = (typeof CHART_TYPES)[number];
/** What the model is shown: the caption, the place, and the words and numbers printed on the chart. No picture bytes leave the platform in this version. */
export interface ChartInput { id: string; page: number; bbox: BoundingBox; caption: string | null; texts: readonly string[]; imageId: string | null }
export interface ChartPoint { label: string; value: number }
export interface ChartReading { type: ChartType; description: string; data: ChartPoint[]; confidence: number }
/** The model behind the gateway. Anything that answers this question can stand in, including a model installed offline. */
export interface ChartModelPort { readonly id: string; read(input: ChartInput): Promise<ChartReading> }

const KINDS: Array<[ChartType, RegExp]> = [['pie', /\b(pie|donut|doughnut|share|split|breakdown)\b/i], ['line', /\b(line|trend|over time|growth)\b/i], ['bar', /\b(bar|column|histogram|by|comparison)\b/i], ['diagram', /\b(diagram|flow|process|architecture|workflow|organi[sz]ation)\b/i]];
const LABELLED = /^(.{1,40}?)[\s:=]+(-?\d[\d,]*(?:\.\d+)?)\s*(%?)$/;
const NUMBER = /^-?\d[\d,]*(?:\.\d+)?\s*%?$/;
const num = (s: string): number => Number(s.replace(/[,%\s]/g, ''));

/** The values printed on the chart as "label value" or as a label followed by its number. */
function printed(texts: readonly string[]): ChartPoint[] {
  const out: ChartPoint[] = [];
  const taken = new Set<number>();
  const plain = (i: number): boolean => { const s = texts[i]?.trim(); return !!s && !NUMBER.test(s) && s.length <= 40 && !LABELLED.test(s) && !taken.has(i); };
  texts.forEach((t, i) => {
    const s = t.trim();
    const m = LABELLED.exec(s);
    if (m && !NUMBER.test(s)) { out.push({ label: m[1].trim(), value: num(m[2]) }); taken.add(i); return; }
    if (!NUMBER.test(s) || taken.has(i)) return;
    const at = plain(i - 1) ? i - 1 : plain(i + 1) ? i + 1 : -1;     // the label stands just before its number, or just after it
    if (at >= 0) { taken.add(at); out.push({ label: (texts[at] as string).trim(), value: num(s) }); }
  });
  return out;
}

/** A stand-in for the model of the gateway, until a real one is connected: the kind from the words of the caption, the values from the numbers printed next to their labels. Its confidence is low by design. */
export class StandInChartModel implements ChartModelPort {
  readonly id = 'stand-in-chart-1';
  async read(input: ChartInput): Promise<ChartReading> {
    const words = input.caption ?? '';
    const type = KINDS.find(([, re]) => re.test(words))?.[0] ?? 'unknown';
    const data = type === 'diagram' ? [] : printed(input.texts);
    const title = words ? ` titled "${words}"` : '';
    const text = type === 'diagram' ? `A diagram${title} with the labels: ${input.texts.slice(0, 12).join(', ') || 'none could be read'}.`
      : `${type === 'unknown' ? 'A chart' : `A ${type} chart`}${title} with ${data.length} labelled value${data.length === 1 ? '' : 's'}${data.length ? `: ${data.map((p) => `${p.label} ${p.value}`).join(', ')}` : ''}.`;
    return { type, description: text, data, confidence: type === 'diagram' ? (input.texts.length ? 0.4 : 0.1) : data.length >= 3 ? 0.45 : data.length === 2 ? 0.35 : data.length === 1 ? 0.2 : 0.1 };
  }
}
