/**
 * @file    index.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The entry of the document operations repository: the contract and the database class.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-001
 * @ac       AC-OPS-01, AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract none
 * @subtask  ST-OPS01-001-BE-03
 */


export * from './contract';
export { PrismaDocumentOperationsRepository } from './database';
