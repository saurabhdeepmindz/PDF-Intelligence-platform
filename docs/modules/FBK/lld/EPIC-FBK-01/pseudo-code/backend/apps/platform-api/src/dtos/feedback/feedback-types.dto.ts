/**
 * @file    feedback-types.dto.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The shape of feedback types in answers. In plain words: turns a type of the store into the answer of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/feedback-types.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-003
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @subtask  ST-FBK01-003-BE-04
 */


import type { TypeView } from '@pdf/feedback';

export const FeedbackTypesDto = {
  toType(t: TypeView): Record<string, unknown> {
    return { id: t.id, key: t.key, label: t.label, name: t.name, labels: t.labels, retired: t.retired, sort: t.sort, created_at: t.createdAt.toISOString(), updated_at: t.updatedAt.toISOString() };
  },
};
