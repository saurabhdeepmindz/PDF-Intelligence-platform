/**
 * @file    prompt-library-versioning.dto.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Describes the shape of the prompt data the contract carries.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/prompt-library-versioning.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-007
 * @ac       AC-AIG-08, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @subtask  ST-AIG01-007-BE-04
 */


import type { PromptView } from '@pdf/tenancy';

/**
 * PromptLibraryVersioningDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @story    US-AIG01-007
 */
export class PromptLibraryVersioningDto {
  static toResponse(p: PromptView): Record<string, unknown> {
    return {
      id: p.id, scope: p.scope, task: p.task, document_type: p.documentType ?? null, version: p.version, text: p.text, state: p.state,
      created_at: p.createdAt.toISOString(), approved_at: p.approvedAt?.toISOString() ?? null,
      ...(p.overridden !== undefined ? { overridden: p.overridden } : {}),
    };
  }
}
