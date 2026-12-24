/**
 * @file    in-memory-controls.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * A controls repository in memory, for the tests. In plain words: the same behaviour as the database one, without a database.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/testing/in-memory-controls.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-006
 * @ac       AC-PUB-23, AC-PUB-24, AC-PUB-25, AC-PUB-26, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-16, API-REV-17
 * @subtask  ST-PUB01-006-BE-02
 */


import type { ControlsChange, ControlsRepository, ControlsRow } from '../repositories/download-export-controls';

export class InMemoryControls implements ControlsRepository {
  readonly store = new Map<string, ControlsRow>();

  async find(tenantId: string, documentId: string): Promise<ControlsRow | undefined> {
    const r = this.store.get(documentId);
    return r && r.tenantId === tenantId ? { ...r } : undefined;
  }

  async save(c: ControlsChange): Promise<ControlsRow> {
    const row: ControlsRow = { ...c };
    this.store.set(c.documentId, row);
    return { ...row };
  }
}
