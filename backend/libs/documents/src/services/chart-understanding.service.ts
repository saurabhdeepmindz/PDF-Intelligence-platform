/**
 * @file    chart-understanding.service.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Charts and diagrams. In plain words: finds the charts of a document, asks the model of the gateway to describe each in text and to read the values it shows, and gives every answer as an estimate with a confidence and a pointer back to the page and place of the chart; a model that fails or is replaced changes the answer, not the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/services/chart-understanding.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-005
 * @ac       AC-RCH-18, AC-RCH-19, AC-RCH-20, AC-RCH-21, AC-RCH-22
 * @contract API-CNT-04
 * @subtask  ST-RCH01-005-BE-03
 */


import type { BoundingBox } from '../extraction/content-model';
import type { LaidPage } from '../extraction/layout-analysis.policy';
import { findCharts } from '../charts/chart-finder';
import type { FigureRef } from '../charts/chart-finder';
import type { ChartModelPort, ChartPoint, ChartType } from '../charts/chart-model';

export const DEFAULT_CHART_FLAG = 0.6;
export interface ChartValue extends ChartPoint { estimate: true }
export interface ChartEntry {
  id: string; page: number; bbox: BoundingBox; caption: string | null; imageId: string | null; chartType: ChartType | null;
  /** the text description, which points back to the page and place of the chart (page, bbox) */
  description: string | null; data: ChartValue[]; estimate: true; confidence: number; needsReview: boolean; reason: string | null; model: string;
}
export interface ChartResult { charts: ChartEntry[]; truncated: boolean; note: string | null }

/**
 * ChartUnderstandingService
 * Holds the business rules of the story.
 * In plain words: describes the charts and diagrams of a document through the model of the gateway.
 *
 * @rtm      epic EPIC-RCH-01; stories US-RCH01-005; contracts API-CNT-04
 * @story    US-RCH01-005
 * @contract API-CNT-04
 * @ac       AC-RCH-18, AC-RCH-19, AC-RCH-20, AC-RCH-21, AC-RCH-22
 */
export class ChartUnderstandingService {
  constructor(private readonly model: ChartModelPort) {}

  /** @ac AC-RCH-18, AC-RCH-19, AC-RCH-20, AC-RCH-21, AC-RCH-22 */
  async read(pages: readonly LaidPage[], figures: readonly FigureRef[], range: readonly [number, number] | null, flagBelow: number = DEFAULT_CHART_FLAG): Promise<ChartResult> {
    const found = findCharts(pages, figures);
    const mine = found.charts.filter((c) => !range || (c.page >= range[0] && c.page <= range[1]));
    const charts: ChartEntry[] = [];
    for (const c of mine) {
      const base = { id: c.id, page: c.page, bbox: c.bbox, caption: c.caption, imageId: c.imageId, estimate: true as const, model: this.model.id };
      try {
        const r = await this.model.read(c);
        const confidence = Math.max(0, Math.min(1, Math.round(r.confidence * 100) / 100));
        charts.push({ ...base, chartType: r.type, description: r.description, data: r.data.map((d) => ({ label: d.label, value: d.value, estimate: true as const })), confidence, needsReview: confidence < flagBelow, reason: confidence < flagBelow ? 'the values are estimates read with low confidence' : null });
      } catch (e) {
        charts.push({ ...base, chartType: null, description: null, data: [], confidence: 0, needsReview: true, reason: `the model could not read the chart: ${(e as Error).message || 'it failed'}` });
      }
    }
    return { charts, truncated: found.truncated, note: found.charts.length === 0 ? 'no chart or diagram was found in the document' : charts.length === 0 ? 'no chart or diagram was found on these pages' : null };
  }
}
