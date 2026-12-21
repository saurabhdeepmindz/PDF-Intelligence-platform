/**
 * @file    ocr-fixture.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * What the tests of the text-recognition route share. In plain words: callers, scanned pages and a builder that sets up a document, the stores and the recognition service in memory.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { NativePdfReader } from '../extraction/native-pdf-reader';
import { StandInBitmapEngine } from '../ocr/bitmap-engine';
import { StandInHandwriting } from '../ocr/handwriting';
import type { OcrEngineChooser, OcrEnginePort } from '../ocr/ocr-model';
import { DuplicateDetectionService } from '../services/duplicate-detection.service';
import { OcrForScannedPagesService } from '../services/ocr-for-scanned-pages.service';
import { SingleFileUploadService } from '../services/single-file-upload.service';
import { TextExtractionService } from '../services/text-extraction.service';
import { InMemoryContent } from './in-memory-content';
import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from './in-memory-documents';
import { InMemoryOcrResults } from './in-memory-ocr';
import { buildScanPdf } from './scan-builder';
import type { ScanPageSpec } from './scan-builder';

export const T1 = '00000000-0000-4000-8000-000000000001';
export const T2 = '00000000-0000-4000-8000-000000000002';
export const TA = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: T1, role: 'A4' };
export const OTHER = { userId: '00000000-0000-4000-8000-0000000000b1', tenantId: T2, role: 'A4' };
export const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
export const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
export const SCANS: ScanPageSpec[] = [{ lines: [{ x: 30, y: 40, text: 'INVOICE 17' }] }, { text: 'Typed page' }, { lines: [{ x: 30, y: 40, text: 'PAGE THREE' }], flate: true }];

export async function build(pages: ScanPageSpec[] = SCANS, engine: OcrEnginePort = new StandInBitmapEngine(), tenantLanguages: string[] = ['en'], withHand = false, chooser?: OcrEngineChooser, flagBelow?: number) {
  const docs = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } };
  const idempotency = { intercept: async <T>(_t: string, _k: string, run: () => Promise<T>): Promise<T> => run() };
  const settings = { of: async () => ({ defaultProfile: 'extract_and_structure', maxUploadBytes: 25 * 1024 * 1024, enabledModules: ['documents'], duplicatePolicy: 'allow' as const, reuseDuplicateResults: false, allowedHosts: [], maxPages: 5000 }) } as never;
  const upload = new SingleFileUploadService(docs, storage, new FakeJobStart(), { statusOf: async () => 'active' }, new RequestValidator(), audit, idempotency as never, settings, new DuplicateDetectionService(docs));
  const made = await upload.createDocument(TA, { fields: { title: 'Scan' }, file: { name: 's.pdf', contentType: 'application/pdf', bytes: buildScanPdf(pages) } });
  const text = new TextExtractionService(new InMemoryContent(), docs, storage, new NativePdfReader(), { statusOf: async () => 'active' }, new RequestValidator(), audit);
  const results = new InMemoryOcrResults();
  return { service: new OcrForScannedPagesService(text, results, docs, storage, engine, { of: async () => ({ languages: tenantLanguages, flagBelow }) }, audit, withHand ? new StandInHandwriting(engine) : undefined, chooser), id: made.document.id, written, results };
}
