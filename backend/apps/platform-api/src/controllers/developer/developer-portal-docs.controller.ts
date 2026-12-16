/**
 * @file    developer-portal-docs.controller.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Receives the portal page calls. In plain words: checks the right, hands over to the service, answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/controllers/developer/developer-portal-docs.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-008
 * @ac       AC-DEV-24, AC-SEC-PADM-20-01, AC-SEC-PADM-20-02, AC-SEC-PADM-20-03, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05
 * @contract API-DEV-03, API-DEV-04
 * @subtask  ST-DEV01-008-BE-01
 */


import type { DeveloperPortalDocsService } from '@pdf/developer';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { DeveloperPortalDocsDto as Dto } from '../../dtos/developer/developer-portal-docs.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * DeveloperPortalDocsController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-DEV-01; stories US-DEV01-008; workflows W21, W33; frd FR-148; contracts API-DEV-03, API-DEV-04
 * @story    US-DEV01-008
 * @contract API-DEV-03, API-DEV-04
 * @ac       AC-SEC-PADM-20-01
 */
export class DeveloperPortalDocsController {
  constructor(private readonly guard: GuardPort, private readonly service: DeveloperPortalDocsService) {}

  /** GET /api/v1/developer/portal/content (API-DEV-03), right portal:read. */
  listPortalContent(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'portal:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listPortalContent(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((p) => Dto.toPage(p)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** PUT /api/v1/developer/portal/content/{page_id} (API-DEV-04), right portal:write. */
  updatePortalContent(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'portal:write', async (who) => ({ status: 200, body: { data: Dto.toPage(await this.service.updatePortalContent(who, call.params, call.body, call.idempotencyKey)) } }));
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
