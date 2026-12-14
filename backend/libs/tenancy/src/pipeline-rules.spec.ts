/**
 * @file    pipeline-rules.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the pipeline field rules. In plain words: these tests prove which chains of steps may be saved, that every ready-made pipeline follows them, and that a run request names real documents once.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-005
 * @ac       AC-PIP-01, AC-PIP-02, AC-PIP-03, AC-SEC-PADM-13-01, AC-SEC-PADM-13-02, AC-SEC-PADM-13-03, AC-SEC-PADM-13-04, AC-SEC-PADM-13-05
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @tc       TC-PIP01-005-S02
 * @subtask  ST-PIP01-005-BE-04
 */


import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RequestValidator } from '@pdf/security';
import { MAX_DOCUMENTS_PER_RUN, MAX_STEPS, READY_MADE, STEP_CODES, checkConfigure, checkCopy, checkRun, plain, sameSettings, stepProblems } from './pipeline-rules';

const v = new RequestValidator();
const D1 = '00000000-0000-4000-8000-0000000000d1';
const D2 = '00000000-0000-4000-8000-0000000000d2';
const fields = (input: unknown): string[] => { try { checkRun(v, input); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };

describe('stepProblems', () => {
  it('accepts every ready-made pipeline and the full chain', () => {
    for (const p of READY_MADE) expect(stepProblems(p.steps)).toEqual([]);
    expect(stepProblems([...STEP_CODES])).toEqual([]);
    expect(stepProblems(['extract', 'structure', 'publish'])).toEqual([]);
  });
  it('refuses a publish step before extraction and says why', () => {
    expect(stepProblems(['publish', 'extract'])).toEqual(expect.arrayContaining(['publish needs structure earlier in the chain']));
    expect(stepProblems(['validate', 'structure', 'extract'])).toEqual(expect.arrayContaining(['extract must come before structure']));
    expect(stepProblems(['extract', 'validate'])).toEqual(['validate must come before extract']);
    expect(stepProblems(['validate', 'extract', 'ocr'])).toEqual(['ocr must come before extract']);
  });
  it('refuses a step that needs another step which is missing', () => {
    expect(stepProblems(['validate', 'structure'])).toEqual(['structure needs extract earlier in the chain']);
  });
  it('refuses empty, too long, unknown and repeated steps', () => {
    expect(stepProblems([])).toEqual([`needs 1 to ${MAX_STEPS} steps`]);
    expect(stepProblems(Array(MAX_STEPS + 1).fill('validate'))).toContain(`needs 1 to ${MAX_STEPS} steps`);
    expect(stepProblems(['validate', 'translate'])).toEqual(['names a step that does not exist']);
    expect(stepProblems(['validate', 'validate'])).toEqual(['names a step more than once']);
  });
});

describe('checkRun', () => {
  it('accepts one or more different documents', () => {
    expect(checkRun(v, { document_ids: [D1] })).toEqual({ documentIds: [D1] });
    expect(checkRun(v, { document_ids: [D1, D2] }).documentIds).toHaveLength(2);
  });
  it('names the field that is wrong', () => {
    expect(fields({})).toEqual(['document_ids']);
    expect(fields({ document_ids: [] })).toEqual(['document_ids']);
    expect(fields({ document_ids: 'x' })).toEqual(['document_ids']);
    expect(fields({ document_ids: [D1, 'not-an-id', 5] })).toEqual(['document_ids[1]', 'document_ids[2]']);
    expect(fields({ document_ids: [D1, D1] })).toEqual(['document_ids']);
    expect(fields({ document_ids: [D1], colour: 1 })).toEqual(['colour']);
    expect(fields({ document_ids: Array.from({ length: MAX_DOCUMENTS_PER_RUN + 1 }, (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`) })).toEqual(['document_ids']);
    expect(fields('x')).not.toEqual([]);
  });
});

describe('the documentation of the ready-made pipelines (AC-PIP-02)', () => {
  const doc = readFileSync(join(__dirname, '../../../../docs/modules/PIP/ready-made-pipelines.md'), 'utf8');
  it('describes each ready-made pipeline with its steps in order', () => {
    for (const p of READY_MADE) expect(doc).toContain(`| \`${p.name}\` | ${p.steps.join(', ')} |`);
  });
  it('describes each step', () => {
    for (const s of STEP_CODES) expect(doc).toContain(`| \`${s}\` |`);
  });
});

const cfg = (input: unknown): { fields: Record<string, string>; ok?: ReturnType<typeof checkConfigure> } => {
  try { return { fields: {}, ok: checkConfigure(v, input) }; } catch (e) { return { fields: Object.fromEntries(((e as { fields?: { field: string; problem: string }[] }).fields ?? []).map((f) => [f.field, f.problem])) }; }
};

describe('checkConfigure (FR-136.1, FR-136.3)', () => {
  it('accepts a name, a description and a list of steps with switches and options', () => {
    const r = cfg({ name: 'My scans', description: 'Scans with Hindi.', steps: [{ step: 'validate', options: { max_pages: 50 } }, { step: 'ocr', options: { language: 'hi' } }, { step: 'extract', enabled: true, options: { include_tables: true } }, { step: 'structure', enabled: false }] });
    expect(r.ok).toEqual({ name: 'My scans', description: 'Scans with Hindi.', steps: [
      { step: 'validate', enabled: true, options: { max_pages: 50 } }, { step: 'ocr', enabled: true, options: { language: 'hi' } }, { step: 'extract', enabled: true, options: { include_tables: true } }, { step: 'structure', enabled: false, options: {} }] });
    expect(cfg({ name: 'Only a name' }).ok).toEqual({ name: 'Only a name' });
  });
  it('refuses an empty body and unknown fields', () => {
    expect(cfg({}).fields).toEqual({ '(body)': 'nothing to change' });
    expect(Object.keys(cfg({ colour: 1 }).fields)).toEqual(['colour']);
    expect(Object.keys(cfg({ name: 'x' }).fields)).toEqual(['name']);
    expect(Object.keys(cfg({ name: "x'; DROP TABLE pipelines;--" }).fields)).toEqual(['name']);
  });
  it('refuses steps that cannot work together and says why', () => {
    expect(cfg({ steps: [{ step: 'publish' }, { step: 'extract' }] }).fields.steps).toContain('publish needs structure earlier in the chain');
    expect(cfg({ steps: [{ step: 'extract' }, { step: 'validate' }] }).fields.steps).toBe('validate must come before extract');
    expect(cfg({ steps: [{ step: 'validate' }, { step: 'structure' }] }).fields.steps).toBe('structure needs extract earlier in the chain');
  });
  it('only the steps that are switched on take part in the order rules', () => {
    expect(cfg({ steps: [{ step: 'validate' }, { step: 'ocr', enabled: false }, { step: 'extract' }, { step: 'structure' }] }).ok?.steps).toHaveLength(4);
    expect(cfg({ steps: [{ step: 'validate' }, { step: 'extract', enabled: false }, { step: 'structure' }] }).fields.steps).toBe('structure needs extract earlier in the chain');
    expect(cfg({ steps: [{ step: 'validate', enabled: false }] }).fields.steps).toBe('needs at least one step that is switched on');
  });
  it('names the entry and the option that is wrong', () => {
    expect(Object.keys(cfg({ steps: 'x' }).fields)).toEqual(['steps']);
    expect(Object.keys(cfg({ steps: [] }).fields)).toEqual(['steps']);
    expect(Object.keys(cfg({ steps: ['validate'] }).fields)).toEqual(['steps[0]']);
    expect(Object.keys(cfg({ steps: [{ step: 'translate' }] }).fields)).toEqual(['steps[0].step']);
    expect(Object.keys(cfg({ steps: [{ step: 'validate', options: { max_pages: 0 } }] }).fields)).toEqual(['steps[0].options.max_pages']);
    expect(Object.keys(cfg({ steps: [{ step: 'ocr', options: { language: 'fr' } }] }).fields)).toEqual(['steps[0].options.language']);
    expect(Object.keys(cfg({ steps: [{ step: 'structure', options: { speed: 1 } }] }).fields)).toEqual(['steps[0].options.speed']);
    expect(Object.keys(cfg({ steps: [{ step: 'validate', options: 'fast' }] }).fields)).toEqual(['steps[0].options']);
    expect(Object.keys(cfg({ steps: [{ step: 'validate', enabled: 'yes' }] }).fields)).toEqual(['steps[0].enabled']);
    expect(cfg({ steps: [{ step: 'validate' }, { step: 'validate' }] }).fields.steps).toContain('more than once');
    expect(Object.keys(cfg({ steps: Array(MAX_STEPS + 1).fill({ step: 'validate' }) }).fields)).toEqual(['steps']);
  });
  it('checkCopy needs a name and takes an optional description', () => {
    expect(checkCopy(v, { name: 'Copy of standard' })).toEqual({ name: 'Copy of standard', description: undefined });
    expect(() => checkCopy(v, {})).toThrow('VALIDATION_FAILED');
    expect(() => checkCopy(v, { name: 'ok', extra: 1 })).toThrow('VALIDATION_FAILED');
  });
  it('sameSettings tells a real change from the same list', () => {
    const a = plain(['validate', 'extract']);
    expect(sameSettings(a, plain(['validate', 'extract']))).toBe(true);
    expect(sameSettings(a, plain(['extract', 'validate']))).toBe(false);
    expect(sameSettings(a, [{ ...a[0], options: { max_pages: 5 } }, a[1]])).toBe(false);
    expect(sameSettings(a, [{ ...a[0], enabled: false }, a[1]])).toBe(false);
  });
});
