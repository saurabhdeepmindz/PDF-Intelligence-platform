/**
 * @file    api-versioning-backward-compatibility.controller.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Receives the version list call. In plain words: checks the right, hands over to the service, answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/controllers/developer/api-versioning-backward-compatibility.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-009
 * @ac       AC-DEV-25, AC-DEV-26, AC-SEC-PADM-21-01, AC-SEC-PADM-21-02, AC-SEC-PADM-21-03
 * @contract API-DEV-01
 * @subtask  ST-DEV01-009-BE-01
 */


import type { ApiVersioningBackwardCompatibilityService } from '@pdf/developer';

import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';
import { ApiVersioningBackwardCompatibilityDto as Dto } from '../../dtos/developer/api-versioning-backward-compatibility.dto';

/**
 * ApiVersioningBackwardCompatibilityController
 * Receives the call of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-DEV-01; stories US-DEV01-009; workflows W21, W33; frd FR-149; contracts API-DEV-01
 * @story    US-DEV01-009
 * @contract API-DEV-01
 * @ac       AC-SEC-PADM-21-01
 */
export class ApiVersioningBackwardCompatibilityController {
  constructor(private readonly guard: GuardPort, private readonly service: ApiVersioningBackwardCompatibilityService) {}

  /** GET /api/v1/developer/versions (API-DEV-01), right developer:read. */
  listApiVersions(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => {
      const page = await this.service.listApiVersions(who, this.query(call));
      return { status: 200, body: { data: page.items.map((v) => Dto.toVersion(v)), meta: { next_cursor: page.nextCursor ?? null, deprecation_notice_months: page.noticeMonths } } };
    });
  }
  private query(call: ApiCall): Record<string, unknown> {
    const q = call.query ?? {};
    return { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) };
  }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'developer:read' })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
