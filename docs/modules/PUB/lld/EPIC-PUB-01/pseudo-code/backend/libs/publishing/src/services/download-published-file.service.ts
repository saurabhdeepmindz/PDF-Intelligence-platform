/**
 * @file    download-published-file.service.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Gives a reader the original file of a published document. In plain words: the PDF as it was uploaded is given only when download is allowed for the document; a blocked download is refused by the platform and every download is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/download-published-file.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-004
 * @ac       AC-PUB-15, AC-PUB-16, AC-PUB-17, AC-PUB-18, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-15
 * @subtask  ST-PUB01-004-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { Controls } from '../repositories/download-export-controls';
import type { PublishedGate } from './published-gate';

/** The original file of a published document, as the module of the documents gives it through this port. */
export interface PublishedFile { status: string; version: number; revision: number; name: string; contentType: string; read(): Promise<Buffer> }
export interface PublishedFileSource { find(tenantId: string, documentId: string): Promise<PublishedFile | undefined> }
export interface FileAnswer { documentId: string; name: string; contentType: string; bytes: Buffer }

/**
 * DownloadPublishedFileService
 * Holds the business rules of the story.
 * In plain words: gives a reader the original PDF of a document published now, unless the publisher blocked download; the block is made here, not only by hiding a button; every file given is recorded with who, which document and when (never the file or its name).
 *
 * @rtm      epic EPIC-PUB-01; stories US-PUB01-004; contracts API-REV-15
 * @story    US-PUB01-004
 * @contract API-REV-15
 * @ac       AC-PUB-15, AC-PUB-16, AC-PUB-17, AC-PUB-18
 * @owasp   A01 AC-SEC-PUB-01
 * @owasp   A03 AC-SEC-PUB-02
 * @owasp   A09 AC-SEC-PUB-04
 */
export class DownloadPublishedFileService {
  constructor(
    private readonly gate: PublishedGate,
    private readonly files: PublishedFileSource,
    private readonly controls: { of(tenantId: string, documentId: string): Promise<Controls> },
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-REV-15 @ac AC-PUB-15, AC-PUB-16, AC-PUB-17, AC-PUB-18 */
  async downloadFile(caller: Caller, params: unknown, query: unknown): Promise<FileAnswer> {
    const live = await this.gate.open(caller, params, query, 'publication.download_refused');
    if (!(await this.controls.of(caller.tenantId, live.documentId)).download) {
      await this.audit.write({ actorId: caller.userId, action: 'publication.download_refused', tenantId: caller.tenantId, result: 'refused', targetId: live.documentId, detail: { code: 'DOWNLOAD_BLOCKED' } });
      throw new Error('DOWNLOAD_BLOCKED');
    }
    const file = await this.files.find(caller.tenantId, live.documentId);
    if (!file || file.status !== 'approved' || file.version !== live.version || file.revision !== live.revision) throw new Error('NOT_FOUND');
    const bytes = await file.read();
    await this.audit.write({ actorId: caller.userId, action: 'publication.downloaded', tenantId: caller.tenantId, result: 'success', targetId: live.documentId, detail: { version: live.version, revision: live.revision, bytes: bytes.length, at: this.now().toISOString() } });
    return { documentId: live.documentId, name: file.name, contentType: file.contentType, bytes };
  }
}
