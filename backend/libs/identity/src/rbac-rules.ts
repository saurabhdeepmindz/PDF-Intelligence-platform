/**
 * @file    rbac-rules.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The rights, standard roles and field rules of users and roles. In plain words: the list of rights a role can hold, what each of the six standard roles holds, which fields each call may carry, and the checks that stop a person giving rights they do not hold. {blue}The rights and the standard roles are suggestions until the owner answers CQ-03.{/blue}
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/rbac-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-009
 * @ac       AC-IDN-06, AC-IDN-07, AC-IDN-08, AC-SEC-IDN-05, AC-SEC-PADM-07-01, AC-SEC-PADM-07-02, AC-SEC-PADM-07-03, AC-SEC-PADM-07-04
 * @contract API-ACC-01, API-ACC-02, API-ACC-03, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07
 * @subtask  ST-IDN01-009-BE-04
 */

import type { FieldProblem, FieldRule } from '@pdf/security';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NAME = /^[\p{L}\p{N} .,&()'_-]+$/u;

/** Every right a role can hold: `resource:action` (FR-162; narrowing by workspace or collection comes with the permissions story). */
export const RIGHTS_CATALOGUE: readonly string[] = [
  'documents:read', 'documents:create', 'documents:update', 'documents:delete', 'documents:download',
  'review:read', 'review:approve', 'publish:publish', 'search:read', 'feedback:read', 'feedback:write', 'feedback:manage',
  'users:read', 'users:manage', 'roles:manage', 'keys:manage', 'settings:manage', 'audit:read',
];

export interface StandardRole { id: string; name: string; scope: 'platform' | 'tenant'; rights: readonly string[] }
export const STANDARD_ROLES: readonly StandardRole[] = [
  { id: '00000000-0000-4000-8000-000000000101', name: 'Platform Admin', scope: 'platform', rights: RIGHTS_CATALOGUE },
  { id: '00000000-0000-4000-8000-000000000102', name: 'Tenant Admin', scope: 'tenant', rights: RIGHTS_CATALOGUE },
  { id: '00000000-0000-4000-8000-000000000103', name: 'Reviewer', scope: 'tenant', rights: ['documents:read', 'review:read', 'review:approve', 'search:read', 'feedback:read', 'feedback:write', 'feedback:manage'] },
  { id: '00000000-0000-4000-8000-000000000104', name: 'Publisher', scope: 'tenant', rights: ['documents:read', 'documents:download', 'publish:publish', 'search:read', 'feedback:read', 'feedback:write'] },
  { id: '00000000-0000-4000-8000-000000000105', name: 'Viewer', scope: 'tenant', rights: ['documents:read', 'search:read', 'feedback:read', 'feedback:write'] },
  { id: '00000000-0000-4000-8000-000000000106', name: 'Contributor', scope: 'tenant', rights: ['documents:read', 'documents:create', 'documents:update', 'search:read', 'feedback:read', 'feedback:write'] },
];
export const TENANT_ADMIN_ROLE_ID = STANDARD_ROLES[1].id;
export const MAX_RIGHTS_PER_ROLE = RIGHTS_CATALOGUE.length;
export const MAX_ROLES_PER_USER = 10;
const idRule: FieldRule = { type: 'string', min: 36, max: 36, pattern: UUID };

export const RBAC_FIELD_RULES: Record<'list' | 'listUsers' | 'createRole' | 'updateRole' | 'setUserRoles' | 'roleId' | 'userId', Readonly<Record<string, FieldRule>>> = {
  list: {},
  listUsers: {
    limit: { type: 'int', min: 1, max: 100, optional: true },
    cursor: { type: 'string', min: 1, max: 64, pattern: /^[A-Za-z0-9_-]+$/, optional: true },
    status: { type: 'enum', values: ['active', 'disabled'], optional: true },
  },
  createRole: { name: { type: 'string', min: 2, max: 60, pattern: NAME } },
  updateRole: { name: { type: 'string', min: 2, max: 60, pattern: NAME, optional: true } },
  setUserRoles: {},
  roleId: { role_id: idRule },
  userId: { user_id: idRule },
};

/** A list field carried in the body (the shared validator checks plain fields only). Returns the problems found. */
export function listProblems(field: string, value: unknown, item: (v: unknown) => string | undefined, min: number, max: number): FieldProblem[] {
  if (!Array.isArray(value)) return [{ field, problem: 'must be a list' }];
  if (value.length < min || value.length > max) return [{ field, problem: `must hold ${min} to ${max} entries` }];
  if (new Set(value).size !== value.length) return [{ field, problem: 'must not repeat an entry' }];
  const bad = value.map(item).find((p) => p !== undefined);
  return bad ? [{ field, problem: bad }] : [];
}
export const rightProblem = (v: unknown): string | undefined => (typeof v === 'string' && RIGHTS_CATALOGUE.includes(v) ? undefined : 'holds a right that does not exist');
export const roleIdProblem = (v: unknown): string | undefined => (typeof v === 'string' && UUID.test(v) ? undefined : 'holds a bad identifier');

/** The rights in `wanted` that `held` does not cover. A person may only give rights they hold themselves (AC-IDN-07). */
export function rightsAbove(held: ReadonlySet<string>, wanted: readonly string[]): string[] {
  return wanted.filter((r) => !held.has(r));
}
