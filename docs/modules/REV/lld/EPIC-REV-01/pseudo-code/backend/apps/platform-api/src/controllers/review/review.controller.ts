/**
 * @file    review.controller.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Takes the calls of the human review. In plain words: checks the sign-in and the right, hands the call to the service and gives back the answer; no rule lives here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/apps/platform-api/src/controllers/review/review.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-001
 * @ac       AC-REV-01, AC-REV-04
 * @contract API-REV-02
 * @subtask  ST-REV01-001-BE-01
 */


import type { ReviewCorrectionService, ReviewHistoryService, ReviewApprovalService, ReviewEditingService, ReviewNodeOperationsService, ReviewQueueService, ReviewStructureService } from '@pdf/documents';
import type { Session } from '../../guards/access.guard';
import { ReviewDto as Dto } from '../../dtos/review/review.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class ReviewController {
  constructor(private readonly guard: GuardPort, private readonly structure: ReviewStructureService, private readonly editing: ReviewEditingService, private readonly operations: ReviewNodeOperationsService, private readonly queue: ReviewQueueService, private readonly approval: ReviewApprovalService, private readonly history: ReviewHistoryService, private readonly corrections: ReviewCorrectionService) {}

  /** PATCH /api/v1/reviews/{review_id}/extractions/{extraction_id} (API-REV-05), right review:approve. Answers 200 with the corrected value (human-verified) and the machine value. */
  correctExtraction(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'review:approve', async (who) => ({ status: 200, body: { data: Dto.toCorrection(await this.corrections.correct(who, call.params, call.body)) } })); }

  /** GET /api/v1/reviews/{review_id}/history (API-REV-06), right review:read. Answers 200 with the changes, newest first, and meta.next_cursor. */
  getHistory(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'review:read', async (who) => {
      const a = await this.history.history(who, call.params, call.query);
      return { status: 200, body: { data: Dto.toHistory(a), meta: { next_cursor: a.nextCursor } } };
    });
  }

  /** POST /api/v1/reviews/{review_id}/approve (API-REV-07), right review:approve. Answers 200 with the review status and the level reached. */
  approveReview(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'review:approve', async (who) => ({ status: 200, body: { data: Dto.toApproval(await this.approval.approve(who, call.params, call.body)) } })); }

  /** POST /api/v1/reviews/{review_id}/reject (API-REV-08), right review:approve. Answers 200 with the review sent back. */
  rejectReview(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'review:approve', async (who) => ({ status: 200, body: { data: Dto.toApproval(await this.approval.sendBack(who, call.params, call.body)) } })); }

  /** GET /api/v1/reviews/queue (API-REV-01), right review:read. Answers 200 with the items, the counts and meta.next_cursor. */
  listQueue(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'review:read', async (who) => {
      const a = await this.queue.queue(who, call.query);
      return { status: 200, body: { data: Dto.toQueue(a), meta: { next_cursor: a.nextCursor } } };
    });
  }

  /** GET /api/v1/reviews/{review_id} (API-REV-02), right review:read. Answers 200 with the review and the structure to edit. */
  getReview(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'review:read', async (who) => ({ status: 200, body: { data: Dto.toReview(await this.structure.getReview(who, call.params)) } })); }

  /** PATCH /api/v1/reviews/{review_id}/nodes/{node_id} (API-REV-03), right review:approve. Answers 200 with the new revision and the node. */
  editNode(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'review:approve', async (who) => {
      const row = await this.editing.editNode(who, call.params, call.body);
      return { status: 200, body: { data: Dto.toEdit(row, String(call.params?.node_id)) } };
    });
  }

  /** POST /api/v1/reviews/{review_id}/node-operations (API-REV-04), right review:approve. Answers 200 with the new revision and the tree. */
  operateNodes(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'review:approve', async (who) => {
      const done = await this.operations.operate(who, call.params, call.body);
      return { status: 200, body: { data: Dto.toOperation(done.row, done.operation, done.changed) } };
    });
  }

  private async run(call: ApiCall, permission: string, work: (who: Session) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await work((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
