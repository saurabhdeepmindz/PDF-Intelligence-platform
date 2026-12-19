/**
 * @file    merge-split.dto.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The answer shape of merge and split. In plain words: the job reference the caller follows.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/merge-split.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-001
 * @ac       AC-OPS-01, AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-18, API-DOC-19
 * @subtask  ST-OPS01-001-BE-04
 */


import type { OperationAccepted, OperationRow } from '@pdf/documents';

export class MergeSplitDto {
  static toAccepted(r: OperationAccepted): Record<string, unknown> {
    return { job_id: r.jobId, ...(r.pagesAfter !== undefined ? { pages_after: r.pagesAfter } : {}), ...(r.sizeBeforeBytes !== undefined ? { size_before_bytes: r.sizeBeforeBytes } : {}), ...(r.pagesStamped !== undefined ? { pages_stamped: r.pagesStamped } : {}), ...(r.action !== undefined ? { action: r.action } : {}), ...(r.mode !== undefined ? { mode: r.mode } : {}), ...(r.bookmarks !== undefined ? { bookmarks: r.bookmarks } : {}), ...(r.actions !== undefined ? { actions: r.actions } : {}), ...(r.level !== undefined ? { level: r.level } : {}), ...(r.state !== undefined ? { state: r.state } : {}), ...(r.pages !== undefined ? { pages: r.pages } : {}), ...(r.format !== undefined ? { format: r.format } : {}), ...(r.dpi !== undefined ? { dpi: r.dpi } : {}), ...(r.width !== undefined ? { width: r.width } : {}) };
  }

  static toOperation(o: OperationRow): Record<string, unknown> {
    const after = o.params.pages_after;
    return { job_id: o.id, kind: o.kind, state: o.state, source_ids: o.sourceIds, result_ids: o.resultIds, pages_after: typeof after === 'number' ? after : null, size_before_bytes: typeof o.params.size_before_bytes === 'number' ? o.params.size_before_bytes : null, size_after_bytes: typeof o.params.size_after_bytes === 'number' ? o.params.size_after_bytes : null, created_at: o.createdAt.toISOString() };
  }
}
