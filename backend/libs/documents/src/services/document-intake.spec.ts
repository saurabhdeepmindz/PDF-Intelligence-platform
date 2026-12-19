/**
 * @file    document-intake.spec.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * Tests of the first checks inside the shared intake. In plain words: a file that is not a PDF or passes a limit is refused before anything is kept, the refusal and the pages of an accepted file are recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-VAL01-002
 * @ac       AC-VAL-01, AC-VAL-02, AC-VAL-03, AC-VAL-05, AC-VAL-06, AC-VAL-07, AC-VAL-08, AC-SEC-VAL-02, AC-SEC-VAL-04
 * @contract none
 * @subtask  ST-VAL01-001-BE-02, ST-VAL01-002-BE-02
 */


import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import type { MalwareScannerPort, OpenResult } from '../document-ports';
import { DocumentIntake } from './document-intake';
import { DuplicateDetectionService } from './duplicate-detection.service';

const TA = { userId: 'ta-1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const OWN = { defaultProfile: 'extract_and_structure', maxUploadBytes: 1_000_000, enabledModules: ['documents'], duplicatePolicy: 'allow' as const, reuseDuplicateResults: false, allowedHosts: [], maxBatchFiles: 20, maxBatchBytes: 50_000_000 };
const FIELDS = { title: 'T', tags: [], metadata: {}, profile: 'extract_and_structure' };
const pdf = (pages: number): Buffer => Buffer.from(`%PDF-1.6\n${Array.from({ length: pages }, (_, i) => `${i + 1} 0 obj\n<< /Type /Page >>\nendobj\n`).join('')}%%EOF`);

const LOCKED = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R /Encrypt 9 0 R >>\n%%EOF\n');
const opener = { open: async (bytes: Buffer, password: string): Promise<OpenResult> => password === 'right' ? { kind: 'opened', bytes: Buffer.from(bytes.toString('latin1').replace('/Encrypt', '/Opened.'), 'latin1') } : { kind: 'wrong_password' } };

const scanner: MalwareScannerPort = { scan: async (b) => (b.includes('VIRUS') ? { clean: false, signature: 'Test.Virus' } : { clean: true }) };

function build(withOpener = true) {
  const repo = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const written: Record<string, unknown>[] = [];
  const intake = new DocumentIntake(repo, storage, new FakeJobStart(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, new DuplicateDetectionService(repo), withOpener ? opener : undefined, scanner);
  return { repo, storage, written, intake };
}

describe('DocumentIntake first checks', () => {
  it('refuses a file that is not a PDF before anything is kept and records the check, not the content', async () => {
    const s = build();
    await expect(s.intake.accept(TA, { fields: FIELDS, name: 'a.pdf', bytes: Buffer.from('MZ secret content') }, OWN)).rejects.toMatchObject({ message: 'VALIDATION_FAILED', fields: [{ field: 'file', problem: 'is not a PDF document' }] });
    expect(s.repo.rows).toHaveLength(0);
    expect(s.storage.files.size).toBe(0);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', result: 'refused', detail: { code: 'VALIDATION_FAILED', check: 'signature' } });
    expect(JSON.stringify(s.written)).not.toContain('secret content');
  });
  it('refuses a document over the page limit of the tenant, naming the limit, the value found and the value allowed', async () => {
    const s = build();
    await expect(s.intake.accept(TA, { fields: FIELDS, name: 'a.pdf', bytes: pdf(7) }, { ...OWN, maxPages: 6 })).rejects.toMatchObject({ fields: [{ field: 'file', problem: expect.stringContaining('found 7, allowed 6') }] });
    expect(s.written.at(-1)).toMatchObject({ detail: { check: 'pages', limit: 'max_pages', found: 7, allowed: 6 } });
    expect(s.repo.rows).toHaveLength(0);
  });
  it('refuses a file over the size limit of the tenant', async () => {
    const s = build();
    await expect(s.intake.accept(TA, { fields: FIELDS, name: 'a.pdf', bytes: pdf(3) }, { ...OWN, maxUploadBytes: 20 })).rejects.toMatchObject({ fields: [{ problem: expect.stringContaining('allowed') }] });
    expect(s.written.at(-1)).toMatchObject({ detail: { check: 'size', limit: 'max_upload_mb' } });
  });
  it('keeps the original beside a repaired copy of a cut file and writes the repair into the history', async () => {
    const s = build();
    const cut = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n2 0 obj\n<< /Length 9 >>\nstream\nhalf');
    const copy = Buffer.from(cut);
    const r = await s.intake.accept(TA, { fields: FIELDS, name: 'cut.pdf', bytes: cut }, OWN);
    expect(s.storage.files.get(r.document.storageKey)).toEqual(copy);
    const repaired = s.storage.files.get(r.document.repairedStorageKey as string) as Buffer;
    expect(repaired.toString('latin1')).toMatch(/endobj\n%%EOF\n$/);
    expect(r.document.repairNote).toMatch(/^Repaired on intake: the end marker %%EOF is missing.*Not recovered/);
    expect(s.repo.events[0].event.reason).toBe(r.document.repairNote);
  });
  it('refuses a file that cannot be repaired before anything is kept', async () => {
    const s = build();
    await expect(s.intake.accept(TA, { fields: FIELDS, name: 'dead.pdf', bytes: Buffer.from('%PDF-1.7\nnothing complete here') }, OWN)).rejects.toMatchObject({ fields: [{ field: 'file', problem: expect.stringContaining('damaged and cannot be repaired') }] });
    expect(s.storage.files.size).toBe(0);
    expect(s.written.at(-1)).toMatchObject({ detail: { check: 'corruption' } });
  });
  it('refuses a protected file with no password, or with a wrong one, and keeps nothing', async () => {
    const s = build();
    await expect(s.intake.accept(TA, { fields: FIELDS, name: 'l.pdf', bytes: LOCKED }, OWN)).rejects.toMatchObject({ fields: [{ field: 'file', problem: expect.stringContaining('password protected') }] });
    await expect(s.intake.accept(TA, { fields: FIELDS, name: 'l.pdf', bytes: LOCKED, password: 'guess-one' }, OWN)).rejects.toMatchObject({ fields: [{ field: 'password', problem: 'does not open this file' }] });
    expect(s.storage.files.size).toBe(0);
    expect(s.written.map((w) => (w.detail as { reason: string }).reason)).toEqual(['no_password', 'wrong_password']);
    expect(JSON.stringify(s.written)).not.toContain('guess-one');
  });
  it('opens a protected file with the right password, keeps both copies and never records the password', async () => {
    const s = build();
    const r = await s.intake.accept(TA, { fields: FIELDS, name: 'l.pdf', bytes: LOCKED, password: 'right' }, OWN);
    expect(s.storage.files.get(r.document.storageKey)).toEqual(LOCKED);
    expect((s.storage.files.get(r.document.repairedStorageKey as string) as Buffer).toString('latin1')).toContain('/Opened.');
    expect(r.document.repairNote).toMatch(/Opened with the password supplied with the request/);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.uploaded', detail: { opened_protected_file: true } });
    expect(JSON.stringify([s.written, r.document])).not.toContain('right"');
  });
  it('refuses a protected file when there is no way to open it, even with a password', async () => {
    const s = build(false);
    await expect(s.intake.accept(TA, { fields: FIELDS, name: 'l.pdf', bytes: LOCKED, password: 'right' }, OWN)).rejects.toMatchObject({ fields: [{ field: 'file' }] });
  });
  it('puts a file with a script in quarantine: kept, not queued, with the reason and an audit entry', async () => {
    const s = build();
    const bad = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog /OpenAction << /S /JavaScript /JS (x) >> >>\nendobj\n%%EOF\n');
    const r = await s.intake.accept(TA, { fields: FIELDS, name: 'bad.pdf', bytes: bad }, OWN);
    expect(r).toMatchObject({ quarantined: true, jobId: '', document: { status: 'Quarantined', statusReason: 'Quarantined: the file contains an embedded script (JavaScript).' } });
    expect(s.storage.files.get(r.document.storageKey)).toEqual(bad);
    expect(s.repo.events[0].event).toMatchObject({ status: 'Quarantined', reason: expect.stringContaining('JavaScript') });
    expect(s.written.at(-1)).toMatchObject({ action: 'document.quarantined', detail: { reasons: ['contains an embedded script (JavaScript)'] } });
  });
  it('puts a file the scanner reports in quarantine, and a clean one goes on', async () => {
    const s = build();
    const r = await s.intake.accept(TA, { fields: FIELDS, name: 'v.pdf', bytes: Buffer.from('%PDF-1.7\n1 0 obj\n<< /Note (VIRUS) >>\nendobj\n%%EOF\n') }, OWN);
    expect(r.quarantined).toBe(true);
    expect(r.document.statusReason).toBe('Quarantined: the file was reported by the scanner as Test.Virus.');
    expect((await s.intake.accept(TA, { fields: FIELDS, name: 'c.pdf', bytes: pdf(2) }, OWN)).document.status).toBe('Queued');
  });
  it('keeps the class of a file with readable text, and none when no page can be seen', async () => {
    const s = build();
    const text = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 30 >>\nstream\nBT /F1 12 Tf (Hello) Tj ET\nendstream\nendobj\n%%EOF\n');
    const a = await s.intake.accept(TA, { fields: FIELDS, name: 'a.pdf', bytes: text }, OWN);
    expect(a.document).toMatchObject({ classification: 'native', classificationSource: 'detected' });
    expect(a.document.pageClasses).toBeUndefined();
    expect(s.written.at(-1)).toMatchObject({ detail: { classification: 'native' } });
    expect((await s.intake.accept(TA, { fields: FIELDS, name: 'b.pdf', bytes: Buffer.from('%PDF-1.7\n%%EOF') }, OWN)).document.classification).toBeUndefined();
  });
  it('keeps the standards report, and refuses a file that fails only when the tenant says so', async () => {
    const s = build();
    const r = await s.intake.accept(TA, { fields: FIELDS, name: 'a.pdf', bytes: pdf(1) }, { ...OWN, conformanceStandards: ['pdfa'] });
    expect(r.document.conformance?.[0]).toMatchObject({ standard: 'pdfa', conforms: false });
    expect((await s.intake.accept(TA, { fields: FIELDS, name: 'b.pdf', bytes: pdf(2) }, { ...OWN, conformanceStandards: [] })).document.conformance).toBeUndefined();
    await expect(s.intake.accept(TA, { fields: FIELDS, name: 'c.pdf', bytes: pdf(3) }, { ...OWN, conformanceStandards: ['pdfa'], conformanceBlock: true })).rejects.toMatchObject({ fields: [{ field: 'file', problem: expect.stringContaining('PDF/A (archiving): A-03') }] });
    expect(s.written.at(-1)).toMatchObject({ detail: { check: 'conformance' } });
  });
  it('accepts a document inside the limits and records its pages and version', async () => {
    const s = build();
    const r = await s.intake.accept(TA, { fields: FIELDS, name: 'a.pdf', bytes: pdf(6) }, { ...OWN, maxPages: 6 });
    expect(r.document.status).toBe('Queued');
    expect(s.written.at(-1)).toMatchObject({ action: 'document.uploaded', detail: { pages: 6, pdf_version: '1.6' } });
  });
});
