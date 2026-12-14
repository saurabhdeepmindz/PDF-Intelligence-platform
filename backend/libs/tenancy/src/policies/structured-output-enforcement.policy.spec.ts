/**
 * @file    structured-output-enforcement.policy.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the enforcement decisions. In plain words: these tests prove what counts as valid, when a repair is asked for and that the repair note never repeats the answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-008-S02
 * @story    US-AIG01-008
 * @ac       AC-AIG-09, AC-AIG-10, AC-AIG-11
 * @contract none
 * @subtask  ST-AIG01-008-BE-02
 */


import { TASK_STRUCTURES } from '../structured-output-rules';
import { StructuredOutputEnforcementPolicy } from './structured-output-enforcement.policy';

const p = new StructuredOutputEnforcementPolicy();

describe('StructuredOutputEnforcementPolicy', () => {
  it('judges an answer valid only when it reads as JSON and follows the structure', () => {
    expect(p.judge(TASK_STRUCTURES.classify, '{"label":"a","confidence":0.5}')).toEqual({ valid: true, value: { label: 'a', confidence: 0.5 } });
    expect(p.judge(TASK_STRUCTURES.classify, 'The label is a')).toMatchObject({ valid: false, problems: [{ path: '' }] });
    expect(p.judge(TASK_STRUCTURES.classify, '{"label":"a"}')).toMatchObject({ valid: false, problems: [{ path: 'confidence', problem: 'is required' }] });
  });
  it('asks for a repair until the agreed number is reached, then fails', () => {
    expect([p.next(true, 0), p.next(false, 0), p.next(false, 1), p.next(false, 2), p.next(false, 0, 0), p.next(false, 0, -1)]).toEqual(['accept', 'repair', 'repair', 'fail', 'fail', 'fail']);
  });
  it('writes a repair note of paths and rules only, at most ten lines', () => {
    const note = p.repairNote(Array.from({ length: 15 }, (_, i) => ({ path: i ? `f${i}` : '', problem: 'is required' })));
    expect(note.split('\n')).toHaveLength(11);
    expect(note).toContain('- answer: is required');
  });
});
