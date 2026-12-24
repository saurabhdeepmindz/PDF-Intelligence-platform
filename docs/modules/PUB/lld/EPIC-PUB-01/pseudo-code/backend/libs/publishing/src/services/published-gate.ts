/**
 * @file    published-gate.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The checks before a reader gets a published document. In plain words: the document must be published now and the reader must be in its audience; the same checks serve the read of the sections and the download of the file.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/published-gate.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-003
 * @ac       AC-PUB-10, AC-PUB-11, AC-PUB-12, AC-PUB-13, AC-PUB-14, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-14
 * @subtask  ST-PUB01-003-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { PublicationsRepository } from '../repositories/publish-unpublish';
import type { ScheduleRepository } from '../repositories/scheduled-publishing-expiry';
import type { Reader } from '../audience-policy';
import { viewerQuery } from '../viewer-query';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** What is published now for a document: the version and the revision of the approved review. */
export interface LivePublication { documentId: string; version: number; revision: number; publishedAt: Date | null; reader: Reader }

/**
 * PublishedGate
 * Holds the checks every reader of a published document goes through.
 * In plain words: the document of the path must be published now (not taken off, not expired, even before the scheduled job has marked the expiry) and the reader must be in its audience; a refusal is recorded with counts only, never names. Everything is read again for each request.
 *
 * @rtm      epic EPIC-PUB-01; stories US-PUB01-003, US-PUB01-004; contracts API-REV-14, API-REV-15
 * @story    US-PUB01-003
 * @contract API-REV-14, API-REV-15
 * @owasp   A01 AC-SEC-PUB-01
 * @owasp   A03 AC-SEC-PUB-02
 * @owasp   A09 AC-SEC-PUB-04
 */
export class PublishedGate {
  constructor(
    private readonly publications: PublicationsRepository,
    private readonly schedules: ScheduleRepository,
    private readonly audiences: { mayOpen(tenantId: string, documentId: string, reader: Reader): Promise<boolean> },
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** The publication a reader may open, or an error: NOT_FOUND (also for another tenant), VALIDATION_FAILED (the query), FORBIDDEN (outside the audience, recorded as `refusedAction`). */
  async open(caller: Caller, params: unknown, query: unknown, refusedAction: string): Promise<LivePublication> {
    if (!caller.tenantId) throw new Error('FORBIDDEN');
    const id = (params as Record<string, unknown> | undefined)?.document_id;
    if (typeof id !== 'string' || !UUID.test(id)) throw new Error('NOT_FOUND');
    const documentId = id.toLowerCase();
    const reader = viewerQuery(query);
    if (Array.isArray(reader)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: reader });
    const p = await this.publications.find(caller.tenantId, documentId);
    if (!p || p.status !== 'published' || p.version === null || p.revision === null) throw new Error('NOT_FOUND');
    const s = await this.schedules.find(caller.tenantId, documentId);
    if (s?.expireAt && s.expireAt.getTime() <= this.now().getTime()) throw new Error('NOT_FOUND');
    if (!(await this.audiences.mayOpen(caller.tenantId, documentId, reader))) {
      await this.audit.write({ actorId: caller.userId, action: refusedAction, tenantId: caller.tenantId, result: 'refused', targetId: documentId, detail: { code: 'FORBIDDEN', roles: reader.roles.length, groups: reader.groups.length } });
      throw new Error('FORBIDDEN');
    }
    return { documentId, version: p.version, revision: p.revision, publishedAt: p.publishedAt, reader };
  }
}
