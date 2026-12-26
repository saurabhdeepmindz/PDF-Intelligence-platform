/**
 * @file    feedback-document-source.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Gives feedback the documents of the platform. In plain words: reads a document of the tenant with its sections and the text of its blocks, for the feedback library.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/documents/src/services/feedback-document-source.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-002
 * @ac       AC-FBK-03
 * @contract API-FBK-01
 * @subtask  ST-FBK01-002-BE-06
 */


import type { Caller } from '@pdf/tenancy';
import { textBlocks } from '../redaction/redaction-apply';
import { unusable } from '../operations/merge-split-rules';
import type { DocumentRow } from '../repositories/single-file-upload';
import type { StructureAnswer } from './structured-output.service';

/** A document as feedback needs it (the same shape as the feedback library asks for, so the two libraries do not import each other). */
export interface FeedbackSourceDocument { id: string; title: string; version: number; published: boolean; sections: Array<{ id: string; parentId: string | null }>; blocks: Array<{ blockId: string; sectionId: string; page: number; text: string }> }

/**
 * Gives feedback the documents of the platform. In plain words: the document of the caller's own tenant that can be used, with its version now, its sections and the text of its blocks, and whether it is published.
 */
export function feedbackDocumentSource(
  documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
  structure: { getContentStructure(caller: Caller, params: unknown, query: unknown): Promise<StructureAnswer> },
  isPublished: (tenantId: string, documentId: string) => Promise<boolean>,
): { read(caller: Caller, documentId: string): Promise<FeedbackSourceDocument | undefined> } {
  return {
    async read(caller, documentId) {
      const d = await documents.find(caller.tenantId, documentId);
      if (!d || d.tenantId !== caller.tenantId || unusable(d.status)) return undefined;
      const built = (await structure.getContentStructure(caller, { document_id: d.id }, {})).document;
      return {
        id: d.id, title: d.title, version: built.document.version, published: await isPublished(caller.tenantId, d.id),
        sections: built.sections.map((s) => ({ id: s.sectionId, parentId: s.parentId })),
        blocks: built.sections.flatMap((s) => textBlocks([s]).map((b) => ({ ...b, sectionId: s.sectionId }))),
      };
    },
  };
}
