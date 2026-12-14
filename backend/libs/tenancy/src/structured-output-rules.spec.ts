/**
 * @file    structured-output-rules.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the structure rules. In plain words: these tests prove an answer is read as one JSON object, checked field by field, and that problems name paths and never values.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-008-S01
 * @story    US-AIG01-008
 * @ac       AC-AIG-09, AC-AIG-10, AC-AIG-11
 * @contract none
 * @subtask  ST-AIG01-008-BE-02
 */


import { MAX_ANSWER_LENGTH, MAX_PROBLEMS, TASK_STRUCTURES, checkStructure, isTask, parseAnswer } from './structured-output-rules';
import type { StructureSpec } from './structured-output-rules';

const paths = (s: StructureSpec, v: unknown) => checkStructure(s, v).map((p) => p.path);

describe('structured output rules', () => {
  it('reads one JSON object, with or without one fenced block, and nothing else', () => {
    expect(parseAnswer('{"a":1}')).toEqual({ ok: true, value: { a: 1 } });
    expect(parseAnswer('```json\n{"a":1}\n```')).toEqual({ ok: true, value: { a: 1 } });
    for (const bad of ['Sure! {"a":1}', '[1]', '{"a":', '', 5, undefined, 'x'.repeat(MAX_ANSWER_LENGTH + 1)]) expect(parseAnswer(bad).ok).toBe(false);
  });
  it('knows the five tasks and gives each a structure', () => {
    expect(isTask('extract') && !isTask('dance')).toBe(true);
    for (const t of ['structure', 'summarise', 'extract', 'classify', 'answer'] as const) expect(TASK_STRUCTURES[t].type).toBe('object');
  });
  it('accepts a good answer of each task', () => {
    const ok: Record<string, unknown> = {
      structure: { sections: [{ title: 'A', level: 1, text: 'x' }] },
      summarise: { summary: 'Short.', key_points: ['one'] },
      extract: { fields: [{ name: 'total', value: null, confidence: 0.9 }, { name: 'no', value: '12' }] },
      classify: { label: 'invoice', confidence: 0.8 },
      answer: { answer: 'Yes.', sources: [{ page: 2 }] },
    };
    for (const [t, v] of Object.entries(ok)) expect(checkStructure(TASK_STRUCTURES[t as 'extract'], v)).toEqual([]);
  });
  it('names the path and the rule for each wrong field, never the value', () => {
    const got = checkStructure(TASK_STRUCTURES.extract, { fields: [{ name: '', value: 5, extra: 'secret-marker' }, 'x'], more: 1 });
    expect(got.map((p) => p.path).sort()).toEqual(['fields[0].extra', 'fields[0].name', 'fields[0].value', 'fields[1]', 'more']);
    expect(JSON.stringify(got)).not.toContain('secret-marker');
  });
  it('checks numbers, whole numbers, ranges, lists, enums, booleans, null and missing fields', () => {
    const spec: StructureSpec = { type: 'object', fields: { n: { type: 'number', min: 0, max: 1 }, i: { type: 'integer' }, b: { type: 'boolean' }, e: { type: 'enum', values: ['a'] }, l: { type: 'array', minItems: 1, maxItems: 2, items: { type: 'string' } }, o: { type: 'object', fields: {}, optional: true } } };
    expect(paths(spec, { n: 2, i: 1.5, b: 'yes', e: 'z', l: [], o: [] }).sort()).toEqual(['b', 'e', 'i', 'l', 'n', 'o']);
    expect(paths(spec, { n: Infinity, i: null, b: true, e: 'a', l: ['a', 'b', 'c'] }).sort()).toEqual(['i', 'l', 'n']);
    expect(paths(spec, { n: 'x', b: true, e: 'a', l: [1] }).sort()).toEqual(['i', 'l[0]', 'n']);
    expect(paths(spec, [])).toEqual(['']);
    expect(paths(spec, { n: 0.5, i: 1, b: false, e: 'a', l: ['a'], o: {} })).toEqual([]);
  });
  it('refuses too deep nesting and stops after a limit of problems', () => {
    const deep: StructureSpec = { type: 'object', fields: { l: { type: 'array', items: { type: 'array', items: { type: 'array', items: { type: 'array', items: { type: 'array', items: { type: 'array', items: { type: 'array', items: { type: 'array', items: { type: 'string' } } } } } } } } } } };
    expect(paths(deep, { l: [[[[[[[['x']]]]]]]] }).length).toBeGreaterThan(0);
    const wide: StructureSpec = { type: 'object', fields: { l: { type: 'array', items: { type: 'string' } } } };
    expect(checkStructure(wide, { l: Array.from({ length: 100 }, () => 1) })).toHaveLength(MAX_PROBLEMS);
  });
});
