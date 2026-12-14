/**
 * @file    structured-output-enforcement.rules.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the enforcement rules. In plain words: these tests prove a good answer passes, a wrong one is repaired within the limit, a failed one carries no value and the audit trail never holds the answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-008-S03
 * @story    US-AIG01-008
 * @ac       AC-AIG-09, AC-AIG-10, AC-AIG-11
 * @contract none
 * @subtask  ST-AIG01-008-BE-01
 */


import { StructuredOutputEnforcementRules } from './structured-output-enforcement.rules';

const REQ = { tenantId: '00000000-0000-4000-8000-000000000001', requestId: 'r1', task: 'classify' };
const GOOD = '{"label":"invoice","confidence":0.9}';
const BAD = 'secret-marker-123 is not json';

function build(max?: number) {
  const rows: Record<string, unknown>[] = [];
  const rules = new StructuredOutputEnforcementRules({ write: async (e) => { rows.push(e as unknown as Record<string, unknown>); } }, undefined, max);
  const asker = (...answers: unknown[]) => { const notes: (string | undefined)[] = []; let i = 0; return { notes, ask: async (n?: string) => { notes.push(n); const a = answers[Math.min(i, answers.length - 1)]; i += 1; if (a instanceof Error) throw a; return a; } }; };
  return { rules, rows, asker };
}

describe('StructuredOutputEnforcementRules', () => {
  it('requires a structure for every task and refuses a task without one', () => {
    const { rules } = build();
    expect(rules.checkFR171_1('extract').type).toBe('object');
    expect(() => rules.checkFR171_1('dance')).toThrow('STRUCTURE_NOT_DEFINED');
    expect(() => rules.checkFR171_1('constructor')).toThrow('STRUCTURE_NOT_DEFINED');
  });
  it('passes a good first answer with one attempt and no audit entry', async () => {
    const { rules, rows, asker } = build();
    const a = asker(GOOD);
    expect(await rules.checkFR171_4(REQ, a.ask)).toEqual({ status: 'valid', value: { label: 'invoice', confidence: 0.9 }, attempts: 1 });
    expect(a.notes).toEqual([undefined]);
    expect(rows).toEqual([]);
  });
  it('asks the model to correct a wrong answer, names the fields, and records the repair', async () => {
    const { rules, rows, asker } = build();
    const a = asker('{"label":"invoice"}', GOOD);
    const r = await rules.checkFR171_4(REQ, a.ask);
    expect(r).toMatchObject({ status: 'valid', attempts: 2 });
    expect(a.notes[1]).toContain('- confidence: is required');
    expect(rows).toEqual([expect.objectContaining({ action: 'ai.structure_repaired', result: 'success', detail: { request_id: 'r1', task: 'classify', attempts: 2 } })]);
  });
  it('stops after the agreed repairs and marks the result failed with no value to pass on', async () => {
    const { rules, rows, asker } = build();
    const a = asker(BAD);
    const r = await rules.checkFR171_4(REQ, a.ask);
    expect(r).toMatchObject({ status: 'failed', attempts: 3 });
    expect('value' in r).toBe(false);
    expect(a.notes).toHaveLength(3);
    expect(rows).toEqual([expect.objectContaining({ action: 'ai.structure_failed', result: 'refused', detail: { request_id: 'r1', task: 'classify', attempts: 3, paths: ['answer'] } })]);
    expect(JSON.stringify([rows, a.notes])).not.toContain('secret-marker-123');
  });
  it('uses a different limit when given, including none', async () => {
    expect(await build(0).rules.checkFR171_4(REQ, build().asker(BAD).ask)).toMatchObject({ status: 'failed', attempts: 1 });
    expect(await build(1).rules.checkFR171_4(REQ, build().asker(BAD, GOOD).ask)).toMatchObject({ status: 'valid', attempts: 2 });
  });
  it('treats a failed or empty model call as a wrong answer, and a task without a structure is refused before any call', async () => {
    const { rules, asker } = build(1);
    expect(await rules.checkFR171_4(REQ, asker(new Error('down'), GOOD).ask)).toMatchObject({ status: 'valid', attempts: 2 });
    expect(await rules.checkFR171_4(REQ, asker(undefined).ask)).toMatchObject({ status: 'failed', attempts: 2 });
    const none = asker(GOOD);
    await expect(rules.checkFR171_4({ ...REQ, task: 'dance' }, none.ask)).rejects.toThrow('STRUCTURE_NOT_DEFINED');
    expect(none.notes).toEqual([]);
  });
  it('answers whether another repair may be asked for and writes the repair note', () => {
    const { rules } = build();
    expect([rules.checkFR171_3(0), rules.checkFR171_3(1), rules.checkFR171_3(2)]).toEqual([true, true, false]);
    expect(rules.checkFR171_2([{ path: 'label', problem: 'is required' }])).toContain('- label: is required');
  });
});
