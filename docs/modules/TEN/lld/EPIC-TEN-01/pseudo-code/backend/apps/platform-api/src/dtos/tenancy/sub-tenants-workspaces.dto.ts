/**
 * @file    sub-tenants-workspaces.dto.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Describes the shape of the data the workspace contracts carry. In plain words: which fields a request or an answer may carry; the rules live in the tenancy library so the service can check them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/sub-tenants-workspaces.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-007
 * @subtask ST-TEN01-007-BE-04
 */

import type { FieldRule } from '@pdf/security';
import { WORKSPACE_FIELD_RULES } from '@pdf/tenancy';
import type { WorkspaceRecord } from '@pdf/tenancy';

type Schema = Readonly<Record<string, FieldRule>>;

/**
 * SubTenantsWorkspacesDto
 * Describes the shape of the data the contract carries.
 * In plain words: a workspace goes out with its id, parent, name, level and times; nothing internal (creator) leaves the server.
 *
 * @contract API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17
 * @story    US-TEN01-007
 */
export class SubTenantsWorkspacesDto {
  static readonly list: Schema = WORKSPACE_FIELD_RULES.list;
  static readonly create: Schema = WORKSPACE_FIELD_RULES.create;
  static readonly update: Schema = WORKSPACE_FIELD_RULES.update;
  static readonly idOnly: Schema = WORKSPACE_FIELD_RULES.idOnly;

  static toResponse(w: WorkspaceRecord): Record<string, unknown> {
    return { id: w.id, parent_id: w.parentId ?? null, name: w.name, kind: w.kind, created_at: w.createdAt.toISOString(), updated_at: w.updatedAt.toISOString() };
  }
}
