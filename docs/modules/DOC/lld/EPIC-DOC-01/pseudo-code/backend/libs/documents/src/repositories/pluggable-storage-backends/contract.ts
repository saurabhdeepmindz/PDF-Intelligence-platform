/**
 * @file    contract.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * What the storage-backend store offers. In plain words: list the backends, find one or the one in use, change one, record a test, and choose one as the one in use.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/pluggable-storage-backends/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-010
 * @ac       AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-ENG-04, API-ENG-05, API-ENG-06
 * @subtask  ST-DOC01-010-BE-03
 */


import type { BackendKind } from '../../storage-backend-rules';

export interface BackendRow {
  id: string; kind: BackendKind; name: string; settings: Record<string, unknown>; secretSealed?: string; enabled: boolean; active: boolean;
  lastTest?: { ok: boolean; message: string; at: Date }; createdAt: Date; updatedAt: Date;
}
export interface BackendPatch { name?: string; settings?: Record<string, unknown>; secretSealed?: string; enabled?: boolean; clearTest: boolean }

export interface PluggableStorageBackendsRepository {
  /** A page ordered by name, after the given name and identifier. */
  list(limit: number, after?: { name: string; id: string }): Promise<{ items: BackendRow[]; nextCursor?: { name: string; id: string } }>;
  find(id: string): Promise<BackendRow | undefined>;
  findActive(): Promise<BackendRow | undefined>;
  /** Applies the patch; undefined when the backend is gone; BACKEND_NAME_TAKEN when another backend has the name. */
  update(id: string, patch: BackendPatch): Promise<BackendRow | undefined>;
  setTest(id: string, ok: boolean, message: string, at: Date): Promise<void>;
  /** Makes this backend the one in use and every other one not, in one step. */
  activate(id: string): Promise<BackendRow | undefined>;
}
