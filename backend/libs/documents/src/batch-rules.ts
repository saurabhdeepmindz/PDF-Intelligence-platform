/**
 * @file    batch-rules.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The rules of a batch. In plain words: the request fields, the limits on files and total size, and how a file name becomes the title of its document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-002
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @subtask  ST-ING01-002-BE-01
 */


import type { FieldRule } from '@pdf/security';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const BATCH_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  /** The batch title is its own field; the other fields (profile, tags, metadata, owner, reference) apply to every document of the batch. */
  extra: { batch_title: { type: 'string', min: 1, max: 200, optional: true } },
  path: { batch_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  list: { limit: { type: 'int', min: 1, max: 100, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true } },
};
export const DEFAULT_PAGE = 25;
export const MAX_TITLE_FROM_NAME = 200;

/** The title of the document made from a file: its name without the folder and without the .pdf ending. */
export function titleFromName(name: string): string {
  const last = name.split(/[\\/]/).pop() ?? '';
  const stem = last.replace(/\.pdf$/i, '').replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return (stem || 'Document').slice(0, MAX_TITLE_FROM_NAME);
}

/** Is this upload a ZIP file (by its ending or its content type)? */
export const isZipUpload = (name: string, contentType: string): boolean => /\.zip$/i.test(name) || /^application\/(x-)?zip(-compressed)?$/i.test(contentType.trim());
