/**
 * @file    single-file-upload.dto.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The request and answer shapes of the single file upload. In plain words: turns the parts of an upload request into the fields the service checks, and a stored document into the answer of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/single-file-upload.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-01
 * @subtask  ST-ING01-001-BE-04
 */


import type { DocumentRow, UploadInput, UploadResult } from '@pdf/documents';
import type { MultipartPart } from '../../http/multipart';

const jsonOf = (text: string): unknown => { try { return JSON.parse(text); } catch { return { __invalid: true }; } };

export class SingleFileUploadDto {
  /** Text parts become fields; "tags" may repeat or hold a JSON list; "metadata" holds a JSON object; the part named "file" is the document. */
  static fromParts(parts: MultipartPart[]): UploadInput {
    const fields: Record<string, unknown> = {};
    let file: UploadInput['file'];
    const tags: string[] = [];
    let tagsAsList: unknown;
    for (const p of parts) {
      if (p.name === 'file' && p.filename !== undefined) { if (!file) file = { name: p.filename, contentType: p.contentType ?? '', bytes: p.data }; else fields.file = 'twice'; continue; }
      const text = p.data.toString('utf8');
      if (p.name === 'tags') { if (text.trimStart().startsWith('[')) tagsAsList = jsonOf(text); else tags.push(text); continue; }
      if (p.name === 'metadata') { fields.metadata = jsonOf(text); continue; }
      fields[p.name] = text;
    }
    if (tagsAsList !== undefined) fields.tags = tagsAsList; else if (tags.length) fields.tags = tags;
    return { fields, file };
  }

  static toView(d: DocumentRow): Record<string, unknown> {
    return { id: d.id, title: d.title, description: d.description ?? null, tags: d.tags, metadata: d.metadata, profile: d.profile, external_ref: d.externalRef ?? null, owner: d.owner ?? null, status: d.status, classification: d.classification ?? null, version: d.version, created_at: d.createdAt.toISOString() };
  }

  static toAccepted(r: UploadResult): Record<string, unknown> {
    return { document_id: r.document.id, job_id: r.jobId || null, status_path: `/api/v1/documents/${r.document.id}/status`, duplicate_of: r.duplicateOf ?? null, linked: r.linked ?? false, quarantined: r.quarantined ?? false };
  }
}
