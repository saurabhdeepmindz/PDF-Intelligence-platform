/**
 * @file    status-workflow.dto.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The shape of statuses and their history in answers. In plain words: the list of statuses, one change in the history, and a piece of feedback with its history.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/status-workflow.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-006
 * @ac       AC-FBK-19, AC-FBK-20, AC-FBK-21, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-05, API-FBK-12, API-FBK-13
 * @subtask  ST-FBK01-006-BE-04
 */


import type { FeedbackStatusRow, StatusHistoryRow, StatusResult } from '@pdf/feedback';
import { AnchoredFeedbackDto } from './anchored-feedback.dto';

export const StatusWorkflowDto = {
  toStatuses(rows: FeedbackStatusRow[]): Array<Record<string, unknown>> { return rows.map((s) => ({ key: s.key, label: s.label, closed: s.closed, position: s.position })); },
  change(h: StatusHistoryRow): Record<string, unknown> { return { id: h.id, from: h.fromStatus, to: h.toStatus, changed_by: h.actorId, note: h.note, changed_at: h.createdAt.toISOString() }; },
  toResult(r: StatusResult): Record<string, unknown> { return { ...AnchoredFeedbackDto.toItem(r.item), status_history: r.history.map((h) => StatusWorkflowDto.change(h)) }; },
};
