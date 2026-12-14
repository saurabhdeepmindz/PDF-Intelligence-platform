/**
 * @file    health-status-view.controller.ts
 * @module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
 *
 * @description
 * Receives the health call and answers in the standard shape. In plain words: the front door of the health view; it only passes the call on.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ADM-01-administration-consoles-v0.1.md
 * @lld-file      docs/modules/ADM/lld/EPIC-ADM-01/LLD-EPIC-ADM-01-administration-consoles-v0.1.md
 * @pseudo-source docs/modules/ADM/lld/EPIC-ADM-01/pseudo-code/backend/apps/platform-api/src/controllers/admin-console-api/health-status-view.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ADM01-009
 * @ac       AC-ADM-12, AC-SEC-PADM-17-01, AC-SEC-PADM-17-02, AC-SEC-PADM-17-03, AC-SEC-PADM-17-04, AC-SEC-PADM-17-05
 * @contract API-AUD-06
 * @subtask  ST-ADM01-009-BE-01
 */


import type { HealthStatusViewService } from '@pdf/admin-console-api';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { HealthStatusViewDto as Dto } from '../../dtos/admin-console-api/health-status-view.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * HealthStatusViewController
 * Receives the call of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-ADM-01; stories US-ADM01-009; workflows W28; frd FR-180.1, FR-180.2, FR-180.3, FR-180.4; contracts API-AUD-06
 * @story    US-ADM01-009
 * @contract API-AUD-06
 * @ac       AC-ADM-12, AC-SEC-PADM-17-01
 */
export class HealthStatusViewController {
  constructor(private readonly guard: GuardPort, private readonly service: HealthStatusViewService) {}

  /**
   * Get platform health.
   * In plain words: GET /api/v1/audit/health (API-AUD-06), right health:read.
   *
   * @story    US-ADM01-009
   * @subtask  ST-ADM01-009-BE-01
   * @contract API-AUD-06
   * @ac       AC-ADM-12
   */
  async getPlatformHealth(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'health:read' })) as Session as Caller;
      return { status: 200, body: { data: Dto.toResponse(await this.service.getPlatformHealth(who, call.query ?? {})) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
