/**
 * @file    rbac-rules.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the rights catalogue and list checks. In plain words: these tests prove the standard roles only hold rights that exist and the list checks name the problem.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-009-S03
 * @story    US-IDN01-009
 * @ac       AC-IDN-06, AC-IDN-07
 * @subtask  ST-IDN01-009-BE-04
 */

import { RIGHTS_CATALOGUE, STANDARD_ROLES, listProblems, rightProblem, rightsAbove, roleIdProblem } from './rbac-rules';

describe('rbac rules', () => {
  it('the six standard roles hold only rights that exist; Platform Admin is the only platform-level role', () => {
    expect(STANDARD_ROLES.map((r) => r.name)).toEqual(['Platform Admin', 'Tenant Admin', 'Reviewer', 'Publisher', 'Viewer', 'Contributor']);
    for (const r of STANDARD_ROLES) for (const x of r.rights) expect(RIGHTS_CATALOGUE).toContain(x);
    expect(STANDARD_ROLES.filter((r) => r.scope === 'platform').map((r) => r.name)).toEqual(['Platform Admin']);
  });
  it('rightsAbove names what the holder lacks', () => {
    expect(rightsAbove(new Set(['a', 'b']), ['a', 'c'])).toEqual(['c']);
    expect(rightsAbove(new Set(['a']), [])).toEqual([]);
  });
  it('list checks refuse a non-list, a wrong size, a repeat and a bad entry', () => {
    expect(listProblems('f', 'x', rightProblem, 1, 3)[0].problem).toContain('list');
    expect(listProblems('f', [], rightProblem, 1, 3)[0].problem).toContain('1 to 3');
    expect(listProblems('f', ['documents:read', 'documents:read'], rightProblem, 1, 3)[0].problem).toContain('repeat');
    expect(listProblems('f', ['nope'], rightProblem, 1, 3)[0].problem).toContain('does not exist');
    expect(listProblems('f', ['documents:read'], rightProblem, 1, 3)).toEqual([]);
    expect(roleIdProblem('x')).toBeDefined();
    expect(roleIdProblem(STANDARD_ROLES[0].id)).toBeUndefined();
  });
});
