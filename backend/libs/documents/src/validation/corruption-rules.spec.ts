/**
 * @file    corruption-rules.spec.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * Tests of damage detection and repair. In plain words: a cut file gets its end marker back, a wrong pointer is corrected, a file with nothing to save is called unrepairable, and the original bytes are never changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-VAL01-003
 * @ac       AC-VAL-09, AC-VAL-10, AC-VAL-11, AC-VAL-12, AC-VAL-13, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04
 * @contract none
 * @subtask  ST-VAL01-003-BE-01, ST-VAL01-003-BE-02
 */


import { assessStructure, repairNote } from './corruption-rules';

const body = '%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n';
const sound = (): Buffer => {
  const table = body.length;
  return Buffer.from(`${body}xref\n0 1\n0000000000 65535 f \ntrailer\n<< /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);
};

describe('assessStructure', () => {
  it('calls a whole file sound, also a small one with no cross-reference at all', () => {
    expect(assessStructure(sound()).state).toBe('sound');
    expect(assessStructure(Buffer.from('%PDF-1.7\n% note\n%%EOF')).state).toBe('sound');
    expect(assessStructure(Buffer.from(`${body}2 0 obj\n<< /Type /XRef >>\nstream\nendstream\nendobj\nstartxref\n${body.length}\n%%EOF`)).state).toBe('sound');
  });
  it('gives a cut file its end marker back and keeps the original bytes unchanged', () => {
    const cut = sound().subarray(0, sound().length - '%%EOF\n'.length);
    const before = Buffer.from(cut);
    const r = assessStructure(cut);
    expect(r.state).toBe('repaired');
    expect(r.repaired?.toString('latin1').trimEnd().endsWith('%%EOF')).toBe(true);
    expect(cut.equals(before)).toBe(true);
    expect(r.unrecovered).toEqual([]);
  });
  it('drops what comes after the last complete object of a file cut in the middle and says so', () => {
    const r = assessStructure(Buffer.from(`${body}2 0 obj\n<< /Length 99 >>\nstream\nhalf a str`));
    expect(r.state).toBe('repaired');
    expect(r.unrecovered[0]).toMatch(/bytes after the last complete object were dropped/);
    expect(r.repaired?.toString('latin1')).toBe(`${body.trimEnd()}\n%%EOF\n`);
  });
  it('corrects a startxref pointer that leads nowhere when the table can be found', () => {
    const wrong = Buffer.from(sound().toString('latin1').replace(/startxref\n\d+/, 'startxref\n999999'));
    const r = assessStructure(wrong);
    expect(r.state).toBe('repaired');
    expect(r.findings[0]).toMatch(/startxref/);
    expect(assessStructure(r.repaired as Buffer).state).toBe('sound');
  });
  it('calls a file unrepairable when there is nothing complete to keep or no table to point at', () => {
    expect(assessStructure(Buffer.from('%PDF-1.7\n1 0 obj\n<< /Length 5 >>\nstream\nab')).state).toBe('unrepairable');
    const r = assessStructure(Buffer.from(`${body}startxref\n999999\n%%EOF`));
    expect(r.state).toBe('unrepairable');
    expect(r.unrecovered[0]).toMatch(/cross-reference table could not be found/);
  });
  it('writes a plain note for the history of the document', () => {
    const r = assessStructure(Buffer.from(`${body}2 0 obj\n<< /Length 99 >>\nstream\nhalf`));
    expect(repairNote(r)).toMatch(/^Repaired on intake: the end marker %%EOF is missing.*Not recovered: \d+ bytes/);
  });
});
