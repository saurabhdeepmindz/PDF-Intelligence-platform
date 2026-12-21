/**
 * @file    engine-rules.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of the engine rules. In plain words: the fields of a change are checked, a key is refused for an offline engine, an address must be https, and a cursor must be genuine.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-008
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @subtask  ST-OCR01-008-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { ENGINE_CODE, ENGINE_RULES, checkEngineChange, decodeEngineCursor, encodeEngineCursor } from './engine-rules';

const v = new RequestValidator();
const fail = (f: () => unknown): { field: string; problem: string } | undefined => { try { f(); return undefined; } catch (e) { return (e as { fields?: Array<{ field: string; problem: string }> }).fields?.[0]; } };

describe('engine rules (US-OCR01-008)', () => {
  it('accepts a change with a name, on or off, default, a key and settings of the kind', () => {
    expect(checkEngineChange(v, 'cloud', { name: 'Cloud A', enabled: true, secret: 'a-long-enough-key', settings: { endpoint: 'https://ocr.example.com/v1' } })).toMatchObject({ name: 'Cloud A', enabled: true, settings: { endpoint: 'https://ocr.example.com/v1' } });
    expect(checkEngineChange(v, 'offline', { default: true })).toEqual({ default: true });
  });
  it('refuses a key for an offline engine, an address that is not https, an empty body and unknown fields', () => {
    expect(fail(() => checkEngineChange(v, 'offline', { secret: 'a-long-enough-key' }))?.field).toBe('secret');
    expect(fail(() => checkEngineChange(v, 'cloud', { settings: { endpoint: 'http://ocr.example.com' } }))?.field).toBe('endpoint');
    expect(fail(() => checkEngineChange(v, 'cloud', { settings: { endpoint: 'https://ok.example.com', extra: 1 } }))).toBeDefined();
    expect(fail(() => checkEngineChange(v, 'offline', {}))?.field).toBe('(body)');
    expect(fail(() => checkEngineChange(v, 'offline', { extra: 1 }))).toBeDefined();
    expect(fail(() => checkEngineChange(v, 'offline', { settings: { anything: 1 } }))).toBeDefined();
    expect(fail(() => checkEngineChange(v, 'offline', 'text'))?.field).toBe('(body)');
  });
  it('checks the identifier and the page', () => {
    expect(fail(() => v.validate(ENGINE_RULES.path, { engine_id: 'x' }))).toBeDefined();
    expect(fail(() => v.validate(ENGINE_RULES.list, { limit: 101 }))).toBeDefined();
  });
  it('knows the codes an engine can be named by', () => {
    expect(['default', 'stand-in-bitmap-1', 'cloud-engine'].every((c) => ENGINE_CODE.test(c))).toBe(true);
    expect(['', 'A', '-x', 'x-', 'a b', 'x'.repeat(41)].some((c) => ENGINE_CODE.test(c))).toBe(false);
  });
  it('keeps a cursor only when it is genuine', () => {
    const id = '00000000-0000-4000-8000-0000000000a1';
    expect(decodeEngineCursor(encodeEngineCursor('Name', id))).toEqual({ name: 'Name', id });
    expect(() => decodeEngineCursor('garbage')).toThrow();
    expect(() => decodeEngineCursor(Buffer.from('["a","not-an-id"]').toString('base64url'))).toThrow('CURSOR_INVALID');
  });
});
