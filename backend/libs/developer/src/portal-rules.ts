/**
 * @file    portal-rules.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Rules of the developer portal pages. In plain words: what a page may hold, how a change is checked, and that a page names a version the platform really has.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-008
 * @ac       AC-DEV-24, AC-SEC-PADM-20-01, AC-SEC-PADM-20-02, AC-SEC-PADM-20-03, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05
 * @contract API-DEV-03, API-DEV-04
 * @subtask  ST-DEV01-008-BE-02
 */


import type { FieldProblem, FieldRule } from '@pdf/security';
import { API_VERSIONS } from './version-rules';

export const PORTAL_SECTIONS = ['guide', 'reference', 'sample', 'sandbox'] as const;
export const DEFAULT_PORTAL_PAGE = 25;
export const MAX_PORTAL_PAGE = 100;
const TITLE = /^[\p{L}\p{N} _.,:;!?&()'\-]{2,120}$/u;
const PAGE_ID = /^[a-z0-9][a-z0-9-]{2,39}$/;
const VERSION = /^v\d{1,3}$/;

export const PORTAL_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  list: { limit: { type: 'int', min: 1, max: MAX_PORTAL_PAGE, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true } },
  path: { page_id: { type: 'string', min: 3, max: 40, pattern: PAGE_ID } },
  update: {
    title: { type: 'string', min: 2, max: 120, pattern: TITLE },
    body: { type: 'string', min: 1, max: 20000 },
    applies_to_version: { type: 'string', min: 2, max: 4, pattern: VERSION },
  },
};

/** AC-DEV-24: a page may only name a version the platform has. */
export function checkVersion(version: string): void {
  if (!API_VERSIONS.some((v) => v.version === version)) {
    throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'applies_to_version', problem: 'must be a version the platform offers' } as FieldProblem] });
  }
}
