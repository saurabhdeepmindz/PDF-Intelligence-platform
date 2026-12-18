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
import { DocumentIntake } from './document-intake';
import { DuplicateDetectionService } from './duplicate-detection.service';

const TA = { userId: 'ta-1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const OWN = { defaultProfile: 'extract_and_structure', maxUploadBytes: 1_000_000, enabledModules: ['documents'], duplicatePolicy: 'allow' as const, reuseDuplicateResults: false, allowedHosts: [], maxBatchFiles: 20, maxBatchBytes: 50_000_000 };
const FIELDS = { title: 'T', tags: [], metadata: {}, profile: 'extract_and_structure' };
const pdf = (pages: number): Buffer => Buffer.from(`%PDF-1.6\n${Array.from({ length: pages }, (_, i) => `${i + 1} 0 obj\n<< /Type /Page >>\nendobj\n`).join('')}%%EOF`);

function build() {
  const repo = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const written: Record<string, unknown>[] = [];
  const intake = new DocumentIntake(repo, storage, new FakeJobStart(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, new DuplicateDetectionService(repo));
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
  it('accepts a document inside the limits and records its pages and version', async () => {
    const s = build();
    const r = await s.intake.accept(TA, { fields: FIELDS, name: 'a.pdf', bytes: pdf(6) }, { ...OWN, maxPages: 6 });
    expect(r.document.status).toBe('Queued');
    expect(s.written.at(-1)).toMatchObject({ action: 'document.uploaded', detail: { pages: 6, pdf_version: '1.6' } });
  });
});
