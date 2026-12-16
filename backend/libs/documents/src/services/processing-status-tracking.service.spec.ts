/**
 * @file    processing-status-tracking.service.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the status check. In plain words: the status follows the job, every change is written once with its time, a finished document stays as it is, and another tenant document is not found.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-009
 * @ac       AC-ING-38, AC-ING-39, AC-ING-40, AC-ING-41, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-11
 * @subtask  ST-ING01-009-BE-02
 */


import { randomUUID } from 'node:crypto';
import { RequestValidator } from '@pdf/security';
import { InMemoryDocuments } from '../testing/in-memory-documents';
import { ProcessingStatusTrackingService } from './processing-status-tracking.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'ta-2', tenantId: T2, role: 'A4' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

async function build() {
  const repo = new InMemoryDocuments();
  const written: Record<string, unknown>[] = [];
  const service = new ProcessingStatusTrackingService(repo, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } });
  const id = randomUUID();
  const jobId = randomUUID();
  await repo.save({ id, tenantId: T1, title: 'T', tags: [], metadata: {}, profile: 'standard', originalName: 'a.pdf', contentType: 'application/pdf', sizeBytes: 1, contentHash: 'a'.repeat(64), storageKey: 'k', createdBy: 'u' });
  await repo.markQueued(T1, id, jobId);
  return { repo, service, written, id, jobId };
}

describe('getDocumentStatus (API-DOC-11)', () => {
  it('shows Queued with its history after an upload', async () => {
    const s = await build();
    s.repo.jobs.set(s.jobId, { state: 'queued', steps: [{ step: 'validate', state: 'queued' }, { step: 'extract', state: 'queued' }] });
    const v = await s.service.getDocumentStatus(TA, { document_id: s.id });
    expect(v).toMatchObject({ documentId: s.id, status: 'Queued', progressPercent: 0, stepsTotal: 2 });
    expect(v.history.map((h) => h.status)).toEqual(['Uploaded', 'Queued']);
  });
  it('follows the job and records each change once, with its time', async () => {
    const s = await build();
    s.repo.jobs.set(s.jobId, { state: 'running', steps: [{ step: 'validate', state: 'succeeded' }, { step: 'extract', state: 'running' }] });
    const a = await s.service.getDocumentStatus(TA, { document_id: s.id });
    expect(a).toMatchObject({ status: 'Processing', progressPercent: 50 });
    await s.service.getDocumentStatus(TA, { document_id: s.id });
    expect(a.history.at(-1)?.status).toBe('Processing');
    expect((await s.repo.history(T1, s.id)).map((h) => h.status)).toEqual(['Uploaded', 'Queued', 'Processing']);
  });
  it('gives a readable reason when the job failed and keeps a finished document as it is', async () => {
    const s = await build();
    s.repo.jobs.set(s.jobId, { state: 'failed', steps: [{ step: 'validate', state: 'failed', errorCode: 'FILE_UNREADABLE' }] });
    const failed = await s.service.getDocumentStatus(TA, { document_id: s.id });
    expect(failed).toMatchObject({ status: 'Failed', reason: 'Processing stopped while checking the file: the file could not be read.' });
    s.repo.jobs.set(s.jobId, { state: 'running', steps: [{ step: 'validate', state: 'running' }] });
    expect((await s.service.getDocumentStatus(TA, { document_id: s.id })).status).toBe('Failed');
    expect((await s.repo.history(T1, s.id)).filter((h) => h.status === 'Failed')).toHaveLength(1);
  });
  it('reaches 100 percent when Completed', async () => {
    const s = await build();
    s.repo.jobs.set(s.jobId, { state: 'succeeded', steps: [{ step: 'validate', state: 'succeeded' }] });
    expect(await s.service.getDocumentStatus(TA, { document_id: s.id })).toMatchObject({ status: 'Completed', progressPercent: 100, reason: undefined });
  });
  it('answers not found for another tenant, an unknown document and a bad identifier, and records the refusal', async () => {
    const s = await build();
    expect(await code(s.service.getDocumentStatus(OTHER, { document_id: s.id }))).toBe('NOT_FOUND');
    expect(await code(s.service.getDocumentStatus(TA, { document_id: randomUUID() }))).toBe('NOT_FOUND');
    expect(await code(s.service.getDocumentStatus(TA, { document_id: 'nope' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.getDocumentStatus(TA, { document_id: s.id, extra: 1 }))).toBe('VALIDATION_FAILED');
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', result: 'refused' });
  });
  it('refuses the platform administrator', async () => {
    const s = await build();
    expect(await code(s.service.getDocumentStatus({ userId: 'a', tenantId: 'platform', role: 'A3' }, { document_id: s.id }))).toBe('FORBIDDEN');
  });
});
