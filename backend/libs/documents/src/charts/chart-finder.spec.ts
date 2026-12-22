/**
 * @file    chart-finder.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the chart finder and the stand-in chart model. In plain words: captions find drawn charts and captioned pictures, the words of a chart are collected, the stand-in reads kind and values with a low confidence.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-RCH01-005
 * @ac       AC-RCH-18, AC-RCH-19, AC-RCH-20, AC-RCH-21
 * @subtask  ST-RCH01-005-BE-05
 */


import { laidAt } from '../testing/laid-at';
import type { At } from '../testing/laid-at';
import { findCharts } from './chart-finder';
import { StandInChartModel } from './chart-model';

const page = (items: At[]) => [laidAt(1, items)];
const small = (text: string, x: number, y: number): At => [text, x, y, 40];
const CAP = (text: string, y: number): At => [text, 72, y, 300, false, 'caption'];

describe('findCharts (US-RCH01-005)', () => {
  it('finds a drawn chart from the small print over its caption (AC-RCH-18)', () => {
    const r = findCharts(page([['A paragraph of the report.', 72, 60, 300], small('Q1', 100, 300), small('120', 100, 285), small('Q2', 160, 300), small('150', 160, 285), small('Q3', 220, 300), small('90', 220, 285), CAP('Figure 1: Sales by quarter', 330)]), []);
    expect(r.charts).toHaveLength(1);
    expect(r.charts[0]).toMatchObject({ id: 'c1', page: 1, caption: 'Figure 1: Sales by quarter', imageId: null });
    expect([...r.charts[0].texts].sort()).toEqual(['120', '150', '90', 'Q1', 'Q2', 'Q3']);
    expect(r.charts[0].bbox.y).toBeLessThan(290);
  });
  it('takes a captioned picture as the chart region and ignores a caption with nothing near it (AC-RCH-18)', () => {
    const items = [CAP('Chart 2: Revenue share', 400), CAP('Table 3: not a chart', 600)];
    const r = findCharts(page(items), [{ id: 'i1', page: 1, bbox: { x: 72, y: 200, width: 300, height: 190 }, caption: { text: 'Chart 2: Revenue share', blockId: 'p1-b1' } }]);
    expect(r.charts.map((c) => [c.caption, c.imageId, c.bbox.y])).toEqual([['Chart 2: Revenue share', 'i1', 200]]);
    expect(findCharts(page([CAP('Figure 9: A lone caption', 300)]), []).charts[0]).toMatchObject({ texts: [], bbox: { y: 300 } });
  });
  it('stops at twenty charts and says so', () => {
    const r = findCharts(page(Array.from({ length: 25 }, (_, i) => CAP(`Figure ${i + 1}: x`, 20 + i * 20))), []);
    expect(r.charts).toHaveLength(20);
    expect(r.truncated).toBe(true);
  });
});

describe('StandInChartModel (US-RCH01-005)', () => {
  const read = (caption: string | null, texts: string[]) => new StandInChartModel().read({ id: 'c1', page: 1, bbox: { x: 0, y: 0, width: 1, height: 1 }, caption, texts, imageId: null });
  it('reads the kind from the caption and the values printed beside their labels, with a low confidence (AC-RCH-19, AC-RCH-20)', async () => {
    const r = await read('Figure 1: Sales by quarter', ['Q1', '120', 'Q2', '150', 'Q3', '90']);
    expect(r).toMatchObject({ type: 'bar', data: [{ label: 'Q1', value: 120 }, { label: 'Q2', value: 150 }, { label: 'Q3', value: 90 }], confidence: 0.45 });
    expect(r.description).toBe('A bar chart titled "Figure 1: Sales by quarter" with 3 labelled values: Q1 120, Q2 150, Q3 90.');
    expect(await read('Pie of market share', ['North 40%', 'South 60%'])).toMatchObject({ type: 'pie', data: [{ label: 'North', value: 40 }, { label: 'South', value: 60 }], confidence: 0.35 });
  });
  it('lists the labels of a diagram, and gives no values and the lowest confidence when nothing is printed', async () => {
    expect(await read('Diagram of the process', ['Start', 'Check', 'End'])).toMatchObject({ type: 'diagram', data: [], confidence: 0.4, description: 'A diagram titled "Diagram of the process" with the labels: Start, Check, End.' });
    expect(await read(null, [])).toMatchObject({ type: 'unknown', data: [], confidence: 0.1, description: 'A chart with 0 labelled values.' });
  });
  it('does not take axis numbers for values', async () => {
    expect((await read('Chart', ['0', '50', '100'])).data).toEqual([]);
  });
});
