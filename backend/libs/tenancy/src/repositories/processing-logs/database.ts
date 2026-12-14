/**
 * @file    database.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The database side of the log records. In plain words: the only code that writes and reads log lines in PostgreSQL; there is no way to change a line.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/processing-logs/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-012
 * @ac       AC-PIP-24, AC-PIP-25, AC-PIP-26, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-04
 * @subtask  ST-PIP01-012-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { LogLine, LogPage, NewLogLine, ProcessingLogsRepository } from './contract';

type Row = Awaited<ReturnType<PrismaClient['jobLog']['findUniqueOrThrow']>>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * PrismaProcessingLogsRepository
 * In plain words: lines are only added, read in order and removed after the keeping time; nothing changes a line that was written.
 *
 * @story    US-PIP01-012
 * @subtask  ST-PIP01-012-BE-03
 */
export class PrismaProcessingLogsRepository implements ProcessingLogsRepository {
  constructor(private readonly db: PrismaClient) {}

  async add(line: NewLogLine): Promise<LogLine> {
    return this.toLine(await this.db.jobLog.create({ data: { jobId: line.jobId, tenantId: line.tenantId, position: line.position, step: line.step, event: line.event, result: line.result, errorCode: line.errorCode, attempt: line.attempt, startedAt: line.startedAt, finishedAt: line.finishedAt } }));
  }

  async list(o: { jobId: string; step?: string; result?: string; limit: number; cursor?: string }): Promise<LogPage> {
    let after: string | undefined;
    if (o.cursor) { after = Buffer.from(o.cursor, 'base64url').toString('utf8'); if (!UUID.test(after)) throw new Error('CURSOR_INVALID'); }
    const rows = await this.db.jobLog.findMany({
      where: { jobId: o.jobId, ...(o.step ? { step: o.step } : {}), ...(o.result ? { result: o.result } : {}) },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], take: o.limit + 1, ...(after ? { cursor: { id: after }, skip: 1 } : {}),
    });
    const items = rows.slice(0, o.limit).map((r) => this.toLine(r));
    return { items, nextCursor: rows.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async purge(o: { tenantId: string; before: Date }): Promise<number> {
    return (await this.db.jobLog.deleteMany({ where: { tenantId: o.tenantId, createdAt: { lt: o.before } } })).count;
  }

  private toLine(r: Row): LogLine {
    return { id: r.id, jobId: r.jobId, tenantId: r.tenantId, position: r.position ?? undefined, step: r.step ?? undefined, event: r.event, result: r.result, errorCode: r.errorCode ?? undefined, attempt: r.attempt ?? undefined, startedAt: r.startedAt ?? undefined, finishedAt: r.finishedAt ?? undefined, createdAt: r.createdAt };
  }
}
