/**
 * @file    state-guard.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security test of the state guard. In plain words: a change of status that is not an allowed step is refused and the status stays as it was.
 *
 * @tc       TC-PLT00-006-S01
 * @story    US-PLT00-006
 * @ac       AC-SEC-PLT-20
 * @contract none
 * @subtask  ST-PLT00-006-BE-03
 */
import { StateGuard } from './state-guard';

const FLOW = { draft: ['review'], review: ['approved', 'draft'], approved: [] as string[] };

describe('StateGuard', () => {
  const g = new StateGuard();
  // In plain words: only the steps on the list are allowed; anything else is refused.
  it('TC-PLT00-006-S01 allows a listed step and returns the new status', () => {
    expect(g.assertTransition(FLOW, 'draft', 'review')).toBe('review');
    expect(g.assertTransition(FLOW, 'review', 'draft')).toBe('draft');
  });
  it('TC-PLT00-006-S01 refuses a step that is not listed, a step out of a final status, and an unknown status', () => {
    expect(() => g.assertTransition(FLOW, 'draft', 'approved')).toThrow('TRANSITION_REFUSED');
    expect(() => g.assertTransition(FLOW, 'approved', 'draft')).toThrow('TRANSITION_REFUSED');
    expect(() => g.assertTransition(FLOW, 'draft', 'draft')).toThrow('TRANSITION_REFUSED');
    expect(() => g.assertTransition(FLOW, 'ghost', 'review')).toThrow('TRANSITION_REFUSED');
    expect(() => g.assertTransition(FLOW, 'draft', 'ghost')).toThrow('TRANSITION_REFUSED');
  });
  it('TC-PLT00-006-S01 leaves the caller\'s status unchanged when it refuses', () => {
    const item = { status: 'draft' };
    expect(() => { item.status = g.assertTransition(FLOW, item.status, 'approved'); }).toThrow();
    expect(item.status).toBe('draft');
  });
});
