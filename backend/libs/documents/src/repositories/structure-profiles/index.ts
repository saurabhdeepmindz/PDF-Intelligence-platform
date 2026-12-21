/**
 * @file    index.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The public face of the store of document type profiles.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-010
 * @ac       AC-STR-37, AC-STR-38, AC-STR-39, AC-STR-40
 * @contract none
 * @subtask  ST-STR01-010-BE-03
 */


export * from './contract';
export { PrismaStructureProfilesRepository } from './database';
