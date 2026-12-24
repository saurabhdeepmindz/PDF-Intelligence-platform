/**
 * @file    read-published-document.service.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Gives a reader a published document. In plain words: a reader of the own tenant opens a document that is published now (not taken off, not expired, still the approved version), if the reader is in its audience; the answer holds the sections that were kept, what the reader may do with the document (download, print, copy) and the look chosen for the tenant. Every condition is read again for each request, so a change counts at once.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/read-published-document.service.ts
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
import type { Controls } from '../repositories/download-export-controls';
import type { Reader } from '../audience-policy';
import { viewerQuery } from '../viewer-query';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** One section of a published document. `page` is the page of the original file it comes from, or null. */
export interface ViewerNode { id: string; parentId: string | null; level: number; order: number; number: string | null; title: string | null; text: string; page: number | null }
/** The approved content of a document (the module of the review gives it through this port). */
export interface ApprovedContent { status: string; version: number; revision: number; title: string; nodes: ViewerNode[] }
export interface PublishedContent { find(tenantId: string, documentId: string): Promise<ApprovedContent | undefined> }
/** The look chosen for the tenant (its settings) with the product name. */
export interface ViewerTheme { textColour: string; backgroundColour: string; font: string; logoUrl: string; productName: string; mainColour: string }
export interface ThemeSource { of(tenantId: string): Promise<ViewerTheme> }
export interface PublishedAnswer { documentId: string; title: string; version: number; revision: number; publishedAt: Date | null; nodes: ViewerNode[]; controls: Controls; theme: ViewerTheme }

/**
 * ReadPublishedDocumentService
 * Holds the business rules of the story.
 * In plain words: opens a published document for a reader; an unpublished, expired or changed document is not found, a reader outside the audience is refused and the refusal is recorded (counts only, never names).
 *
 * @rtm      epic EPIC-PUB-01; stories US-PUB01-003; contracts API-REV-14
 * @story    US-PUB01-003
 * @contract API-REV-14
 * @ac       AC-PUB-10, AC-PUB-11, AC-PUB-12, AC-PUB-13, AC-PUB-14
 * @owasp   A01 AC-SEC-PUB-01
 * @owasp   A03 AC-SEC-PUB-02
 * @owasp   A09 AC-SEC-PUB-04
 */
export class ReadPublishedDocumentService {
  constructor(
    private readonly publications: PublicationsRepository,
    private readonly schedules: ScheduleRepository,
    private readonly content: PublishedContent,
    private readonly audiences: { mayOpen(tenantId: string, documentId: string, reader: Reader): Promise<boolean> },
    private readonly controls: { of(tenantId: string, documentId: string): Promise<Controls> },
    private readonly theme: ThemeSource,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-REV-14 @ac AC-PUB-10, AC-PUB-11, AC-PUB-12, AC-PUB-13, AC-PUB-14 */
  async readPublished(caller: Caller, params: unknown, query: unknown): Promise<PublishedAnswer> {
    if (!caller.tenantId) throw new Error('FORBIDDEN');
    const id = (params as Record<string, unknown> | undefined)?.document_id;
    if (typeof id !== 'string' || !UUID.test(id)) throw new Error('NOT_FOUND');
    const documentId = id.toLowerCase();
    const reader = viewerQuery(query);
    if (Array.isArray(reader)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: reader });
    const live = await this.live(caller.tenantId, documentId);
    if (!live) throw new Error('NOT_FOUND');
    if (!(await this.audiences.mayOpen(caller.tenantId, documentId, reader))) {
      await this.audit.write({ actorId: caller.userId, action: 'publication.read_refused', tenantId: caller.tenantId, result: 'refused', targetId: documentId, detail: { code: 'FORBIDDEN', roles: reader.roles.length, groups: reader.groups.length } });
      throw new Error('FORBIDDEN');
    }
    const found = await this.content.find(caller.tenantId, documentId);
    if (!found || found.status !== 'approved' || found.version !== live.version || found.revision !== live.revision) throw new Error('NOT_FOUND');
    return { documentId, title: found.title, version: found.version, revision: found.revision, publishedAt: live.publishedAt, nodes: found.nodes, controls: await this.controls.of(caller.tenantId, documentId), theme: await this.theme.of(caller.tenantId) };
  }

  /** The publication when the document is published now: status published and the expiry moment, if any, not yet reached (an expiry is honoured even before the scheduled job has marked it). */
  private async live(tenantId: string, documentId: string): Promise<{ version: number; revision: number; publishedAt: Date | null } | undefined> {
    const p = await this.publications.find(tenantId, documentId);
    if (!p || p.status !== 'published' || p.version === null || p.revision === null) return undefined;
    const s = await this.schedules.find(tenantId, documentId);
    if (s?.expireAt && s.expireAt.getTime() <= this.now().getTime()) return undefined;
    return { version: p.version, revision: p.revision, publishedAt: p.publishedAt };
  }
}
