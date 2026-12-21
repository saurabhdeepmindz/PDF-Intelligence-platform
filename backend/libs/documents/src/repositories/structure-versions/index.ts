/**
 * @file    index.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The public face of the store of built structures.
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


export * from './contract';
export { PrismaStructureVersionsRepository } from './database';
