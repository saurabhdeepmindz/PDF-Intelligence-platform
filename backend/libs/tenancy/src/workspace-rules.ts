/**
 * @file    workspace-rules.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The hierarchy and field rules of workspaces. In plain words: a tenant arranges itself as organisation, department and project; each level sits directly under the one above (FR-155.1). {blue}The rule that a department sits under an organisation and a project under a department is our reading of the hierarchy; the owner to confirm.{/blue}
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/workspace-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-007
 * @subtask ST-TEN01-007-BE-04
 */

import type { FieldProblem, FieldRule } from '@pdf/security';

export type WorkspaceKind = 'organisation' | 'department' | 'project';
export const WORKSPACE_KINDS: readonly WorkspaceKind[] = ['organisation', 'department', 'project'];
/** The kind the parent must have; an organisation has no parent. */
export const PARENT_KIND: Readonly<Record<WorkspaceKind, WorkspaceKind | undefined>> = { organisation: undefined, department: 'organisation', project: 'department' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NAME: FieldRule = { type: 'string', min: 2, max: 100, pattern: /^[\p{L}\p{N} .,&()'-]+$/u };
type Schema = Readonly<Record<string, FieldRule>>;

export const WORKSPACE_FIELD_RULES: { create: Schema; update: Schema; idOnly: Schema; list: Schema } = {
  /** API-TEN-15 body. Letters, digits, spaces and a few marks only (AC-SEC-TEN-02). */
  create: { name: NAME, kind: { type: 'enum', values: WORKSPACE_KINDS }, parent_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true } },
  /** API-TEN-16 body: only the name changes; moving a workspace or changing its level is refused as an unknown field. */
  update: { name: NAME },
  /** API-TEN-16 and API-TEN-17 path. */
  idOnly: { workspace_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  /** API-TEN-14 query. */
  list: {
    limit: { type: 'int', min: 1, max: 100, optional: true },
    cursor: { type: 'string', min: 1, max: 64, pattern: /^[A-Za-z0-9_-]+$/, optional: true },
  },
};

/** The problem with the place of a new workspace, or undefined when it fits the hierarchy. `parentKind` is undefined when no parent was given or found. */
export function placementProblem(kind: WorkspaceKind, parentGiven: boolean, parentKind: WorkspaceKind | undefined): FieldProblem | undefined {
  const need = PARENT_KIND[kind];
  if (!need) return parentGiven ? { field: 'parent_id', problem: `an ${kind} has no parent` } : undefined;
  if (!parentGiven) return { field: 'parent_id', problem: `is required for a ${kind}` };
  if (parentKind !== need) return { field: 'parent_id', problem: `must be an ${need} of this tenant` };
  return undefined;
}
