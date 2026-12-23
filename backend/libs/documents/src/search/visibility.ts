/**
 * @file    visibility.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The rule of who may see which document in a search. In plain words: one place decides, for every document and every request, whether the asking person may see it, so that results, counts, extracts, highlights and answers all follow the same rule.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/documents/src/search/visibility.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-006
 * @ac       AC-SRC-25, AC-SRC-27, AC-SRC-28
 * @contract API-SRC-01
 * @subtask  ST-SRC01-006-BE-01
 */


import type { Caller } from '@pdf/tenancy';
import type { DocumentRow } from '../repositories/single-file-upload';

/** Decides whether the caller may see a document in a search. It is asked on every request, so a change of rights takes effect at once. Rights by section, by collection or by sharing, and the published state of the publishing module, come in here later. */
export interface VisibilityPort { canSee(caller: Caller, document: DocumentRow): boolean | Promise<boolean> }

/** The documents the platform treats as usable: queued, in processing, waiting for review or completed. One that is only uploaded, failed or in quarantine is never shown. (A stand-in for "published" until the publishing module exists; it is Suggested for KCHSL.) */
export const VISIBLE_STATUSES: ReadonlySet<string> = new Set(['Queued', 'Processing', 'Needs Review', 'Completed']);

/** The rule of today: the document is of the caller's own tenant, is usable and is not deleted or being deleted. */
export class TenantVisibility implements VisibilityPort {
  canSee(caller: Caller, d: DocumentRow): boolean {
    return d.tenantId === caller.tenantId && VISIBLE_STATUSES.has(String(d.status)) && !String(d.lifecycleState ?? '').startsWith('deleted');
  }
}
