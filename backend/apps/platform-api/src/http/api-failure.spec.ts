/**
 * @file    api-failure.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the standard error answer. In plain words: a feature outside the plan is answered 403 with the plan needed in the message; an unknown error never shows detail.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05
 * @contract API-USG-03
 * @subtask  ST-USG01-006-BE-01
 */


import { FeatureNotInPlan, LimitReached } from '@pdf/plans-usage';
import { failureAnswer } from './api-failure';

describe('failureAnswer', () => {
  it('adds the plan needed to the message of a feature that is not in the plan', () => {
    const a = failureAnswer(new FeatureNotInPlan('This needs the Large plan.'), 'req-1');
    expect(a.status).toBe(403);
    expect(a.body).toEqual({ error: { code: 'FEATURE_NOT_IN_PLAN', message: 'This feature is not in the plan of your tenant. This needs the Large plan.', request_id: 'req-1', fields: [] } });
  });
  it('adds how to raise the limit to the message of a limit that is reached', () => {
    const a = failureAnswer(new LimitReached('The limit "storage_gb" (10) is reached. Ask your administrator to raise it.'), 'req-3');
    expect(a.status).toBe(403);
    expect(JSON.stringify(a.body)).toContain('storage_gb');
  });
  it('answers an unknown error with no detail', () => {
    const a = failureAnswer(new Error('secret detail'), 'req-2');
    expect(a.status).toBe(500);
    expect(JSON.stringify(a.body)).not.toContain('secret');
  });
});
