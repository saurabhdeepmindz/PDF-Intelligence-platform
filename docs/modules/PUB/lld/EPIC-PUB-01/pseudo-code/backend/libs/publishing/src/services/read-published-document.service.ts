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


import type { Caller } from '@pdf/tenancy';
import type { Controls } from '../repositories/download-export-controls';
import type { PublishedGate } from './published-gate';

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
    private readonly gate: PublishedGate,
    private readonly content: PublishedContent,
    private readonly controls: { of(tenantId: string, documentId: string): Promise<Controls> },
    private readonly theme: ThemeSource,
  ) {}

  /** @contract API-REV-14 @ac AC-PUB-10, AC-PUB-11, AC-PUB-12, AC-PUB-13, AC-PUB-14 */
  async readPublished(caller: Caller, params: unknown, query: unknown): Promise<PublishedAnswer> {
    const live = await this.gate.open(caller, params, query, 'publication.read_refused');
    const found = await this.content.find(caller.tenantId, live.documentId);
    if (!found || found.status !== 'approved' || found.version !== live.version || found.revision !== live.revision) throw new Error('NOT_FOUND');
    return { documentId: live.documentId, title: found.title, version: found.version, revision: found.revision, publishedAt: live.publishedAt, nodes: found.nodes, controls: await this.controls.of(caller.tenantId, live.documentId), theme: await this.theme.of(caller.tenantId) };
  }
}
