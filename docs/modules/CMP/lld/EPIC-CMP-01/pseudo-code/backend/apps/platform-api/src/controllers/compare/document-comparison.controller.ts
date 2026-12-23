/**
 * @file    document-comparison.controller.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The routes of the comparison of two versions. In plain words: the right is checked and the call is passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/apps/platform-api/src/controllers/compare/document-comparison.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-SEC-CMP-01
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-001-BE-01
 */


import type { DocumentComparisonService } from '@pdf/documents';
import type { Session } from '../../guards/access.guard';
import { DocumentComparisonDto as Dto } from '../../dtos/compare/document-comparison.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class DocumentComparisonController {
  constructor(private readonly guard: GuardPort, private readonly service: DocumentComparisonService) {}

  /** POST /api/v1/documents/{document_id}/comparisons (API-DOC-32), right documents:read. Answers 201 with the comparison. */
  compareDocumentVersions(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 201, body: { data: Dto.toComparison(await this.service.compareDocumentVersions(who, call.params, call.body)) } })); }
  /** GET /api/v1/documents/{document_id}/comparisons/{comparison_id} (API-DOC-33), right documents:read. */
  getComparison(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toComparison(await this.service.getComparison(who, call.params)) } })); }

  private async run(call: ApiCall, work: (who: Session) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await work((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:read' })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
