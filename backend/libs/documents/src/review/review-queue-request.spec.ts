/**
 * @file    review-queue-request.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the query of the review queue: the defaults, the filters, the cursor and the refusals.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-004
 * @ac       AC-REV-16, AC-REV-17, AC-SEC-REV-02
 * @contract API-REV-01
 * @subtask  ST-REV01-004-BE-05
 */



import { MAX_QUEUE_PAGE, encodeQueueCursor, queueRequest } from './review-queue-request';

const ID = '11111111-1111-4111-8111-111111111111';
describe('queueRequest', () => {
  it('gives the defaults when nothing is sent', () => { expect(queueRequest(undefined)).toEqual({ limit: 25 }); expect(queueRequest({})).toEqual({ limit: 25 }); });
  it('reads status, confidence and limit', () => {
    expect(queueRequest({ status: 'in_progress', confidence: '0.6', limit: '10' })).toEqual({ status: 'in_progress', maxConfidence: 0.6, limit: 10 });
    expect(queueRequest({ confidence: '1' })).toEqual({ maxConfidence: 1, limit: 25 });
  });
  it('reads the cursor it gave', () => {
    const at = new Date('2026-12-23T10:00:00.000Z');
    expect(queueRequest({ cursor: encodeQueueCursor({ at, id: ID }) })).toEqual({ limit: 25, cursor: { at, id: ID } });
  });
  it.each([
    [{ status: 'done' }, 'status'], [{ status: '' }, 'status'], [{ status: ['open'] }, 'status'],
    [{ confidence: '1.5' }, 'confidence'], [{ confidence: '-1' }, 'confidence'], [{ confidence: 'x' }, 'confidence'],
    [{ limit: '0' }, 'limit'], [{ limit: String(MAX_QUEUE_PAGE + 1) }, 'limit'], [{ limit: '5.5' }, 'limit'],
    [{ cursor: 'not a cursor' }, 'cursor'], [{ cursor: Buffer.from('{"t":"x","id":"y"}').toString('base64url') }, 'cursor'],
    [{ sort: 'x' }, 'sort'],
  ])('refuses %j', (q, field) => { expect(queueRequest(q)).toEqual([{ field, problem: expect.any(String) }]); });
  it('refuses a query that is not an object', () => { expect(queueRequest('x')).toEqual([{ field: 'query', problem: expect.any(String) }]); });
});
