/**
 * @file    processing-status-tracking.dto.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The answer shape of the status route. In plain words: status, how far processing has come, a readable reason and the time of every change.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/processing-status-tracking.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-009
 * @ac       AC-ING-38, AC-ING-39, AC-ING-40, AC-ING-41, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-11
 * @subtask  ST-ING01-009-BE-04
 */


import type { DocumentStatusView } from '@pdf/documents';

export class ProcessingStatusTrackingDto {
  static toStatus(s: DocumentStatusView): Record<string, unknown> {
    return {
      document_id: s.documentId, status: s.status, reason: s.reason ?? null, progress_percent: s.progressPercent, steps_done: s.stepsDone, steps_total: s.stepsTotal,
      updated_at: s.updatedAt.toISOString(),
      conformance: s.conformance ? s.conformance.map((c) => ({ standard: c.standard, name: c.name, conforms: c.conforms, failed_rules: c.failed.map((f) => ({ rule: f.rule, description: f.description, pages: f.pages ?? null })) })) : null,
      classification: s.classification ? { value: s.classification.value, source: s.classification.source, extraction_path: s.classification.extractionPath, pages: s.classification.pages ?? null } : null, history: s.history.map((h) => ({ status: h.status, reason: h.reason ?? null, at: h.at.toISOString() })),
    };
  }
}
