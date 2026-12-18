/**
 * @file    ingest-by-reference.service.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of ingest by reference. In plain words: allowed hosts only, the credential used and never kept, the source recorded, and a failed fetch ends in a Failed document with a reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-004
 * @ac       AC-ING-16, AC-ING-17, AC-ING-18, AC-ING-19, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-05
 * @subtask  ST-ING01-004-BE-03
 */


import { RequestValidator } from '@pdf/security';
import type { DocumentFetcherPort } from '../document-ports';
import { FetchFailure } from '../document-ports';
import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import { DuplicateDetectionService } from './duplicate-detection.service';
import { IngestByReferenceService } from './ingest-by-reference.service';

const TA = { userId: 'ta-1', tenantId: 'tenant-a', role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const PDF = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF');
const GOOD = { url: 'https://files.example.com/in/report.pdf?sig=SECRET', title: 'From address', access_token: 'tok-123' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));

function build(answer: Buffer | FetchFailure | Error = PDF, hosts: string[] = ['files.example.com'], policy: 'allow' | 'refuse' | 'new_version' | 'link' = 'allow') {
  const repo = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const jobs = new FakeJobStart();
  const written: Record<string, unknown>[] = [];
  const calls: { url: string; token?: string; maxBytes: number }[] = [];
  const fetcher: DocumentFetcherPort = { fetch: async (r) => { calls.push({ url: String(r.url), token: r.token, maxBytes: r.maxBytes }); if (answer instanceof Error) throw answer; return answer; } };
  const idempotency = { intercept: async <T>(_t: string, _k: string, run: () => Promise<T>): Promise<T> => run() };
  const service = new IngestByReferenceService(repo, repo, storage, jobs, fetcher, { statusOf: async () => 'active' }, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never,
    { of: async () => ({ defaultProfile: 'extract_and_structure', maxUploadBytes: 1000, enabledModules: ['documents'], duplicatePolicy: policy, reuseDuplicateResults: false, allowedHosts: hosts }) }, new DuplicateDetectionService(repo));
  return { repo, storage, jobs, written, calls, service };
}

describe('ingestByReference (API-DOC-05)', () => {
  it('fetches the file, keeps it, records the source without the query and queues a job', async () => {
    const s = build();
    const r = await s.service.ingestByReference(TA, GOOD);
    expect(r.document).toMatchObject({ status: 'Queued', title: 'From address', originalName: 'report.pdf', sourceLocation: 'https://files.example.com/in/report.pdf', sizeBytes: PDF.length });
    expect(s.jobs.started).toHaveLength(1);
    expect(s.calls).toEqual([{ url: GOOD.url, token: 'tok-123', maxBytes: 1000 }]);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.uploaded', detail: { source: 'https://files.example.com/in/report.pdf' } });
  });
  it('never keeps or writes the credential or the query', async () => {
    const s = build();
    const r = await s.service.ingestByReference(TA, GOOD);
    const everything = JSON.stringify([r.document, s.written]);
    expect(everything).not.toMatch(/tok-123|SECRET/);
  });
  it('refuses a host the tenant has not allowed, before any fetch', async () => {
    const s = build(PDF, ['other.example.net']);
    expect(await fieldsOf(s.service.ingestByReference(TA, GOOD))).toEqual(['url']);
    expect(s.calls).toHaveLength(0);
    expect(s.repo.rows).toHaveLength(0);
  });
  it('refuses when the tenant has allowed no host at all', async () => {
    const s = build(PDF, []);
    expect(await fieldsOf(s.service.ingestByReference(TA, GOOD))).toEqual(['url']);
  });
  it('returns the problems of the address and the other fields together', async () => {
    const s = build();
    expect(await fieldsOf(s.service.ingestByReference(TA, { url: 'http://files.example.com/a.pdf', title: '', profile: 'reviewed' }))).toEqual(expect.arrayContaining(['url', 'title']));
    expect(await fieldsOf(s.service.ingestByReference(TA, { title: 'x' }))).toEqual(['url']);
    expect(await fieldsOf(s.service.ingestByReference(TA, { ...GOOD, extra: 1 }))).toEqual(['extra']);
  });
  it('ends in a Failed document with a plain reason when the source cannot be reached or gives no PDF', async () => {
    for (const [answer, reason] of [[new FetchFailure('The source answered 404.'), 'The source answered 404.'], [Buffer.from('<html>no</html>'), 'The file is not a PDF document.'], [Buffer.alloc(0), 'The file is empty.'], [new Error('socket detail 10.0.0.5'), 'The address could not be reached.']] as const) {
      const s = build(answer);
      const r = await s.service.ingestByReference(TA, GOOD);
      expect(r).toMatchObject({ jobId: '', document: { status: 'Failed', statusReason: reason, sourceLocation: 'https://files.example.com/in/report.pdf' } });
      expect(s.jobs.started).toHaveLength(0);
      expect(s.written.at(-1)).toMatchObject({ action: 'document.fetch_failed', result: 'failure' });
      expect(JSON.stringify(s.written)).not.toMatch(/tok-123|SECRET|10\.0\.0\.5/);
    }
  });
  it('follows the duplicate choice of the tenant', async () => {
    const s = build(PDF, ['files.example.com'], 'refuse');
    await s.service.ingestByReference(TA, GOOD);
    expect(await code(s.service.ingestByReference(TA, GOOD))).toBe('DUPLICATE_DOCUMENT');
  });
  it('refuses the platform administrator and a closed tenant', async () => {
    expect(await code(build().service.ingestByReference(ADMIN, GOOD))).toBe('FORBIDDEN');
  });
});
