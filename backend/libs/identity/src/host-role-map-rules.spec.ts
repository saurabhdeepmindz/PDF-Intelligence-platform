/**
 * @file    host-role-map-rules.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the host role map rules. In plain words: these tests prove which host roles and entries are accepted and that an unmapped host role gives nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-011-S01, J01
 * @story    US-IDN01-011
 * @ac       AC-IDN-13, AC-IDN-14, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
 * @contract API-ACC-13, API-ACC-14
 * @subtask  ST-IDN01-011-BE-02
 */

import { entryProblem, hostRoleProblem, repeatsHostRole, resolveHostRoles } from './host-role-map-rules';

const R1 = '00000000-0000-4000-8000-000000000103';
const R2 = '00000000-0000-4000-8000-000000000105';

describe('host role map rules', () => {
  it('accepts plain host role names and refuses hostile or empty ones', () => {
    for (const ok of ['Editor', 'org:admin', 'Doc Reviewer-2', 'a@b.c']) expect(hostRoleProblem(ok)).toBeUndefined();
    for (const bad of ['', ' lead', "x'; DROP TABLE roles;--", '<script>', 'a'.repeat(81), 5, undefined]) expect(hostRoleProblem(bad)).toBeDefined();
  });
  it('an entry holds exactly host_role and 1 to 5 distinct role identifiers', () => {
    expect(entryProblem({ host_role: 'Editor', role_ids: [R1] })).toBeUndefined();
    expect(entryProblem({ host_role: 'Editor', role_ids: [] })).toBeDefined();
    expect(entryProblem({ host_role: 'Editor', role_ids: [R1, R1] })).toBeDefined();
    expect(entryProblem({ host_role: 'Editor', role_ids: ['x'] })).toBeDefined();
    expect(entryProblem({ host_role: 'Editor', role_ids: [R1], admin: true })).toBeDefined();
    expect(entryProblem('Editor')).toBeDefined();
    expect(entryProblem(null)).toBeDefined();
    expect(entryProblem({ host_role: 'Editor', role_ids: Array.from({ length: 6 }, (_, i) => `00000000-0000-4000-8000-00000000010${i}`) })).toBeDefined();
  });
  it('the same host role in another letter case counts as a repeat', () => {
    expect(repeatsHostRole([{ host_role: 'Editor' }, { host_role: 'editor' }])).toBe(true);
    expect(repeatsHostRole([{ host_role: 'Editor' }, { host_role: 'Viewer' }])).toBe(false);
  });
  it('resolves mapped host roles to platform roles and returns unmapped ones, giving them nothing (AC-IDN-13)', () => {
    const map = [{ hostRole: 'Editor', roleIds: [R1, R2] }, { hostRole: 'Reader', roleIds: [R2] }];
    expect(resolveHostRoles(map, ['editor', 'Reader', 'Wizard', 'Wizard'])).toEqual({ roleIds: [R1, R2], unmapped: ['Wizard'] });
    expect(resolveHostRoles([], ['Editor'])).toEqual({ roleIds: [], unmapped: ['Editor'] });
    expect(resolveHostRoles(map, [])).toEqual({ roleIds: [], unmapped: [] });
  });
});
