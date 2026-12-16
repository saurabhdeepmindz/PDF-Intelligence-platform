/**
 * @file    database.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The status rows in PostgreSQL. In plain words: the only code that reads the job of a document and writes status changes; every query names the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/processing-status-tracking/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-009
 * @ac       AC-ING-38, AC-ING-39, AC-ING-40, AC-ING-41, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-009-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { DocumentStatus } from '../../document-rules';
import type { JobProgress } from '../../status-rules';
import { documentRow } from '../single-file-upload';
import type { DocumentRow } from '../single-file-upload';
import type { ProcessingStatusTrackingRepository, StatusEvent } from './contract';

export class PrismaProcessingStatusTrackingRepository implements ProcessingStatusTrackingRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, id: string): Promise<DocumentRow | undefined> {
    const r = await this.db.document.findFirst({ where: { id, tenantId, deletedAt: null } });
    return r ? documentRow(r) : undefined;
  }

  async jobProgress(tenantId: string, jobId: string): Promise<JobProgress | undefined> {
    const j = await this.db.job.findFirst({ where: { id: jobId, tenantId }, include: { steps: { orderBy: { position: 'asc' } } } });
    return j ? { state: j.state, steps: j.steps.map((s) => ({ step: s.step, state: s.state, errorCode: s.errorCode ?? undefined })) } : undefined;
  }

  async recordStatus(tenantId: string, id: string, status: DocumentStatus, reason?: string): Promise<boolean> {
    return this.db.$transaction(async (tx) => {
      const changed = await tx.document.updateMany({ where: { id, tenantId, deletedAt: null, NOT: { status } }, data: { status, statusReason: reason ?? null, updatedAt: new Date() } });
      if (changed.count > 0) await tx.documentStatusEvent.create({ data: { documentId: id, tenantId, status, reason: reason ?? null } });
      return changed.count > 0;
    });
  }

  async history(tenantId: string, id: string): Promise<StatusEvent[]> {
    const rows = await this.db.documentStatusEvent.findMany({ where: { documentId: id, tenantId }, orderBy: [{ at: 'asc' }, { id: 'asc' }] });
    return rows.map((r) => ({ status: r.status as DocumentStatus, reason: r.reason ?? undefined, at: r.at }));
  }
}
