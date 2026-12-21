/**
 * @file    contract.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The store of built structures. In plain words: every build of the structure of a document is kept as a numbered version with who asked, the range, the profile and the model, so versions can be compared or restored later.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-009
 * @ac       AC-STR-33, AC-STR-34, AC-STR-35, AC-STR-36
 * @contract API-CNT-07
 * @subtask  ST-STR01-009-BE-03
 */


import type { CanonicalDocument } from '../../structuring/canonical-output';
import type { Validation } from '../../structuring/output-validation';
import type { Scope } from '../../structuring/regeneration';
import type { Review } from '../../structuring/review-flags';

export interface StructureResult { document: CanonicalDocument; validation: Validation; review: Review }
export interface StructureVersionRow { tenantId: string; documentId: string; docVersion: number; number: number; scope: Scope; profile: string | null; model: string; requestedBy: string; operationId: string; result: StructureResult; createdAt: Date }
export type NewStructureVersion = Omit<StructureVersionRow, 'number' | 'createdAt'>;

export interface StructureVersionsRepository {
  /** Keeps a build as the next number of this version of the document; the earlier builds stay. */
  save(row: NewStructureVersion): Promise<StructureVersionRow>;
  /** The newest build of this version of the tenant's document; undefined when there is none. */
  latest(tenantId: string, documentId: string, docVersion: number): Promise<StructureVersionRow | undefined>;
  /** One numbered build; another tenant's document answers nothing. */
  find(tenantId: string, documentId: string, docVersion: number, number: number): Promise<StructureVersionRow | undefined>;
}
