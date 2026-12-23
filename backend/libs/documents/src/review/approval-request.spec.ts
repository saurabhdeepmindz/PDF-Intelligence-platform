/**
 * @file    approval-request.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the body of an approval and of a return.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-005
 * @ac       AC-REV-21, AC-REV-23, AC-SEC-REV-02
 * @contract API-REV-07, API-REV-08
 * @subtask  ST-REV01-005-BE-05
 */



import { approvalRequest } from './approval-request';

describe('approvalRequest', () => {
  it('reads an approval with or without a comment', () => {
    expect(approvalRequest({ base_revision: 3 }, 'approve')).toEqual({ baseRevision: 3, note: null });
    expect(approvalRequest({ base_revision: 3, comment: ' Fine. ' }, 'approve')).toEqual({ baseRevision: 3, note: 'Fine.' });
    expect(approvalRequest({ base_revision: 3, comment: null }, 'approve')).toEqual({ baseRevision: 3, note: null });
  });
  it('needs a reason to send a review back', () => {
    expect(approvalRequest({ base_revision: 2, reason: 'Fees are wrong' }, 'return')).toEqual({ baseRevision: 2, note: 'Fees are wrong' });
    for (const body of [{ base_revision: 2 }, { base_revision: 2, reason: '   ' }, { base_revision: 2, reason: null }]) expect(approvalRequest(body, 'return')).toEqual([{ field: 'reason', problem: expect.any(String) }]);
  });
  it.each([
    [undefined, 'body'], ['x', 'body'], [[], 'body'], [{}, 'base_revision'], [{ base_revision: 0 }, 'base_revision'], [{ base_revision: 1.5 }, 'base_revision'], [{ base_revision: '1' }, 'base_revision'],
    [{ base_revision: 1, reason: 'x' }, 'reason'], [{ base_revision: 1, tenant_id: 'x' }, 'tenant_id'], [{ base_revision: 1, comment: 5 }, 'comment'], [{ base_revision: 1, comment: 'a'.repeat(2001) }, 'comment'], [{ base_revision: 1, comment: 'a\u0000b' }, 'comment'],
  ])('refuses %j as an approval', (body, field) => { expect(approvalRequest(body, 'approve')).toEqual([{ field, problem: expect.any(String) }]); });
  it('refuses a comment on a return and a reason that is too long', () => {
    expect(approvalRequest({ base_revision: 1, comment: 'x' }, 'return')).toEqual([{ field: 'comment', problem: expect.any(String) }]);
    expect(approvalRequest({ base_revision: 1, reason: 'a'.repeat(2001) }, 'return')).toEqual([{ field: 'reason', problem: expect.any(String) }]);
  });
});
