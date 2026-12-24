/**
 * @file    publish-unpublish.service.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Publishes an approved document or takes it off publication. In plain words: only a review that has completed all its approvals can be published; one version is published at a time; who did it and when is kept.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/publish-unpublish.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-001-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { PublicationRow, PublicationsRepository } from '../repositories/publish-unpublish';
import { publicationRequest } from '../publication-request';

/** The roles that may publish: the platform and tenant roles that work on the content (the right publish:publish is checked by the guard). */
export const PUBLISH_ROLES: ReadonlySet<string> = new Set(['A1', 'A2', 'A4', 'A5', 'A6']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RECORDED = new Set(['VALIDATION_FAILED', 'NOT_FOUND', 'NOT_APPROVED']);

/** What the review of a document says about it (the module of the review gives it through this port). */
export interface PublishableDocument { documentId: string; version: number; revision: number; status: string }
export interface PublishableSource { find(tenantId: string, documentId: string): Promise<PublishableDocument | undefined> }
export interface PublicationAnswer { documentId: string; status: 'published' | 'unpublished'; version: number | null; revision: number | null; note: string | null; publishedBy: string | null; publishedAt: Date | null; unpublishedBy: string | null; unpublishedAt: Date | null; changed: boolean }

const answerOf = (r: PublicationRow, changed: boolean): PublicationAnswer => ({ documentId: r.documentId, status: r.status, version: r.version, revision: r.revision, note: r.note, publishedBy: r.publishedBy, publishedAt: r.publishedAt, unpublishedBy: r.unpublishedBy, unpublishedAt: r.unpublishedAt, changed });

/**
 * PublishUnpublishService
 * Holds the business rules of the story.
 * In plain words: a publisher of the caller's own tenant publishes the approved review of a document (one version at a time, a new one replaces the old) or takes it off publication; both are recorded with who and when; a repeat changes nothing.
 *
 * @rtm      epic EPIC-PUB-01; stories US-PUB01-001; contracts API-REV-09, API-REV-10
 * @story    US-PUB01-001
 * @contract API-REV-09, API-REV-10
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05
 * @owasp   A01 AC-SEC-PUB-01
 * @owasp   A03 AC-SEC-PUB-02
 * @owasp   A09 AC-SEC-PUB-04
 */
export class PublishUnpublishService {
  constructor(
    private readonly source: PublishableSource,
    private readonly publications: PublicationsRepository,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-REV-09 @ac AC-PUB-01, AC-PUB-03, AC-PUB-04, AC-PUB-05 */
  async publishDocument(caller: Caller, params: unknown, input: unknown): Promise<PublicationAnswer> {
    return this.refusing(caller, async () => {
      const doc = await this.own(caller, params);
      const q = publicationRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      if (doc.status !== 'approved') throw Object.assign(new Error('NOT_APPROVED'), { hint: 'Only a review that has completed all its approvals can be published.' });
      const had = await this.publications.find(caller.tenantId, doc.documentId);
      if (had && had.status === 'published' && had.version === doc.version && had.revision === doc.revision) return answerOf(had, false);
      const replaced = !!had && had.status === 'published';
      const at = this.now();
      const row = await this.publications.save({ tenantId: caller.tenantId, documentId: doc.documentId, status: 'published', version: doc.version, revision: doc.revision, note: q.note, publishedBy: caller.userId, publishedAt: at, unpublishedBy: had?.unpublishedBy ?? null, unpublishedAt: had?.unpublishedAt ?? null });
      await this.audit.write({ actorId: caller.userId, action: 'publication.published', tenantId: caller.tenantId, result: 'success', targetId: doc.documentId, detail: { version: doc.version, revision: doc.revision, replaced, note_length: (q.note ?? '').length } });
      return answerOf(row, true);
    });
  }

  /** @contract API-REV-10 @ac AC-PUB-02, AC-PUB-04 */
  async unpublishDocument(caller: Caller, params: unknown, input: unknown): Promise<PublicationAnswer> {
    return this.refusing(caller, async () => {
      const doc = await this.own(caller, params);
      const q = publicationRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      const had = await this.publications.find(caller.tenantId, doc.documentId);
      if (!had) return { documentId: doc.documentId, status: 'unpublished', version: null, revision: null, note: null, publishedBy: null, publishedAt: null, unpublishedBy: null, unpublishedAt: null, changed: false };
      if (had.status !== 'published') return answerOf(had, false);
      const row = await this.publications.save({ tenantId: caller.tenantId, documentId: doc.documentId, status: 'unpublished', version: had.version, revision: had.revision, note: q.note, publishedBy: had.publishedBy, publishedAt: had.publishedAt, unpublishedBy: caller.userId, unpublishedAt: this.now() });
      await this.audit.write({ actorId: caller.userId, action: 'publication.unpublished', tenantId: caller.tenantId, result: 'success', targetId: doc.documentId, detail: { version: had.version, revision: had.revision, note_length: (q.note ?? '').length } });
      return answerOf(row, true);
    });
  }

  /** The document of the path (the identifier of the review is the one of the document) when it is the caller's own and has a review; anything else is not found. */
  private async own(caller: Caller, params: unknown): Promise<PublishableDocument> {
    const id = (params as Record<string, unknown> | undefined)?.review_id;
    const doc = typeof id === 'string' && UUID.test(id) ? await this.source.find(caller.tenantId, id.toLowerCase()) : undefined;
    if (!doc) throw new Error('NOT_FOUND');
    return doc;
  }

  private async refusing<T>(caller: Caller, run: () => Promise<T>): Promise<T> {
    if (!PUBLISH_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    try {
      return await run();
    } catch (e) {
      const code = (e as Error).message;
      if (RECORDED.has(code)) await this.audit.write({ actorId: caller.userId, action: 'publication.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
      throw e;
    }
  }
}
