/**
 * @file    contract.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The store of what the structuring learned. In plain words: lessons belong to one tenant and one kind of document (or all); a later correction of the same text replaces the lesson and counts one more time.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-011
 * @ac       AC-STR-41, AC-STR-42, AC-STR-43, AC-STR-44
 * @contract none
 * @subtask  ST-STR01-011-BE-03
 */


export interface StructureLessonRow { id: string; tenantId: string; docType: string; key: string; verdict: 'heading' | 'content'; level: number; times: number; createdBy: string; createdAt: Date; updatedAt: Date }
export type NewStructureLesson = Pick<StructureLessonRow, 'tenantId' | 'docType' | 'key' | 'verdict' | 'level' | 'createdBy'>;

export interface StructureLessonsRepository {
  /** Keeps the lesson, or replaces the one for the same tenant, kind of document and text shape and counts it again. */
  learn(row: NewStructureLesson): Promise<StructureLessonRow>;
  /** Every lesson of the tenant. */
  list(tenantId: string): Promise<StructureLessonRow[]>;
  /** The tenant's lessons for this kind of document and the general ones (kind of document empty). */
  forDocType(tenantId: string, docType: string | null): Promise<StructureLessonRow[]>;
  /** Removes one lesson of the tenant; false when it is not the tenant's or does not exist. */
  remove(tenantId: string, id: string): Promise<boolean>;
  /** Removes every lesson of the tenant and says how many there were. */
  removeAll(tenantId: string): Promise<number>;
}
