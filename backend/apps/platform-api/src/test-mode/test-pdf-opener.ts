/**
 * @file    test-pdf-opener.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * Test environment only. In plain words: a stand-in for the program that opens protected PDFs; the password test-pass opens a file and any other password does not.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-VAL01-004
 * @ac       AC-VAL-14, AC-VAL-15, AC-VAL-16, AC-VAL-17
 * @contract none
 * @subtask  ST-VAL01-004-BE-02
 */


import type { OpenResult, PdfOpenerPort } from '@pdf/documents';

/** The password "test-pass" opens a file; the copy it gives back has the encryption name changed so it no longer looks protected. */
export class TestModePdfOpener implements PdfOpenerPort {
  constructor(environment: string) {
    if (environment !== 'test') throw new Error('TEST_MODE_ONLY');
  }

  async open(bytes: Buffer, password: string): Promise<OpenResult> {
    if (password !== 'test-pass') return { kind: 'wrong_password' };
    return { kind: 'opened', bytes: Buffer.from(bytes.toString('latin1').replaceAll('/Encrypt', '/Opened.'), 'latin1') };
  }
}
