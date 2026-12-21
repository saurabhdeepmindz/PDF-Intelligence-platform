/**
 * @file    language-packs.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of the language packs. In plain words: a request names its languages or takes the tenant's, a language with no active pack is refused with the list of the available ones, and the language of a word is told from its script only when one requested language fits.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-005
 * @ac       AC-OCR-15, AC-OCR-16, AC-OCR-17, AC-OCR-18, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-005-BE-01
 */


import { CATALOGUE, languageOfWord, languagesOf } from './language-packs';

describe('languagesOf (AC-OCR-16, AC-OCR-18)', () => {
  const active = ['en', 'hi', 'ta'];
  it('takes the languages of the request, else those of the tenant, each once', () => {
    expect(languagesOf({ languages: 'hi,en,hi' }, ['en'], active)).toEqual(['hi', 'en']);
    expect(languagesOf({}, ['en', 'ta'], active)).toEqual(['en', 'ta']);
    expect(languagesOf(undefined, ['en'], active)).toEqual(['en']);
  });
  it('refuses a language that is not active, or not known, and lists the available ones', () => {
    expect(() => languagesOf({ languages: 'bn' }, ['en'], active)).toThrow('the Bengali pack (bn) is not active for this request; available: en, hi, ta');
    expect(() => languagesOf({ languages: 'zz' }, ['en'], active)).toThrow('zz is not a language the platform knows for this request; available: en, hi, ta');
    expect(() => languagesOf({}, ['te'], active)).toThrow('the Telugu pack (te) is not active for this tenant setting; available: en, hi, ta');
  });
});

describe('the catalogue (AC-OCR-15)', () => {
  it('names the Indian languages with their scripts', () => {
    for (const code of ['hi', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml', 'pa']) expect(CATALOGUE[code]).toBeDefined();
    expect(CATALOGUE.ta).toEqual({ name: 'Tamil', script: 'tamil' });
  });
});

describe('languageOfWord (AC-OCR-17)', () => {
  it('names the one requested language written in the script of the word', () => {
    expect(languageOfWord('HELLO', ['en', 'hi'])).toBe('en');
    expect(languageOfWord('नमस्ते', ['en', 'hi'])).toBe('hi');
    expect(languageOfWord('வணக்கம்', ['ta'])).toBe('ta');
  });
  it('says nothing when none or more than one requested language fits, or the word has no letters', () => {
    expect(languageOfWord('नमस्ते', ['hi', 'mr'])).toBeNull();
    expect(languageOfWord('வணக்கம்', ['en'])).toBeNull();
    expect(languageOfWord('1234', ['en'])).toBeNull();
  });
});
