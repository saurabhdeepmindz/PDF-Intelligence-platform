/**
 * @file    contract.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The shape of the store of comparisons. In plain words: keep the result of comparing two versions of a document and find it again, only for the tenant that asked.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/repositories/document-comparisons/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-CMP-04
 * @contract none
 * @subtask  ST-CMP01-001-BE-03
 */


import type { Segment } from '../../compare/diff';
import type { Change } from '../../compare/compare-units';
import type { SectionPair } from '../../compare/match-sections';
import type { CarriedFeedback } from '../../compare/carry-forward';
import type { Visual } from '../../compare/visual';
import type { Statement } from '../../compare/summary-model';

export interface SectionStats { added: number; removed: number; changed: number; unchanged: number; moved: number; renumbered: number; needsReview: number }
export interface ComparisonStats { added: number; deleted: number; changed: number; unchanged: number; identical: boolean; pagesFrom: number; pagesTo: number; structured: { from: boolean; to: boolean }; sections: SectionStats }
/** The summary of the changes. It is machine-written until a person approves it; `dropped` counts the statements that the platform left out because nothing in the comparison supports them. */
export interface StoredSummary { status: 'machine_written' | 'approved'; model: string; generatedAt: string; approvedBy: string | null; approvedAt: string | null; statements: Statement[]; dropped: number; note: string | null }
export interface ComparisonRow { id: string; tenantId: string; documentId: string; fromVersion: number; toVersion: number; options: { ignoreWhitespace: boolean; ignoreCase: boolean }; stats: ComparisonStats; changes: Change[]; sections: SectionPair[]; summary: StoredSummary | null; carried: CarriedFeedback[]; visual: Visual | null; createdBy: string; createdAt: Date }
export type NewComparison = Omit<ComparisonRow, 'id' | 'createdAt'>;
export type { Change, Segment, SectionPair };

export interface ComparisonsRepository {
  save(row: NewComparison): Promise<ComparisonRow>;
  /** The comparison of this tenant and this document, or nothing (also when it belongs to another tenant or document). */
  find(tenantId: string, documentId: string, id: string): Promise<ComparisonRow | undefined>;
}
