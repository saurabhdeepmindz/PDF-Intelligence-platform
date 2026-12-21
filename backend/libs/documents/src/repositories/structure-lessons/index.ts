/**
 * @file    index.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The public face of the store of lessons.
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


export * from './contract';
export { PrismaStructureLessonsRepository } from './database';
