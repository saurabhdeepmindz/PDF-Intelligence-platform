/**
 * @file    chart-understanding.service.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the charts and diagrams service. In plain words: charts are found in a real PDF, every value is an estimate with a confidence, a doubtful chart is flagged, a failing model is reported and does not stop the answer, and another model can take its place.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-RCH01-005
 * @ac       AC-RCH-18, AC-RCH-19, AC-RCH-20, AC-RCH-21, AC-RCH-22
 * @subtask  ST-RCH01-005-BE-05
 */


import type { ChartModelPort } from '../charts/chart-model';
import { StandInChartModel } from '../charts/chart-model';
import { buildImagePdf } from '../testing/image-pdf-builder';
import { ADMIN, TA, buildFrom, code } from '../testing/structure-fixture';
import { BarcodeReadingService } from './barcode-reading.service';
import { ChartUnderstandingService } from './chart-understanding.service';
import { ImageExtractionService } from './image-extraction.service';

const t = (x: number, y: number, text: string) => ({ x, y, text, size: 8 });
const CHART = [t(100, 500, 'Q1'), t(100, 515, '120'), t(160, 500, 'Q2'), t(160, 515, '150'), t(220, 500, 'Q3'), t(220, 515, '90'), { x: 72, y: 470, text: 'Figure 1. Sales by quarter' }];
async function setup(model: ChartModelPort = new StandInChartModel(), pages = [{ texts: [{ x: 72, y: 740, text: 'A report with a chart' }, ...CHART] }, { texts: [{ x: 72, y: 700, text: 'Nothing on this page' }] }]) {
  const s = await buildFrom(buildImagePdf(pages));
  return { s, svc: new ImageExtractionService(s.layout, s.docs, s.storage, new ChartUnderstandingService(model), new BarcodeReadingService()) };
}
const ask = (x: Awaited<ReturnType<typeof setup>>, q: Record<string, string>) => x.svc.getContentImages(TA, { document_id: x.s.id }, { charts: 'true', ...q });

describe('ChartUnderstandingService (US-RCH01-005)', () => {
  it('describes a chart in text and reads its values as estimates with a confidence, pointing back to page and place (AC-RCH-18, AC-RCH-19, AC-RCH-20, AC-RCH-22)', async () => {
    const x = await setup();
    const r = await ask(x, {});
    expect(r.charts).toHaveLength(1);
    expect(r.charts[0]).toMatchObject({ id: 'c1', page: 1, chartType: 'bar', estimate: true, confidence: 0.45, needsReview: true, model: 'stand-in-chart-1', caption: 'Figure 1. Sales by quarter' });
    expect(r.charts[0].description).toContain('Q1 120');
    expect(r.charts[0].data.map((d) => [d.label, d.value, d.estimate])).toEqual([['Q1', 120, true], ['Q2', 150, true], ['Q3', 90, true]]);
    expect(r.charts[0].bbox.width).toBeGreaterThan(0);
  });
  it('flags below the level asked for, and gives no charts unless asked (AC-RCH-20)', async () => {
    const x = await setup();
    expect((await ask(x, { flag_below: '40' })).charts[0]).toMatchObject({ needsReview: false, reason: null });
    expect((await ask(x, { flag_below: '50' })).charts[0].reason).toBe('the values are estimates read with low confidence');
    const off = await x.svc.getContentImages(TA, { document_id: x.s.id }, {});
    expect(off).toMatchObject({ charts: [], chartNote: null });
  });
  it('says so when there is no chart, or none on the pages asked for (AC-RCH-18)', async () => {
    const plain = await setup(undefined, [{ texts: [{ x: 72, y: 700, text: 'Only text' }] }]);
    expect((await ask(plain, {})).chartNote).toBe('no chart or diagram was found in the document');
    const x = await setup();
    expect((await ask(x, { pages: '2' }))).toMatchObject({ charts: [], chartNote: 'no chart or diagram was found on these pages' });
  });
  it('lets another model take the place of the stand-in, and reports a model that fails without losing the answer (AC-RCH-21)', async () => {
    const other: ChartModelPort = { id: 'other-model-9', read: async () => ({ type: 'line', description: 'A line.', data: [{ label: 'x', value: 1 }], confidence: 1.7 }) };
    expect((await ask(await setup(other), {})).charts[0]).toMatchObject({ model: 'other-model-9', chartType: 'line', confidence: 1, needsReview: false });
    const broken: ChartModelPort = { id: 'broken', read: async () => { throw new Error('the model is down'); } };
    const r = await ask(await setup(broken), {});
    expect(r.images).toHaveLength(0);
    expect(r.charts[0]).toMatchObject({ chartType: null, description: null, data: [], confidence: 0, needsReview: true, reason: 'the model could not read the chart: the model is down' });
  });
  it('refuses wrong input and other callers like the pictures route does', async () => {
    const x = await setup();
    for (const q of [{ charts: 'yes' }, { flag_below: '101' }] as Array<Record<string, string>>) expect(await code(ask(x, q))).toBe('VALIDATION_FAILED');
    expect(await code(x.svc.getContentImages(ADMIN, { document_id: x.s.id }, { charts: 'true' }))).not.toBe('OK');
  });
});
