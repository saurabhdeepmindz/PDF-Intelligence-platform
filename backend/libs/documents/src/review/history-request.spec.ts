/**
 * @file    history-request.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the query of the change history.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-006
 * @ac       AC-REV-28, AC-SEC-REV-02
 * @contract API-REV-06, API-REV-04
 * @subtask  ST-REV01-006-BE-05
 */



import { encodeHistoryCursor, historyRequest } from './history-request';

describe('historyRequest', () => {
  it('gives the defaults, reads limit and the cursor it gave', () => {
    expect(historyRequest(undefined)).toEqual({ limit: 25 });
    expect(historyRequest({ limit: '5', cursor: encodeHistoryCursor(7) })).toEqual({ limit: 5, before: 7 });
  });
  it.each([[{ limit: '0' }, 'limit'], [{ limit: '101' }, 'limit'], [{ limit: 'x' }, 'limit'], [{ cursor: 'zz zz' }, 'cursor'], [{ cursor: Buffer.from('{"s":"a"}').toString('base64url') }, 'cursor'], [{ cursor: Buffer.from('{"s":0}').toString('base64url') }, 'cursor'], [{ sort: 'x' }, 'sort'], [{ status: 'open' }, 'status']])('refuses %j', (q, field) => {
    expect(historyRequest(q)).toEqual([{ field, problem: expect.any(String) }]);
  });
  it('refuses a query that is not an object', () => { expect(historyRequest('x')).toEqual([{ field: 'query', problem: expect.any(String) }]); });
});
