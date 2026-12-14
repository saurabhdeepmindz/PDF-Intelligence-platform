/**
 * @file    prompt-rules.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the prompt rules. In plain words: these tests prove the slot name, the text limits and the refusal of unknown or empty fields.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-007-S01
 * @story    US-AIG01-007
 * @ac       AC-AIG-08, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @subtask  ST-AIG01-007-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { checkApproveBody, checkPromptBody, checkPromptId, checkPromptQuery, slotOf } from './prompt-rules';

const v = new RequestValidator();
const fields = (f: () => unknown): string[] => { try { f(); return []; } catch (e) { return ((e as { fields: { field: string }[] }).fields).map((x) => x.field); } };
const TEXT = 'Extract every field of the document.';

describe('prompt rules', () => {
  it('names the slot by task and, when given, document type', () => {
    expect(slotOf('extract')).toBe('extract');
    expect(slotOf('extract', 'invoice')).toBe('extract:invoice');
  });
  it('accepts a body with a task, an optional document type and a text with line breaks', () => {
    expect(checkPromptBody(v, { task: 'extract', text: `${TEXT}\n\tSecond line.` })).toMatchObject({ task: 'extract' });
    expect(checkPromptBody(v, { task: 'summarise', document_type: 'bank-statement', text: TEXT }).document_type).toBe('bank-statement');
  });
  it('refuses an unknown task, a bad document type, a short or long text, control characters, null and unknown fields', () => {
    expect(fields(() => checkPromptBody(v, { task: 'dance', text: TEXT }))).toEqual(['task']);
    expect(fields(() => checkPromptBody(v, { task: 'extract', document_type: 'Bad Type!', text: TEXT }))).toEqual(['document_type']);
    expect(fields(() => checkPromptBody(v, { task: 'extract', text: 'short' }))).toEqual(['text']);
    expect(fields(() => checkPromptBody(v, { task: 'extract', text: 'x'.repeat(20001) }))).toEqual(['text']);
    expect(fields(() => checkPromptBody(v, { task: 'extract', text: `${TEXT}\u0000` }))).toEqual(['text']);
    expect(fields(() => checkPromptBody(v, { task: 'extract', document_type: null, text: TEXT }))).toEqual(['document_type']);
    expect(fields(() => checkPromptBody(v, { task: 'extract', text: TEXT, state: 'active' }))).toEqual(['state']);
    expect(fields(() => checkPromptBody(v, 'text'))).toEqual(['(body)']);
  });
  it('checks the query, the path identifier and an approve body that carries nothing', () => {
    expect(checkPromptQuery(v, undefined)).toEqual({});
    expect(checkPromptQuery(v, { task: 'extract', state: 'active', limit: 5 })).toMatchObject({ limit: 5 });
    expect(fields(() => checkPromptQuery(v, { state: 'live', limit: 0, sort: 'x' })).sort()).toEqual(['limit', 'sort', 'state']);
    expect(checkPromptId(v, { prompt_id: '00000000-0000-4000-a000-000000000001' })).toMatch(/^0000/);
    expect(fields(() => checkPromptId(v, { prompt_id: 'nope' }))).toEqual(['prompt_id']);
    expect(() => checkApproveBody(v, undefined)).not.toThrow();
    expect(fields(() => checkApproveBody(v, { state: 'active' }))).toEqual(['state']);
  });
});
