/**
 * @file    pluggable-ocr-engines.dto.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The answer shapes of the engine routes (names in snake_case, as the contract says). A key is never shown, only whether one is held.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-008
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @subtask  ST-OCR01-008-BE-01
 */


import type { EngineTested, EngineView } from '@pdf/documents';

export class PluggableOcrEnginesDto {
  static toEngine(v: EngineView): Record<string, unknown> {
    return {
      engine_id: v.id, code: v.code, kind: v.kind, name: v.name, settings: v.settings, has_secret: v.hasSecret, enabled: v.enabled, default: v.isDefault, connector_built: v.connectorBuilt,
      last_test: v.lastTest ? { ok: v.lastTest.ok, message: v.lastTest.message, at: v.lastTest.at.toISOString() } : null, updated_at: v.updatedAt.toISOString(),
    };
  }

  static toTested(t: EngineTested): Record<string, unknown> {
    return { engine_id: t.engineId, ok: t.ok, message: t.message, checked_at: t.checkedAt.toISOString(), took_ms: t.tookMs };
  }
}
