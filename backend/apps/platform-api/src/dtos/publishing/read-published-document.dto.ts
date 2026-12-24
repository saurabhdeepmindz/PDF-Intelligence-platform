/**
 * @file    read-published-document.dto.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The answer of the read of a published document. In plain words: the sections, what the reader may do and the look of the viewer, in the shape of the contract; nothing internal leaves the server.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/dtos/publishing/read-published-document.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-003
 * @ac       AC-PUB-10, AC-PUB-11, AC-PUB-12, AC-PUB-13, AC-PUB-14, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-14
 * @subtask  ST-PUB01-003-BE-01
 */


import type { PublishedAnswer } from '@pdf/publishing';

export const ReadPublishedDocumentDto = {
  /** A published document: its kept sections in reading order, the controls and the effective theme. */
  toPublished(a: PublishedAnswer): Record<string, unknown> {
    return {
      id: a.documentId, document_id: a.documentId, title: a.title, version: a.version, revision: a.revision,
      published_at: a.publishedAt ? a.publishedAt.toISOString() : null,
      nodes: a.nodes.map((n) => ({ id: n.id, parent_id: n.parentId, level: n.level, order: n.order, number: n.number, title: n.title, text: n.text, page: n.page })),
      controls: { download: a.controls.download, print: a.controls.print, copy: a.controls.copy },
      theme: { text_colour: a.theme.textColour, background_colour: a.theme.backgroundColour, font: a.theme.font, logo_url: a.theme.logoUrl, product_name: a.theme.productName, main_colour: a.theme.mainColour },
    };
  },
};
