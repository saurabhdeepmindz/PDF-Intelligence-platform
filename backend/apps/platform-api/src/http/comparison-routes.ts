/**
 * @file    comparison-routes.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The addresses of the comparison routes. In plain words: which address and method reach which call of the comparison controller.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/apps/platform-api/src/http/comparison-routes.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-001-BE-01
 */


export type ComparisonTarget = 'compareDocumentVersions' | 'getComparison';
const ID = '([^/]+)';

export const COMPARISON_ROUTES: ReadonlyArray<{ method: string; pattern: RegExp; target: ComparisonTarget; param?: string; param2?: string }> = [
  { method: 'POST', pattern: new RegExp(`^/api/v1/documents/${ID}/comparisons$`), target: 'compareDocumentVersions', param: 'document_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/documents/${ID}/comparisons/${ID}$`), target: 'getComparison', param: 'document_id', param2: 'comparison_id' },
];
