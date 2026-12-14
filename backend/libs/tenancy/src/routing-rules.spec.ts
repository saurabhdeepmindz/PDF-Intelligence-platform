/**
 * @file    routing-rules.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the routing rules. In plain words: a rule is one simple condition and one action, wrong rules are refused naming the field, the first rule that fits decides, low confidence goes to review, and every decision has a reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-011
 * @ac       AC-PIP-21, AC-PIP-22, AC-PIP-23, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-07, API-PIP-08
 * @tc       TC-PIP01-011-R01
 * @subtask  ST-PIP01-011-BE-04
 */


import { RequestValidator } from '@pdf/security';
import { LOW_CONFIDENCE, MAX_ROUTE_RULES, checkFacts, checkRules, evaluate } from './routing-rules';
import type { RouteRule } from './routing-rules';

const v = new RequestValidator();
const review = (name: string, field: string, op: string, value: unknown) => ({ name, when: { field, op, value }, then: { action: 'send_to_review' } });
const fields = (list: unknown): string[] => { try { checkRules(v, list); return []; } catch (e) { return ((e as { fields: { field: string }[] }).fields).map((f) => f.field); } };

describe('checkRules (FR-141.3)', () => {
  it('accepts simple conditions on type, language, confidence and page count with the three actions', () => {
    const rules = checkRules(v, [review('low scan', 'confidence', 'lt', 0.8), { name: 'skip ocr', when: { field: 'document_type', op: 'in', value: ['invoice', 'form'] }, then: { action: 'skip_step', step: 'ocr' } }, { name: 'long', when: { field: 'page_count', op: 'gte', value: 500 }, then: { action: 'reject' } }, review('hindi', 'language', 'eq', 'hi')]);
    expect(rules.map((r) => r.name)).toEqual(['low scan', 'skip ocr', 'long', 'hindi']);
    expect(checkRules(v, [])).toEqual([]);
  });
  it('refuses a rule list that is not a list, too long, or with two rules of the same name', () => {
    expect(fields('x')).toEqual(['rules']);
    expect(fields(Array.from({ length: MAX_ROUTE_RULES + 1 }, (_, i) => review(`r${i}`, 'confidence', 'lt', 0.5)))).toEqual(['rules']);
    expect(fields([review('Same', 'confidence', 'lt', 0.5), review('same', 'language', 'eq', 'hi')])).toEqual(['rules']);
  });
  it('names the field of every wrong part', () => {
    expect(fields([{ name: 'x', when: { field: 'colour', op: 'eq', value: 'red' }, then: { action: 'reject' } }])).toEqual(['rules[0].name', 'rules[0].when.field']);
    expect(fields([review('ok name', 'confidence', 'in', ['a'])])).toEqual(['rules[0].when.op']);
    expect(fields([review('ok name', 'document_type', 'lt', 'a')])).toEqual(['rules[0].when.op']);
    expect(fields([review('ok name', 'confidence', 'lt', 1.5)])).toEqual(['rules[0].when.value']);
    expect(fields([review('ok name', 'page_count', 'gt', 2.5)])).toEqual(['rules[0].when.value']);
    expect(fields([review('ok name', 'document_type', 'eq', 'Has Capitals')])).toEqual(['rules[0].when.value']);
    expect(fields([review('ok name', 'document_type', 'in', [])])).toEqual(['rules[0].when.value']);
    expect(fields([{ name: 'ok name', when: { field: 'language', op: 'eq', value: 'hi', extra: 1 }, then: { action: 'reject' } }])).toEqual(['rules[0].when.extra']);
    expect(fields([{ name: 'ok name', when: { field: 'language', op: 'eq', value: 'hi' }, then: { action: 'skip_step' } }])).toEqual(['rules[0].then.step']);
    expect(fields([{ name: 'ok name', when: { field: 'language', op: 'eq', value: 'hi' }, then: { action: 'reject', step: 'ocr' } }])).toEqual(['rules[0].then.step']);
    expect(fields([{ name: 'ok name', when: { field: 'language', op: 'eq', value: 'hi' }, then: { action: 'skip_step', step: 'validate' } }])).toEqual(['rules[0].then.step']);
    expect(fields(['text'])).toEqual(['rules[0]']);
    expect(fields([{ name: 'ok name', when: 5, then: 6 }])).toEqual(['rules[0].when', 'rules[0].then']);
  });
});

describe('evaluate (FR-141.1, .2, .4)', () => {
  const rules = checkRules(v, [review('invoices low', 'document_type', 'eq', 'invoice'), { name: 'skip ocr', when: { field: 'language', op: 'in', value: ['en', 'hi'] }, then: { action: 'skip_step', step: 'ocr' } }, { name: 'sure', when: { field: 'confidence', op: 'gte', value: 0.9 }, then: { action: 'reject' } }]);
  it('the first rule that fits decides, and the reason names the rule and the condition', () => {
    expect(evaluate(rules, { documentType: 'invoice', language: 'en' })).toEqual({ route: 'send_to_review', step: undefined, rule: 'invoices low', reason: 'rule "invoices low": document_type is invoice' });
    expect(evaluate(rules, { language: 'hi' })).toMatchObject({ route: 'skip_step', step: 'ocr', rule: 'skip ocr', reason: 'rule "skip ocr": language is one of en, hi' });
    expect(evaluate(rules, { confidence: 0.95, language: 'fr' })).toMatchObject({ route: 'reject', reason: 'rule "sure": confidence is at least 0.9' });
  });
  it('a document below the low-confidence line goes to review when no rule decided, and other documents go on', () => {
    expect(evaluate(rules, { confidence: 0.3, language: 'fr' })).toEqual({ route: 'send_to_review', reason: `confidence 0.3 is below ${LOW_CONFIDENCE}` });
    expect(evaluate(rules, { confidence: 0.7, language: 'fr' })).toEqual({ route: 'continue', reason: 'no rule applies' });
    expect(evaluate([], {})).toEqual({ route: 'continue', reason: 'no rule applies' });
  });
  it('a rule decides before the low-confidence line, and a fact that is not known never makes a rule fit', () => {
    expect(evaluate(rules, { confidence: 0.3, language: 'en' })).toMatchObject({ route: 'skip_step' });
    expect(evaluate(checkRules(v, [review('r one', 'page_count', 'gt', 10)]), {})).toMatchObject({ route: 'continue' });
  });
  it('every operator compares as it says', () => {
    const op = (o: string, value: number, have: number): string => evaluate(checkRules(v, [{ name: 'rr', when: { field: 'confidence', op: o, value }, then: { action: 'reject' } }] as unknown[]) as RouteRule[], { confidence: have }).route;
    expect([op('lt', 0.8, 0.7), op('lt', 0.8, 0.8), op('lte', 0.8, 0.8), op('gt', 0.8, 0.9), op('gt', 0.8, 0.8), op('gte', 0.8, 0.8), op('eq', 0.8, 0.8), op('ne', 0.8, 0.9), op('ne', 0.8, 0.8)]).toEqual(['reject', 'continue', 'reject', 'reject', 'continue', 'reject', 'reject', 'reject', 'continue']);
  });
});

describe('checkFacts', () => {
  it('reads a sample document and refuses wrong or unknown fields', () => {
    expect(checkFacts(v, { document_type: 'invoice', confidence: 0.4, page_count: 3, language: 'en' })).toEqual({ documentType: 'invoice', language: 'en', confidence: 0.4, pageCount: 3 });
    for (const bad of [{ confidence: 2 }, { page_count: 0 }, { document_type: 'A B' }, { extra: 1 }]) expect(() => checkFacts(v, bad)).toThrow();
  });
});
