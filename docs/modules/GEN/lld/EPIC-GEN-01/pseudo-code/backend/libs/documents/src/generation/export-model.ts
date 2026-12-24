/**
 * @file    export-model.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The content of an export. In plain words: the sections of a document (number, title, text, the page they come from) with the document number and the version they were made from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/export-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-02
 */


/** One section of a document as it is exported; `page` is the page of the original file it comes from, or null when none is known. */
import type { DetectedTable } from '../tables/table-detection';

export interface ExportNode { id: string; parentId: string | null; level: number; order: number; number: string | null; title: string | null; text: string; page: number | null }
/** What an export is made from: the document, its version, the review revision (null when no review exists) and where the sections came from. */
/** A part of the document that an Office file cannot hold faithfully, with its place and the reason. */
export interface Unconverted { part: string; id: string | null; page: number | null; reason: string }
export interface ExportContent { documentId: string; title: string; version: number; revision: number | null; source: 'review' | 'structure'; approved: boolean; nodes: ExportNode[]; tables?: DetectedTable[]; unconverted?: Unconverted[] }
export interface ExportFile { bytes: Buffer; contentType: string; extension: string }
