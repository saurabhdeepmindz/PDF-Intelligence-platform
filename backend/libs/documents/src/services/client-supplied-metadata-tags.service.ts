/**
 * @file    client-supplied-metadata-tags.service.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Rules of a change to a document. In plain words: a tenant changes the title, description, tags, metadata, reference or owner of its own document; a repeat has one effect and each change is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/services/client-supplied-metadata-tags.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-006
 * @ac       AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-08
 * @subtask  ST-ING01-006-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import { METADATA_RULES, checkUpdate } from '../metadata-rules';
import type { ClientSuppliedMetadataTagsRepository } from '../repositories/client-supplied-metadata-tags';
import type { DocumentRow } from '../repositories/single-file-upload';

const ROLES = new Set(['A1', 'A2', 'A4']);

/**
 * ClientSuppliedMetadataTagsService
 * Holds the business rules of the story.
 * In plain words: only the tenant that owns a document changes it; metadata is merged key by key; every change names the fields it touched in the audit trail.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-006; contracts API-DOC-08
 * @story    US-ING01-006
 * @contract API-DOC-08
 * @ac       AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @owasp   A01 AC-SEC-ING-01
 * @owasp   A03 AC-SEC-ING-02
 * @owasp   A09 AC-SEC-ING-04
 */
export class ClientSuppliedMetadataTagsService {
  constructor(private readonly repo: ClientSuppliedMetadataTagsRepository, private readonly validator: RequestValidator, private readonly audit: AuditPort, private readonly idempotency: IdempotencyPort) {}

  /** @contract API-DOC-08 @ac AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28 */
  async updateDocumentMetadata(caller: Caller, params: unknown, input: unknown, key?: string): Promise<DocumentRow> {
    if (!ROLES.has(caller.role)) await this.refuse(caller, 'FORBIDDEN');
    const p = await this.checked(caller, () => this.validator.validate(METADATA_RULES.path, params) as { document_id: string });
    const run = async (): Promise<DocumentRow> => {
      const current = await this.repo.find(caller.tenantId, p.document_id);
      if (!current) return this.refuse(caller, 'NOT_FOUND', p.document_id);
      const change = await this.checked(caller, () => checkUpdate(input, current.metadata), p.document_id);
      const row = await this.repo.update(caller.tenantId, p.document_id, change.patch);
      if (!row) return this.refuse(caller, 'NOT_FOUND', p.document_id);
      await this.audit.write({ actorId: caller.userId, action: 'document.metadata_changed', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { fields: change.changed } });
      return row;
    };
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:doc-meta:${p.document_id}:${key}`, run) : run();
  }

  private async refuse(caller: Caller, code: string, targetId?: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', ...(targetId ? { targetId } : {}), detail: { code } });
    throw new Error(code);
  }

  private async checked<T>(caller: Caller, check: () => T | Promise<T>, targetId?: string): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', ...(targetId ? { targetId } : {}), detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }
}
