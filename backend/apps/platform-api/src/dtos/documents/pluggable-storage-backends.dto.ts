/**
 * @file    pluggable-storage-backends.dto.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The shape of the answers of the storage backends. In plain words: a backend is shown with its kind, name, settings, whether a secret is kept, whether it is in use and its last test; never the secret.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/pluggable-storage-backends.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-010
 * @ac       AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-ENG-04, API-ENG-05, API-ENG-06
 * @subtask  ST-DOC01-010-BE-04
 */


import type { BackendTested, BackendView } from '@pdf/documents';

export class PluggableStorageBackendsDto {
  static toBackend(v: BackendView): Record<string, unknown> {
    return {
      backend_id: v.id, kind: v.kind, name: v.name, settings: v.settings, has_secret: v.hasSecret, enabled: v.enabled, active: v.active, connector_built: v.connectorBuilt,
      last_test: v.lastTest ? { ok: v.lastTest.ok, message: v.lastTest.message, at: v.lastTest.at.toISOString() } : null, updated_at: v.updatedAt.toISOString(),
    };
  }

  static toTested(t: BackendTested): Record<string, unknown> {
    return { backend_id: t.backendId, ok: t.ok, message: t.message, checked_at: t.checkedAt.toISOString(), took_ms: t.tookMs };
  }
}
