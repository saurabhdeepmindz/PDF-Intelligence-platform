/**
 * @file    usage-reports-export.controller.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Receives the statement calls and answers in the standard shape. In plain words: the front door of statements and their export; it only passes the call on.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/controllers/plans-usage/usage-reports-export.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-007
 * @ac       AC-USG-06, AC-USG-07, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-07, API-USG-08
 * @subtask  ST-USG01-007-BE-01
 */


import type { UsageReportsExportService } from '@pdf/plans-usage';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { UsageReportsExportDto as Dto } from '../../dtos/plans-usage/usage-reports-export.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * UsageReportsExportController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-USG-01; stories US-USG01-007; workflows W29, W30; frd FR-184; contracts API-USG-07, API-USG-08
 * @story    US-USG01-007
 * @contract API-USG-07, API-USG-08
 * @ac       AC-USG-06, AC-SEC-USG-01
 */
export class UsageReportsExportController {
  constructor(private readonly guard: GuardPort, private readonly service: UsageReportsExportService) {}

  /** GET /api/v1/usage/statements (API-USG-07), right statements:read. */
  listStatements(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'statements:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listStatements(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((s) => Dto.toStatement(s)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** POST /api/v1/usage/statements/exports (API-USG-08), right statements:export. Answers 202 with the job reference. */
  createUsageExport(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'statements:export', async (who) => ({ status: 202, body: { data: Dto.toExport(await this.service.createUsageExport(who, call.body, call.idempotencyKey)) } }));
  }

  /** POST /api/v1/usage/statements/{statement_id}/adjustments (API-USG-11), right statements:adjust. Answers 201 with the statement and its adjustments. */
  addUsageAdjustment(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'statements:adjust', async (who) => ({ status: 201, body: { data: Dto.toStatement(await this.service.addAdjustment(who, String(call.params?.statement_id ?? ''), call.body, call.idempotencyKey)) } }));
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
