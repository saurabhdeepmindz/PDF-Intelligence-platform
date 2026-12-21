/**
 * @file    contract.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The store of the text-recognition engines. In plain words: engines are listed by name, changed, tested and one offline engine is made the default in one step.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/repositories/pluggable-ocr-engines/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-008
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @subtask  ST-OCR01-008-BE-03
 */


import type { EngineKind } from '../../ocr/engine-rules';

export interface EngineRow {
  id: string; code: string; kind: EngineKind; name: string; settings: Record<string, unknown>; secretSealed?: string; enabled: boolean; isDefault: boolean;
  lastTest?: { ok: boolean; message: string; at: Date }; createdAt: Date; updatedAt: Date;
}
export interface EnginePatch { name?: string; settings?: Record<string, unknown>; secretSealed?: string; enabled?: boolean; clearTest: boolean }

export interface PluggableOcrEnginesRepository {
  /** A page ordered by name, after the given name and identifier. */
  list(limit: number, after?: { name: string; id: string }): Promise<{ items: EngineRow[]; nextCursor?: { name: string; id: string } }>;
  /** Every engine, for choosing one. */
  all(): Promise<EngineRow[]>;
  find(id: string): Promise<EngineRow | undefined>;
  /** Applies the patch; undefined when the engine is gone; ENGINE_NAME_TAKEN when another engine has the name. */
  update(id: string, patch: EnginePatch): Promise<EngineRow | undefined>;
  setTest(id: string, ok: boolean, message: string, at: Date): Promise<void>;
  /** Makes this engine the default and every other one not, in one step. */
  makeDefault(id: string): Promise<EngineRow | undefined>;
}
