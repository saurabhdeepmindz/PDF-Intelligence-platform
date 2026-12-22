/**
 * @file    structure-fixture.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Shared setup of the structuring tests. In plain words: builds a real PDF, uploads it for a tenant and returns the layout service that reads it, with a sample report.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-002
 * @ac       AC-STR-05, AC-STR-06, AC-STR-07, AC-STR-08
 * @contract API-CNT-06
 * @subtask  ST-STR01-001-BE-01
 */


import { RequestValidator } from '@pdf/security';
import { NativePdfReader } from '../extraction/native-pdf-reader';
import { LayoutAnalysisService } from '../services/layout-analysis.service';
import { DuplicateDetectionService } from '../services/duplicate-detection.service';
import { SingleFileUploadService } from '../services/single-file-upload.service';
import { TextExtractionService } from '../services/text-extraction.service';
import { InMemoryContent } from './in-memory-content';
import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from './in-memory-documents';
import { buildPdf } from './pdf-builder';
import type { BuildOptions, PageSpec } from './pdf-builder';

export const T1 = '00000000-0000-4000-8000-000000000001';
export const T2 = '00000000-0000-4000-8000-000000000002';
export const TA = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: T1, role: 'A4' };
export const OTHER = { userId: '00000000-0000-4000-8000-0000000000b1', tenantId: T2, role: 'A4' };
export const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
export const code = (p: Promise<unknown>): Promise<string> => p.then(() => 'OK', (e: Error) => e.message);
export const body = (y: number, text = 'Ordinary body words of the text that go on for a while.') => ({ x: 72, y, text, size: 11 });
export const REPORT: PageSpec[] = [
  { items: [{ x: 72, y: 715, text: 'Annual Report', size: 24, font: 'F2' }, { x: 72, y: 685, text: '1 Introduction', size: 16, font: 'F2' }, body(655), body(640), { x: 72, y: 610, text: '1.1 Purpose', size: 13, font: 'F2' }, body(580), body(565)] },
  { items: [{ x: 72, y: 715, text: '2 Results', size: 16, font: 'F2' }, body(690), body(675), { x: 72, y: 650, text: '2.1 Detail', size: 13, font: 'F2' }, body(620), body(605)] },
];

/** Uploads a real PDF for tenant T1 and returns the layout service that reads it, with the id of the document. */
export const build = (pages: PageSpec[] = REPORT, options: BuildOptions = {}) => buildFrom(buildPdf(pages, options));

/** Uploads the given PDF bytes for tenant T1 and returns the layout service, the document id and the stores. */
export async function buildFrom(bytes: Buffer): Promise<{ layout: LayoutAnalysisService; id: string; docs: InMemoryDocuments; storage: InMemoryStorage }> {
  const docs = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const audit = { write: async () => undefined };
  const idempotency = { intercept: async <T>(_t: string, _k: string, run: () => Promise<T>): Promise<T> => run() };
  const settings = { of: async () => ({ defaultProfile: 'extract_and_structure', maxUploadBytes: 25 * 1024 * 1024, enabledModules: ['documents'], duplicatePolicy: 'allow' as const, reuseDuplicateResults: false, allowedHosts: [], maxPages: 5000, maxBatchFiles: 20, maxBatchBytes: 50_000_000 }) } as never;
  const upload = new SingleFileUploadService(docs, storage, new FakeJobStart(), { statusOf: async () => 'active' }, new RequestValidator(), audit, idempotency as never, settings, new DuplicateDetectionService(docs));
  const made = await upload.createDocument(TA, { fields: { title: 'Report' }, file: { name: 'r.pdf', contentType: 'application/pdf', bytes } });
  const text = new TextExtractionService(new InMemoryContent(), docs, storage, new NativePdfReader(), { statusOf: async () => 'active' }, new RequestValidator(), audit);
  return { layout: new LayoutAnalysisService(text), id: made.document.id, docs, storage };
}
