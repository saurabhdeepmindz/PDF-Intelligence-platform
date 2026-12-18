/**
 * @file    bulk-batch-upload.dto.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The request and answer shapes of the batch routes. In plain words: the multipart parts become files and fields; the answers carry the batch number, each file and the counts.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/bulk-batch-upload.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-002
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @subtask  ST-ING01-002-BE-04
 */


import type { BatchCreated, BatchDetail, BatchInput, BatchSummary } from '@pdf/documents';
import type { MultipartPart } from '../../http/multipart';

const jsonOf = (text: string): unknown => { try { return JSON.parse(text); } catch { return { __invalid: true }; } };

export class BulkBatchUploadDto {
  /** Parts named "file" (or "files") that carry a file name are the files; the text parts are fields for every document; "title" names the batch. */
  static fromParts(parts: MultipartPart[]): BatchInput {
    const fields: Record<string, unknown> = {};
    const files: BatchInput['files'] = [];
    const tags: string[] = [];
    let tagsAsList: unknown;
    for (const p of parts) {
      if ((p.name === 'file' || p.name === 'files') && p.filename !== undefined) { files.push({ name: p.filename, contentType: p.contentType ?? '', bytes: p.data }); continue; }
      const text = p.data.toString('utf8');
      if (p.name === 'tags') { if (text.trimStart().startsWith('[')) tagsAsList = jsonOf(text); else tags.push(text); continue; }
      if (p.name === 'metadata') { fields.metadata = jsonOf(text); continue; }
      fields[p.name === 'title' ? 'batch_title' : p.name] = text;
    }
    if (tagsAsList !== undefined) fields.tags = tagsAsList; else if (tags.length) fields.tags = tags;
    return { fields, files };
  }

  static toCreated(r: BatchCreated): Record<string, unknown> {
    const accepted = r.files.filter((f) => f.accepted).length;
    return {
      batch_id: r.batch.id, status_path: `/api/v1/batches/${r.batch.id}`, file_count: r.files.length, accepted, refused: r.files.length - accepted,
      files: r.files.map((f) => ({ file_name: f.fileName, accepted: f.accepted, document_id: f.documentId ?? null, job_id: f.jobId ?? null, duplicate_of: f.duplicateOf ?? null, quarantined: f.quarantined ?? false, reason: f.reason ?? null })),
    };
  }

  private static head(s: BatchSummary): Record<string, unknown> {
    const b = s.batch;
    return { batch_id: b.id, title: b.title ?? null, file_count: b.fileCount, total_bytes: b.totalBytes, refused: b.refused.length, created_at: b.createdAt.toISOString(), counts: s.counts };
  }

  static toSummary(s: BatchSummary): Record<string, unknown> {
    return BulkBatchUploadDto.head(s);
  }

  static toDetail(d: BatchDetail): Record<string, unknown> {
    return {
      ...BulkBatchUploadDto.head(d),
      files: d.files.map((f) => ({ document_id: f.id, file_name: f.originalName, status: f.statusNow, reason: f.reasonNow ?? null })),
      refused_files: d.batch.refused.map((r) => ({ file_name: r.fileName, reason: r.reason })),
    };
  }
}
