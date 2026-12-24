/**
 * @file    export-request.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the export request. In plain words: these tests prove that only the five formats are accepted and that no other field may be sent.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/export-request.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-05
 */


import { exportRequest } from './export-request';

const fields = (i: unknown): string[] => { const r = exportRequest(i); return Array.isArray(r) ? r.map((p) => p.field) : []; };

describe('exportRequest (US-GEN01-001)', () => {
  it.each(['json', 'markdown', 'html', 'text', 'docx', 'pdf', 'xlsx', 'pptx'])('accepts %s', (format) => { expect(exportRequest({ format })).toEqual({ format, assemble: false }); });
  it('asks for a clean document only in pdf or docx (US-GEN01-005, AC-GEN-19)', () => {
    expect(exportRequest({ format: 'pdf', assemble: true })).toEqual({ format: 'pdf', assemble: true });
    expect(exportRequest({ format: 'docx', assemble: true })).toEqual({ format: 'docx', assemble: true });
    expect(exportRequest({ format: 'json', assemble: false })).toEqual({ format: 'json', assemble: false });
    expect(fields({ format: 'json', assemble: true })).toEqual(['format']);
    expect(fields({ format: 'html', assemble: true })).toEqual(['format']);
    expect(fields({ format: 'pdf', assemble: 'yes' })).toEqual(['assemble']);
    expect(fields({ format: 'xlsx', assemble: true })).toEqual(['format']);
    expect(fields({ format: 'pptx', assemble: true })).toEqual(['format']);
  });
  it('refuses a missing, unknown or wrongly typed format (AC-GEN-02)', () => {
    for (const bad of [{}, { format: 'rtf' }, { format: 'JSON' }, { format: 5 }, { format: null }, { format: ['json'] }, { format: 'json ' }]) expect(fields(bad)).toEqual(['format']);
  });
  it('refuses any other field (AC-SEC-GEN-02)', () => {
    expect(fields({ format: 'json', tenant_id: 'x', path: '../x' })).toEqual(['tenant_id', 'path']);
  });
  it('refuses a body that is not an object', () => { for (const bad of [null, undefined, 'json', 5, ['json']]) expect(fields(bad)).toEqual(['(body)']); });
});
