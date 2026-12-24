/**
 * @file    export-content.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Gives the content to export. In plain words: the sections of a document that a reviewer approved or edited when a review exists (removed sections left out), otherwise the sections the platform found.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/export-content.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-02
 */


import type { Caller } from '@pdf/tenancy';
import type { DocumentRow } from '../repositories/single-file-upload';
import type { ReviewsRepository } from '../repositories/document-reviews';
import type { StructureAnswer } from '../services/structured-output.service';
import { draftOf } from '../review/draft';
import type { ReviewNode } from '../review/draft';
import type { DetectedTable } from '../tables/table-detection';
import type { ExportContent, ExportNode } from './export-model';
import type { ExportFormat } from './export-request';
import { OFFICE_FORMATS, unconvertedOf } from './office-tables';
import type { Picture } from './office-tables';

const nodeOf = (n: ReviewNode): ExportNode => ({ id: n.id, parentId: n.parentId, level: n.level, order: n.order, number: n.number, title: n.title, text: n.text, page: n.source ? n.source.page : null });

/** Where the tables and the pictures of a document come from, for the Office files. */
export interface OfficeParts {
  tables(caller: Caller, documentId: string): Promise<DetectedTable[]>;
  pictures(caller: Caller, documentId: string): Promise<Picture[]>;
}

export class ExportContentSource {
  constructor(
    private readonly reviews: Pick<ReviewsRepository, 'find'>,
    private readonly structure: { getContentStructure(caller: Caller, params: unknown, query: unknown): Promise<StructureAnswer> },
    private readonly parts?: OfficeParts,
  ) {}

  /** The sections of the document: from its review when there is one, otherwise from its structure. */
  async of(caller: Caller, doc: DocumentRow, format?: ExportFormat): Promise<ExportContent> {
    const base = await this.sections(caller, doc);
    if (!format || !OFFICE_FORMATS.includes(format) || !this.parts) return base;
    return { ...base, ...(await this.office(caller, doc.id, format)) };
  }

  /** The tables and the list of what the file cannot hold; a part that cannot be read is named, not hidden. */
  private async office(caller: Caller, id: string, format: ExportFormat): Promise<Pick<ExportContent, 'tables' | 'unconverted'>> {
    const parts = this.parts as OfficeParts;
    let tables: DetectedTable[] = [];
    let pictures: Picture[] = [];
    let tablesRead = true;
    let picturesRead = true;
    try { tables = await parts.tables(caller, id); } catch { tablesRead = false; }
    try { pictures = await parts.pictures(caller, id); } catch { picturesRead = false; }
    return { tables, unconverted: unconvertedOf(format, tables, pictures, tablesRead, picturesRead) };
  }

  private async sections(caller: Caller, doc: DocumentRow): Promise<ExportContent> {
    const review = await this.reviews.find(caller.tenantId, doc.id);
    if (review) return { documentId: doc.id, title: doc.title, version: review.version, revision: review.revision, source: 'review', approved: review.status === 'approved', nodes: review.nodes.filter((n) => !n.removed).map(nodeOf) };
    const built = await this.structure.getContentStructure(caller, { document_id: doc.id }, {});
    return { documentId: doc.id, title: doc.title, version: doc.version, revision: null, source: 'structure', approved: false, nodes: draftOf(built.document, built.review.threshold).nodes.map(nodeOf) };
  }
}
