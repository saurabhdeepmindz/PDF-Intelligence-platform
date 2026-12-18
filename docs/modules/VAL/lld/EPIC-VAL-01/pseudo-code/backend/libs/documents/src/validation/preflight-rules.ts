/**
 * @file    preflight-rules.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * The first checks on an incoming file. In plain words: the content decides whether a file is a PDF (never the name), and the size and the page count are held to the limits of the tenant, saying which limit, the value found and the value allowed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md
 * @lld-file      docs/modules/VAL/lld/EPIC-VAL-01/LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md
 * @pseudo-source docs/modules/VAL/lld/EPIC-VAL-01/pseudo-code/backend/libs/documents/src/validation/preflight-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-VAL01-001
 * @ac       AC-VAL-01, AC-VAL-02, AC-VAL-03, AC-VAL-04, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04, AC-VAL-05, AC-VAL-06, AC-VAL-07, AC-VAL-08, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04
 * @contract none
 * @subtask  ST-VAL01-001-BE-02, ST-VAL01-002-BE-02
 */


import { lookAtPdf } from './pdf-scan';
import type { PdfLook } from './pdf-scan';

export const DEFAULT_MAX_PAGES = 2000;
/** The file types accepted at intake. A setting later, when the customer answers the query on other file types (AC-VAL-04). */
export const ACCEPTED_TYPES: readonly string[] = ['application/pdf'];

export interface PreflightLimits { maxBytes: number; maxPages?: number }
export interface PreflightProblem { field: string; problem: string; check: 'signature' | 'size' | 'pages'; found?: number; allowed?: number; limit?: string }
export interface PreflightReport { ok: boolean; problems: PreflightProblem[]; look: PdfLook }

const MB = 1024 * 1024;
const mb = (n: number): string => `${Math.round((n / MB) * 10) / 10} MB`;

/** A genuine PDF carries the signature "%PDF-" in its first 1024 bytes; the file name and the type the sender declared are not used. */
export function hasPdfSignature(bytes: Buffer): boolean {
  return bytes.subarray(0, 1024).includes('%PDF-');
}

export function checkSignature(bytes: Buffer): PreflightProblem | undefined {
  return hasPdfSignature(bytes) ? undefined : { field: 'file', check: 'signature', problem: 'is not a PDF document' };
}

export function checkSize(sizeBytes: number, maxBytes: number): PreflightProblem | undefined {
  if (sizeBytes <= maxBytes) return undefined;
  return { field: 'file', check: 'size', limit: 'max_upload_mb', found: sizeBytes, allowed: maxBytes, problem: `is larger than the limit (found ${mb(sizeBytes)}, allowed ${mb(maxBytes)}; setting max_upload_mb)` };
}

export function checkPages(pages: number, maxPages: number): PreflightProblem | undefined {
  if (pages <= maxPages) return undefined;
  return { field: 'file', check: 'pages', limit: 'max_pages', found: pages, allowed: maxPages, problem: `has too many pages (found ${pages}, allowed ${maxPages}; setting max_pages)` };
}

/** Runs the checks in order: signature first, then size, then pages; stops at the first problem because the later checks need a real PDF. */
export function preflight(bytes: Buffer, limits: PreflightLimits): PreflightReport {
  const signature = checkSignature(bytes);
  if (signature) return { ok: false, problems: [signature], look: { pageCount: 0 } };
  const size = checkSize(bytes.length, limits.maxBytes);
  if (size) return { ok: false, problems: [size], look: { pageCount: 0 } };
  const look = lookAtPdf(bytes);
  const pages = checkPages(look.pageCount, limits.maxPages ?? DEFAULT_MAX_PAGES);
  return { ok: !pages, problems: pages ? [pages] : [], look };
}
