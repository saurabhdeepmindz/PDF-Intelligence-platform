/**
 * @file    pdf-scan.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * A light look inside a PDF. In plain words: reads the version from the header and counts the pages without opening the file as a document; the count is an estimate that is exact for ordinary files and 0 when the pages are packed inside compressed objects.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md
 * @lld-file      docs/modules/VAL/lld/EPIC-VAL-01/LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md
 * @pseudo-source docs/modules/VAL/lld/EPIC-VAL-01/pseudo-code/backend/libs/documents/src/validation/pdf-scan.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-VAL01-001
 * @ac       AC-VAL-01, AC-VAL-02, AC-VAL-03, AC-VAL-04, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04, AC-VAL-05, AC-VAL-06, AC-VAL-07, AC-VAL-08, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04
 * @contract none
 * @subtask  ST-VAL01-001-BE-01, ST-VAL01-002-BE-01
 */


export interface PdfLook { version?: string; pageCount: number }

const PAGE = /^\s*\/Page(?![A-Za-z])/;
const COUNT = /\/Count\s+(\d{1,7})/;

/** The text of a window of the file, as one byte per character. */
const window = (bytes: Buffer, from: number, to: number): string => bytes.toString('latin1', Math.max(0, from), Math.min(bytes.length, to));

/** The PDF version named in the header ("1.7"), or undefined when the header does not carry one. */
export function pdfVersion(bytes: Buffer): string | undefined {
  const at = bytes.subarray(0, 1024).indexOf('%PDF-');
  if (at < 0) return undefined;
  return /^\d\.\d/.exec(window(bytes, at + 5, at + 9))?.[0];
}

/**
 * The number of pages: the larger of the number of page objects found and the biggest page count a page tree states.
 * Works on the bytes with plain searches, so a large file is not turned into one long text.
 */
export function countPages(bytes: Buffer): number {
  let pages = 0;
  let stated = 0;
  let from = 0;
  for (;;) {
    const at = bytes.indexOf('/Type', from);
    if (at < 0) break;
    from = at + 5;
    const after = window(bytes, from, from + 24);
    if (PAGE.test(after)) pages += 1;
    else if (/^\s*\/Pages(?![A-Za-z])/.test(after)) {
      const m = COUNT.exec(window(bytes, at - 300, at + 300));
      if (m) stated = Math.max(stated, Number(m[1]));
    }
  }
  return Math.max(pages, stated);
}

/** True when the file names an encryption dictionary (`/Encrypt` followed by an object reference or a dictionary). */
export function isEncrypted(bytes: Buffer): boolean {
  let from = 0;
  for (;;) {
    const at = bytes.indexOf('/Encrypt', from);
    if (at < 0) return false;
    from = at + 8;
    if (/^\s*(\d+\s+\d+\s+R|<<)/.test(window(bytes, from, from + 24))) return true;
  }
}

export function lookAtPdf(bytes: Buffer): PdfLook {
  return { version: pdfVersion(bytes), pageCount: countPages(bytes) };
}
