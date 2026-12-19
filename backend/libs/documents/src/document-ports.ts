/**
 * @file    document-ports.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The ports the document services call. In plain words: where the file bytes are kept and how a processing job is started; stand-ins fill both until the real store and queue are built.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-01
 * @subtask  ST-ING01-001-BE-02
 */


import type { Caller } from '@pdf/tenancy';
import type { IngestionSettings } from './document-rules';

/** Where the bytes of a document are kept. Object storage replaces the stand-in on the production environment. */
export interface DocumentStoragePort {
  /** Keeps the bytes and returns the key they can be read back with. */
  put(tenantId: string, documentId: string, bytes: Buffer): Promise<string>;
  remove(key: string): Promise<void>;
  /** Keeps one part of a large upload; a part sent again replaces the earlier one. Returns the key. */
  putPart(tenantId: string, uploadId: string, partNumber: number, bytes: Buffer): Promise<string>;
  /** Joins the parts, in the order given, into the document and returns its key, size and SHA-256. */
  join(tenantId: string, documentId: string, partKeys: string[]): Promise<{ key: string; sizeBytes: number; sha256: string }>;
  removeMany(keys: string[]): Promise<void>;
  /** The bytes of a file of this tenant; a key that does not start with the tenant identifier is refused. */
  read(tenantId: string, key: string): Promise<Buffer>;
}

/** What the tenant settings say about uploads: default profile, largest file (the platform maximum is the ceiling) and the modules switched on. */
export interface IngestionSettingsPort { of(tenantId: string): Promise<IngestionSettings> }

/** Starts the processing job of a document with the pipeline its profile names. */
export interface JobStartPort {
  start(caller: Caller, documentId: string, profile: string, key?: string): Promise<{ jobId: string }>;
}

/** A fetch that did not give a file. `reason` is plain words for the caller and holds no address, token or system detail. */
export class FetchFailure extends Error {
  constructor(readonly reason: string) { super('FETCH_FAILED'); }
}

/** Fetches the bytes of a document from a web address. The token, when given, is sent to that address only. */
export interface DocumentFetcherPort { fetch(request: { url: URL; token?: string; maxBytes: number }): Promise<Buffer> }

/** What a malware scanner says about a file. */
export type ScanVerdict = { clean: true } | { clean: false; signature: string };
/** The scanning engine. It can be replaced by the engine the customer approves; the platform only asks whether the bytes are clean. */
export interface MalwareScannerPort { scan(bytes: Buffer): Promise<ScanVerdict> }

/** The result of opening a protected PDF with a password. */
export type OpenResult = { kind: 'opened'; bytes: Buffer } | { kind: 'wrong_password' };
/** Opens a password protected PDF and returns a copy that is not protected. The password is used for this call only and is never kept or logged. */
export interface PdfOpenerPort { open(bytes: Buffer, password: string): Promise<OpenResult> }

export interface TenantStatusPort { statusOf(tenantId: string): Promise<string | undefined> }
