/**
 * @file    page-operations-rules.spec.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Tests of the page operation rules. In plain words: how the steps are checked and how the page count is followed from step to step.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-002
 * @ac       AC-OPS-05, AC-OPS-06, AC-OPS-07, AC-OPS-08, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-20
 * @subtask  ST-OPS01-002-BE-01
 */


import { checkPageSteps, followSteps, insertSources, stepsAsKept } from './page-operations-rules';

const D2 = '00000000-0000-4000-8000-0000000001d2';
const fieldsOf = (run: () => unknown): string[] => { try { run(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };
const none = new Map<string, number | undefined>();

describe('checkPageSteps', () => {
  it('takes every kind of step', () => {
    const steps = checkPageSteps({ steps: [
      { action: 'rotate', pages: ['1-2'], degrees: 90 }, { action: 'rotate', degrees: 180 }, { action: 'delete', pages: ['3'] }, { action: 'extract', pages: ['1-'] },
      { action: 'reorder', order: [2, 1] }, { action: 'crop', left: 10, top: 0, right: 0, bottom: 0 }, { action: 'insert', document_id: D2.toUpperCase(), pages: ['1'], after_page: 0 }] });
    expect(steps.map((s) => s.action)).toEqual(['rotate', 'rotate', 'delete', 'extract', 'reorder', 'crop', 'insert']);
    expect(insertSources(steps)).toEqual([D2]);
    expect(stepsAsKept(steps)[6]).toEqual({ action: 'insert', document_id: D2, pages: ['1'], after_page: 0 });
  });
  it('names every wrong step and field', () => {
    expect(fieldsOf(() => checkPageSteps({}))).toEqual(['steps']);
    expect(fieldsOf(() => checkPageSteps({ steps: [] }))).toEqual(['steps']);
    expect(fieldsOf(() => checkPageSteps({ steps: Array(21).fill({ action: 'delete', pages: ['1'] }) }))).toEqual(['steps']);
    expect(fieldsOf(() => checkPageSteps({ steps: ['x', { action: 'fly' }, { action: 'rotate', degrees: 45 }, { action: 'delete' }, { action: 'delete', pages: ['a'], extra: 1 }] })))
      .toEqual(['steps[0]', 'steps[1].action', 'steps[2].degrees', 'steps[3].pages', 'steps[4].extra', 'steps[4].pages[0]']);
    expect(fieldsOf(() => checkPageSteps({ steps: [{ action: 'crop', left: -1, top: 0, right: 0, bottom: 'x' }] }))).toEqual(['steps[0].left', 'steps[0].bottom']);
    expect(fieldsOf(() => checkPageSteps({ steps: [{ action: 'crop', left: 0, top: 0, right: 0, bottom: 0 }] }))).toEqual(['steps[0]']);
    expect(fieldsOf(() => checkPageSteps({ steps: [{ action: 'insert', document_id: 'x', after_page: -1 }], more: 1 }))).toEqual(['more', 'steps[0].document_id', 'steps[0].after_page']);
    expect(fieldsOf(() => checkPageSteps({ steps: [{ action: 'reorder', order: [1, 'a'] }] }))).toEqual(['steps[0].order']);
  });
});

describe('followSteps', () => {
  const run = (steps: unknown[], n: number | undefined, counts = none) => followSteps(checkPageSteps({ steps }), n, counts);
  it('follows the page count step by step', () => {
    expect(run([{ action: 'rotate', degrees: 90 }], 10)).toBe(10);
    expect(run([{ action: 'delete', pages: ['1-2', '2-3'] }, { action: 'extract', pages: ['1-4'] }], 10)).toBe(4);
    expect(run([{ action: 'reorder', order: [3, 1, 2] }, { action: 'insert', document_id: D2, pages: ['1-2'], after_page: 3 }], 3, new Map([[D2, 5]]))).toBe(5);
    expect(run([{ action: 'insert', document_id: D2, after_page: 0 }], 2, new Map([[D2, 5]]))).toBe(7);
  });
  it('checks each step against the count it meets', () => {
    expect(fieldsOf(() => run([{ action: 'delete', pages: ['1-5'] }, { action: 'rotate', pages: ['6'], degrees: 90 }], 10))).toEqual(['steps[1].pages[0]']);
    expect(fieldsOf(() => run([{ action: 'delete', pages: ['1-'] }], 4))).toEqual(['steps[0].pages']);
    expect(fieldsOf(() => run([{ action: 'reorder', order: [1, 1, 2] }], 3))).toEqual(['steps[0].order']);
    expect(fieldsOf(() => run([{ action: 'reorder', order: [1, 2] }], 3))).toEqual(['steps[0].order']);
    expect(fieldsOf(() => run([{ action: 'insert', document_id: D2, after_page: 9 }], 3, new Map([[D2, 2]])))).toEqual(['steps[0].after_page']);
    expect(fieldsOf(() => run([{ action: 'insert', document_id: D2, after_page: 0 }], 3))).toEqual(['steps[0].document_id']);
    expect(fieldsOf(() => run([{ action: 'insert', document_id: D2, pages: ['1-9000'], after_page: 0 }, { action: 'insert', document_id: D2, pages: ['1-9000'], after_page: 0 }], 3, new Map([[D2, 9000]])))).toEqual(['steps[1]']);
    expect(fieldsOf(() => run([{ action: 'rotate', degrees: 90 }], undefined))).toEqual(['steps']);
  });
});
