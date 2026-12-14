/**
 * @file    workspace-rules.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the workspace rules. In plain words: these tests prove which level may sit under which, and which fields are accepted.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-TEN01-007-S01 to S04, J01
 * @story    US-TEN01-007
 * @ac       AC-TEN-08, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
 * @contract API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17
 * @subtask  ST-TEN01-007-BE-04
 */
import { RequestValidator } from '@pdf/security';
import { WORKSPACE_FIELD_RULES, placementProblem } from './workspace-rules';

const v = new RequestValidator();
const bad = (schema: 'create' | 'update' | 'idOnly' | 'list', input: unknown): string[] => {
  try { v.validate(WORKSPACE_FIELD_RULES[schema], input); return []; } catch (e) { return (e as { fields: { field: string }[] }).fields.map((f) => f.field); }
};
const ID = '00000000-0000-4000-9000-000000000001';

describe('placementProblem (FR-155.1)', () => {
  it('an organisation sits at the top; a department under an organisation; a project under a department', () => {
    expect(placementProblem('organisation', false, undefined)).toBeUndefined();
    expect(placementProblem('department', true, 'organisation')).toBeUndefined();
    expect(placementProblem('project', true, 'department')).toBeUndefined();
  });
  it('refuses every other arrangement and names parent_id', () => {
    expect(placementProblem('organisation', true, 'organisation')?.field).toBe('parent_id');
    expect(placementProblem('department', false, undefined)?.field).toBe('parent_id');
    expect(placementProblem('department', true, 'department')?.field).toBe('parent_id');
    expect(placementProblem('project', true, 'organisation')?.field).toBe('parent_id');
    expect(placementProblem('project', true, undefined)?.field).toBe('parent_id');
  });
});

describe('WORKSPACE_FIELD_RULES', () => {
  it('accepts a good create body and a rename', () => {
    expect(bad('create', { name: "Women's Hospital (North)", kind: 'department', parent_id: ID })).toEqual([]);
    expect(bad('update', { name: 'Radiology' })).toEqual([]);
  });
  it('S02: wrong, hostile or unknown fields are refused with the field named', () => {
    expect(bad('create', { name: "x'; DROP TABLE workspaces;--", kind: 'project' })).toEqual(['name']);
    // nosemgrep: javascript.lang.security.audit.unknown-value-with-script-tag.unknown-value-with-script-tag -- hostile-input test data, never rendered
    expect(bad('create', { name: '<script>x</script>', kind: 'project' })).toEqual(['name']);
    expect(bad('create', { name: 'A', kind: 'team' }).sort()).toEqual(['kind', 'name']);
    expect(bad('create', { name: 'Alpha', kind: 'organisation', tenant_id: ID })).toEqual(['tenant_id']);
    expect(bad('update', { name: 'Alpha', kind: 'project', parent_id: ID }).sort()).toEqual(['kind', 'parent_id']);
    expect(bad('idOnly', { workspace_id: 'nope' })).toEqual(['workspace_id']);
    expect(bad('list', { limit: 0 })).toEqual(['limit']);
  });
});
