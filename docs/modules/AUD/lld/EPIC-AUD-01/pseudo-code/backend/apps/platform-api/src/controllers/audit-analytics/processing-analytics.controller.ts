/**
 * @file    processing-analytics.controller.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Receives the processing analytics call.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @lld-file      docs/modules/AUD/lld/EPIC-AUD-01/LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @pseudo-source docs/modules/AUD/lld/EPIC-AUD-01/pseudo-code/backend/apps/platform-api/src/controllers/audit-analytics/processing-analytics.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AUD01-005
 * @ac       AC-AUD-01, AC-AUD-02, AC-SEC-PADM-19-01, AC-SEC-PADM-19-02, AC-SEC-PADM-19-03, AC-SEC-PADM-19-04
 * @contract API-AUD-03
 * @subtask  ST-AUD01-005-BE-01
 */


import type { ProcessingAnalyticsService } from '@pdf/audit-analytics';
import type { Session } from '../../guards/access.guard';
import { ProcessingAnalyticsDto as Dto } from '../../dtos/audit-analytics/processing-analytics.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * ProcessingAnalyticsController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-AUD-01; stories US-AUD01-005; workflows W31; frd FR-186; contracts API-AUD-03
 * @story    US-AUD01-005
 * @contract API-AUD-03
 * @ac       AC-SEC-PADM-19-01
 */
export class ProcessingAnalyticsController {
  constructor(private readonly guard: GuardPort, private readonly service: ProcessingAnalyticsService) {}

  /** GET /api/v1/audit/analytics/processing (API-AUD-03), right analytics:read. */
  async getProcessingAnalytics(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'analytics:read' })) as Session;
      return { status: 200, body: { data: Dto.toView(await this.service.getProcessingAnalytics(who, call.query ?? {})) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
