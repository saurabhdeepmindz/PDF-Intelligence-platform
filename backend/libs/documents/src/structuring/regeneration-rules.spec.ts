/**
 * @file    regeneration-rules.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the request of a re-generation. In plain words: no body means the whole document; a body that is not a JSON object (a list, a text, a number) is refused naming the body, not taken as empty.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-STR01-012
 * @ac       AC-SEC-STR-02
 * @contract API-CNT-07
 * @subtask  ST-STR01-012-IN-01
 */


import { RequestValidator } from '@pdf/security';
import { checkRegenerate } from './regeneration-rules';

const check = (input: unknown) => checkRegenerate(new RequestValidator(), input);
const fields = (input: unknown): string[] => { try { check(input); return []; } catch (e) { return ((e as { fields?: Array<{ field: string }> }).fields ?? []).map((f) => f.field); } };

describe('checkRegenerate (US-STR01-012)', () => {
  it('takes no body or an empty object as the whole document', () => {
    for (const none of [undefined, null, {}]) expect(check(none)).toEqual({ pages: null, sectionId: null, profile: null, model: null, typeProfile: null });
  });
  it('refuses a body that is not a JSON object, naming the body', () => {
    for (const bad of [[], [1], 'text', 5, true]) expect(fields(bad)).toEqual(['body']);
  });
  it('still checks the parts of an object', () => {
    expect(fields({ pages: '1', section_id: 's1' })).toEqual(['section_id']);
    expect(check({ pages: '1-2' }).pages).toBe('1-2');
  });
});
