/**
 * @file    download-export-controls.service.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Reads and sets what a reader may do with a published document. In plain words: download, print and copy are allowed or blocked for each document; a blocked action is refused by the platform, not only hidden by the viewer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/download-export-controls.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-006
 * @ac       AC-PUB-23, AC-PUB-24, AC-PUB-25, AC-PUB-26, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-16, API-REV-17
 * @subtask  ST-PUB01-006-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { Controls, ControlsRepository, ControlsRow } from '../repositories/download-export-controls';
import { ALLOW_ALL } from '../repositories/download-export-controls';
import { controlsRequest } from '../controls-request';
import { ownDocument, refusing } from './publishing-access';
import type { PublishableSource } from './publishing-access';

export interface ControlsAnswer extends Controls { documentId: string; setBy: string | null; setAt: Date | null; changed: boolean }
const answerOf = (documentId: string, r: ControlsRow | undefined, changed: boolean): ControlsAnswer => ({ documentId, download: r?.download ?? true, print: r?.print ?? true, copy: r?.copy ?? true, setBy: r?.setBy ?? null, setAt: r?.setAt ?? null, changed });

/**
 * DownloadExportControlsService
 * Holds the business rules of the story.
 * In plain words: a publisher of the caller's own tenant allows or blocks download, print and copy for a document; everything is allowed until it is blocked; the platform reads the controls again at every request (`of`), so a block counts at once and a hidden button is not the only protection.
 *
 * @rtm      epic EPIC-PUB-01; stories US-PUB01-006; contracts API-REV-16, API-REV-17
 * @story    US-PUB01-006
 * @contract API-REV-16, API-REV-17
 * @ac       AC-PUB-23, AC-PUB-24, AC-PUB-25, AC-PUB-26
 * @owasp   A01 AC-SEC-PUB-01
 * @owasp   A03 AC-SEC-PUB-02
 * @owasp   A09 AC-SEC-PUB-04
 */
export class DownloadExportControlsService {
  constructor(
    private readonly source: PublishableSource,
    private readonly controls: ControlsRepository,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-REV-16 @ac AC-PUB-23 */
  getControls(caller: Caller, params: unknown): Promise<ControlsAnswer> {
    return refusing(this.audit, caller, async () => {
      const doc = await ownDocument(this.source, caller, params);
      return answerOf(doc.documentId, await this.controls.find(caller.tenantId, doc.documentId), false);
    });
  }

  /** @contract API-REV-17 @ac AC-PUB-23 */
  setControls(caller: Caller, params: unknown, input: unknown): Promise<ControlsAnswer> {
    return refusing(this.audit, caller, async () => {
      const doc = await ownDocument(this.source, caller, params);
      const q = controlsRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      const had = await this.controls.find(caller.tenantId, doc.documentId);
      const before: Controls = had ?? ALLOW_ALL;
      const next: Controls = { download: q.download ?? before.download, print: q.print ?? before.print, copy: q.copy ?? before.copy };
      if (next.download === before.download && next.print === before.print && next.copy === before.copy) return answerOf(doc.documentId, had, false);
      const row = await this.controls.save({ tenantId: caller.tenantId, documentId: doc.documentId, ...next, setBy: caller.userId, setAt: this.now() });
      await this.audit.write({ actorId: caller.userId, action: 'publication.controls_set', tenantId: caller.tenantId, result: 'success', targetId: doc.documentId, detail: { download: next.download, print: next.print, copy: next.copy } });
      return answerOf(doc.documentId, row, true);
    });
  }

  /** @ac AC-PUB-24 The controls of a document as they are now, read again for each request (everything allowed when none were set). */
  async of(tenantId: string, documentId: string): Promise<Controls> {
    const r = await this.controls.find(tenantId, documentId);
    return r ? { download: r.download, print: r.print, copy: r.copy } : ALLOW_ALL;
  }
}
