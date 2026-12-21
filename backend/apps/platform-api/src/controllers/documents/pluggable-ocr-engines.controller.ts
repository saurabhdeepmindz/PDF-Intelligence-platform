/**
 * @file    pluggable-ocr-engines.controller.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The routes of the text-recognition engines. In plain words: list, change and test are checked for the right (engines:read, engines:manage) and passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/pluggable-ocr-engines.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-008
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @subtask  ST-OCR01-008-BE-01
 */


import type { PluggableOcrEnginesService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { PluggableOcrEnginesDto as Dto } from '../../dtos/documents/pluggable-ocr-engines.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class PluggableOcrEnginesController {
  constructor(private readonly guard: GuardPort, private readonly service: PluggableOcrEnginesService) {}

  /** GET /api/v1/engines (API-ENG-01), right engines:read. */
  listEngines(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'engines:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listEngines(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((e) => Dto.toEngine(e)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** PATCH /api/v1/engines/{engine_id} (API-ENG-02), right engines:manage. */
  updateEngine(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'engines:manage', async (who) => ({ status: 200, body: { data: Dto.toEngine(await this.service.updateEngine(who, call.params, call.body, call.idempotencyKey)) } }));
  }

  /** POST /api/v1/engines/{engine_id}/test (API-ENG-03), right engines:manage. */
  testEngine(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'engines:manage', async (who) => ({ status: 200, body: { data: Dto.toTested(await this.service.testEngine(who, call.params, call.idempotencyKey)) } }));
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
