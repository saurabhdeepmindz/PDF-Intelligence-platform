/**
 * @file    download-export-controls.dto.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The answer shape of the controls routes. In plain words: what a read or a change of the controls returns.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/dtos/publishing/download-export-controls.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-006
 * @ac       AC-PUB-23, AC-PUB-24, AC-PUB-25, AC-PUB-26, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-16, API-REV-17
 * @subtask  ST-PUB01-006-BE-04
 */


import type { ControlsAnswer } from '@pdf/publishing';

export const DownloadExportControlsDto = {
  /** The controls of a document: download, print and copy (true is allowed), who set them and when, and whether this call changed anything. */
  toControls(a: ControlsAnswer): Record<string, unknown> {
    return { id: a.documentId, document_id: a.documentId, download: a.download, print: a.print, copy: a.copy, set_by: a.setBy, set_at: a.setAt ? a.setAt.toISOString() : null, changed: a.changed };
  },
};
