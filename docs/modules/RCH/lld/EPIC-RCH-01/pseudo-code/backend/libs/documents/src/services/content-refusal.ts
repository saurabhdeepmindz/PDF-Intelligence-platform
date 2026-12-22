/**
 * @file    content-refusal.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Refusal record of the content routes. In plain words: when a request is refused after the document has been found (a wrong page range, a picture or table that is not there, labels that are not allowed), the refusal is written to the audit trail for the caller's tenant, with the code and the operation but never any document text, as the text route already does for the refusals it finds first.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/services/content-refusal.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-008
 * @ac       AC-SEC-RCH-04
 * @contract API-CNT-03, API-CNT-04, API-CNT-05
 * @subtask  ST-RCH01-008-IN-01
 */


import type { AuditPort, Caller } from '@pdf/tenancy';

const RECORDED = new Set(['VALIDATION_FAILED', 'NOT_FOUND']);

/** Runs the part of a request that comes after the document was found; a refusal that comes out of it is recorded (code and operation only) and thrown again as it was. */
export async function refusing<T>(audit: Pick<AuditPort, 'write'> | undefined, caller: Caller, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    const code = (e as Error).message;
    if (audit && RECORDED.has(code)) await audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: 'content' } });
    throw e;
  }
}
