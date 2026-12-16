/**
 * @file    audit-trail.controller.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Receives the audit trail calls. In plain words: checks the right, hands over to the service, answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @lld-file      docs/modules/AUD/lld/EPIC-AUD-01/LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @pseudo-source docs/modules/AUD/lld/EPIC-AUD-01/pseudo-code/backend/apps/platform-api/src/controllers/audit-analytics/audit-trail.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AUD01-004
 * @ac       AC-SEC-PADM-18-01, AC-SEC-PADM-18-02, AC-SEC-PADM-18-03, AC-SEC-PADM-18-04, AC-SEC-PADM-18-05
 * @contract API-AUD-01, API-AUD-02
 * @subtask  ST-AUD01-004-BE-01
 */


import type { AuditTrailService } from '@pdf/audit-analytics';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { AuditTrailDto as Dto } from '../../dtos/audit-analytics/audit-trail.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * AuditTrailController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-AUD-01; stories US-AUD01-004; workflows W31; frd FR-186; contracts API-AUD-01, API-AUD-02
 * @story    US-AUD01-004
 * @contract API-AUD-01, API-AUD-02
 * @ac       AC-SEC-PADM-18-01
 */
export class AuditTrailController {
  constructor(private readonly guard: GuardPort, private readonly service: AuditTrailService) {}

  /** GET /api/v1/audit/events (API-AUD-01), right audit:read. */
  searchAuditEvents(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'audit:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.searchAuditEvents(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((e) => Dto.toEvent(e)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** POST /api/v1/audit/exports (API-AUD-02), right audit:export. Answers 202 with the job reference. */
  createAuditExport(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'audit:export', async (who) => ({ status: 202, body: { data: Dto.toExport(await this.service.createAuditExport(who, call.body, call.idempotencyKey)) } }));
  }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
