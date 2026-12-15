/**
 * @file    usage-metering.controller.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Receives the usage call and answers in the standard shape. In plain words: the front door of usage metering; it only passes the call on.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/controllers/plans-usage/usage-metering.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-004
 * @ac       AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-PADM-16-03, AC-SEC-PADM-16-04, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
 * @contract API-USG-06
 * @subtask  ST-USG01-004-BE-01
 */


import type { UsageMeteringService } from '@pdf/plans-usage';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { UsageMeteringDto as Dto } from '../../dtos/plans-usage/usage-metering.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * UsageMeteringController
 * Receives the call of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-USG-01; stories US-USG01-004; workflows W29, W30; frd FR-181; contracts API-USG-06
 * @story    US-USG01-004
 * @contract API-USG-06
 * @ac       AC-SEC-PADM-16-01, AC-SEC-TADM-16-01
 */
export class UsageMeteringController {
  constructor(private readonly guard: GuardPort, private readonly service: UsageMeteringService) {}

  /** GET /api/v1/usage/summary (API-USG-06), right usage:read. */
  async getUsageSummary(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'usage:read' })) as Session as Caller;
      return { status: 200, body: { data: Dto.toResponse(await this.service.getUsageSummary(who, call.query ?? {})) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
