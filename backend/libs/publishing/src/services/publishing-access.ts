/**
 * @file    publishing-access.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * What every publishing operation needs first. In plain words: who may work on publications, how the document of the path is found for the caller's own tenant, and how a refusal is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/publishing-access.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-001-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';

/** The roles that may publish: the platform and tenant roles that work on the content (the right publish:publish is checked by the guard). */
export const PUBLISH_ROLES: ReadonlySet<string> = new Set(['A1', 'A2', 'A4', 'A5', 'A6']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RECORDED = new Set(['VALIDATION_FAILED', 'NOT_FOUND', 'NOT_APPROVED']);

/** What the review of a document says about it (the module of the review gives it through this port). */
export interface PublishableDocument { documentId: string; version: number; revision: number; status: string }
export interface PublishableSource { find(tenantId: string, documentId: string): Promise<PublishableDocument | undefined> }

/** The document of the path (the identifier of the review is the one of the document) when it is the caller's own and has a review; anything else is not found. */
export async function ownDocument(source: PublishableSource, caller: Caller, params: unknown): Promise<PublishableDocument> {
  const id = (params as Record<string, unknown> | undefined)?.review_id;
  const doc = typeof id === 'string' && UUID.test(id) ? await source.find(caller.tenantId, id.toLowerCase()) : undefined;
  if (!doc) throw new Error('NOT_FOUND');
  return doc;
}

/** Runs an operation for a caller whose role may publish; a refusal is written to the audit trail with its code and nothing else. */
export async function refusing<T>(audit: AuditPort, caller: Caller, run: () => Promise<T>): Promise<T> {
  if (!PUBLISH_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
  try {
    return await run();
  } catch (e) {
    const code = (e as Error).message;
    if (RECORDED.has(code)) await audit.write({ actorId: caller.userId, action: 'publication.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
    throw e;
  }
}
