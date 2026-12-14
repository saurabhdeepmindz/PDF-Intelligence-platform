/**
 * @file    evaluation-rules.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the golden set rules. In plain words: these tests prove what a golden set and a run request may hold, and that scoring and the worse-than-before flag are worked out in whole numbers.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-011-S01
 * @story    US-AIG01-011
 * @ac       AC-AIG-17, AC-AIG-18, AC-AIG-19, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @subtask  ST-AIG01-011-BE-04
 */


import { RequestValidator } from '@pdf/security';
import { checkGoldenSet, checkRunTarget, scoreItem, scoreRun } from './evaluation-rules';

const v = new RequestValidator();
const P = '00000000-0000-4000-a000-000000000001';
const PR = '00000000-0000-4000-9000-000000000001';
const item = (name = 'doc-1', over: Record<string, unknown> = {}) => ({ name, text: 'Invoice 42 total 100 rupees.', expected: { number: '42', total: 100 }, ...over });
const fields = (f: () => unknown): string[] => { try { f(); return []; } catch (e) { return ((e as { fields: { field: string }[] }).fields).map((x) => x.field).sort(); } };

describe('golden set rules', () => {
  it('accepts a set with test documents and keeps the expected answers', () => {
    const s = checkGoldenSet(v, { name: 'Invoices v1', document_type: 'invoice', items: [item(), item('doc-2')] });
    expect([s.name, s.documentType, s.items.map((i) => i.name)]).toEqual(['Invoices v1', 'invoice', ['doc-1', 'doc-2']]);
    expect(s.items[0].expected).toEqual({ number: '42', total: 100 });
  });
  it('refuses wrong set fields, an unknown field, a body that is not an object and a wrong item list', () => {
    expect(fields(() => checkGoldenSet(v, { name: '!', document_type: 'Bad Type', items: [item()], extra: 1 }))).toEqual(['document_type', 'extra', 'name']);
    expect(fields(() => checkGoldenSet(v, 'x'))).toEqual(['(body)']);
    for (const bad of [undefined, [], 'x', Array.from({ length: 101 }, (_, i) => item(`d${i}`))]) expect(fields(() => checkGoldenSet(v, { name: 'Set', document_type: 'invoice', items: bad }))).toEqual(['items']);
  });
  it('names the item field that is wrong: name, text, expected answer, repeated name', () => {
    const deep = { a: { b: { c: { d: { e: { f: { g: 1 } } } } } } };
    const got = fields(() => checkGoldenSet(v, { name: 'Set', document_type: 'invoice', items: [item('a', { text: 'short' }), item('A'), item('b', { expected: {} }), item('c', { expected: [] }), 'x', item('d', { id: 'live-doc' }), item('e', { expected: deep }), item('f', { expected: { big: 'x'.repeat(20001) } })] }));
    expect(got).toEqual(['items[0].text', 'items[1].name', 'items[2].expected', 'items[3].expected', 'items[4]', 'items[5].id', 'items[6].expected', 'items[7].expected'].sort());
  });
  it('needs a prompt version or a model with its provider in a run request', () => {
    expect(checkRunTarget(v, { prompt_id: P })).toEqual({ promptId: P, providerId: undefined, model: undefined });
    expect(checkRunTarget(v, { provider_id: PR, model: 'gpt-4o' })).toMatchObject({ providerId: PR, model: 'gpt-4o' });
    expect(checkRunTarget(v, { prompt_id: P, provider_id: PR, model: 'gpt-4o' }).promptId).toBe(P);
    expect(fields(() => checkRunTarget(v, {}))).toEqual(['(body)']);
    expect(fields(() => checkRunTarget(v, undefined))).toEqual(['(body)']);
    expect(fields(() => checkRunTarget(v, { model: 'gpt-4o' }))).toEqual(['provider_id']);
    expect(fields(() => checkRunTarget(v, { provider_id: PR }))).toEqual(['model']);
    expect(fields(() => checkRunTarget(v, { prompt_id: 'x', other: 1 }))).toEqual(['other', 'prompt_id']);
  });
});

describe('scoring', () => {
  it('scores the share of expected values found, ignoring case and extra spaces, in whole thousandths', () => {
    expect(scoreItem({ a: 'Yes', b: 2, c: true }, { a: '  yes ', b: 2, c: true })).toBe(1000);
    expect(scoreItem({ a: 'x', b: 2, c: 3 }, { a: 'x', b: 9 })).toBe(333);
    expect(scoreItem({ a: 'x', b: 'y' }, { a: 'x' })).toBe(500);
    expect(scoreItem({ a: 'x' }, 'not an object')).toBe(0);
    expect(scoreItem({}, {})).toBe(0);
  });
  it('reads nested objects and lists by path', () => {
    const expected = { party: { name: 'Acme', tags: ['a', 'b'] }, lines: [{ n: 1 }, { n: 2 }] };
    expect(scoreItem(expected, { party: { name: 'ACME', tags: ['a', 'b'] }, lines: [{ n: 1 }, { n: 2 }] })).toBe(1000);
    expect(scoreItem(expected, { party: { name: 'Acme', tags: ['a'] }, lines: [{ n: 1 }] })).toBe(600);
    expect(scoreItem(expected, { party: null, lines: 5 })).toBe(0);
  });
  it('flags a document that scores lower than in the earlier run, and marks new, same and better ones', () => {
    const items = ['a', 'b', 'c', 'd'].map((n) => ({ name: n, text: 'Invoice 42 total 100 rupees.', expected: { number: '42', total: 100 } }));
    const good = { number: '42', total: 100 };
    const earlier = [{ name: 'a', scorePermille: 1000 }, { name: 'b', scorePermille: 500 }, { name: 'c', scorePermille: 0 }];
    const r = scoreRun(items, { a: { number: '42' }, b: good, c: good }, earlier);
    expect(r.results.map((x) => [x.name, x.scorePermille, x.change, x.answered])).toEqual([['a', 500, 'worse', true], ['b', 1000, 'better', true], ['c', 1000, 'better', true], ['d', 0, 'new', false]]);
    expect([r.accuracyPermille, r.worseCount]).toEqual([625, 1]);
    expect(scoreRun(items, { a: good, b: good, c: good, d: good }, [{ name: 'a', scorePermille: 1000 }]).results[0].change).toBe('same');
  });
  it('scores an empty or malformed answer set as zero', () => {
    const items = [{ name: 'a', text: 'long enough text', expected: { x: 1 } }];
    expect(scoreRun(items, undefined).accuracyPermille).toBe(0);
    expect(scoreRun(items, [1]).results[0].answered).toBe(false);
    expect(scoreRun([], {}).accuracyPermille).toBe(0);
  });
});
