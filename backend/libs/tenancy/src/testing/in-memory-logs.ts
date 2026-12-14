/**
 * @file    in-memory-logs.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * A stand-in of the log records for tests. In plain words: the same behaviour as the database repository over a list.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-012
 * @ac       AC-PIP-24, AC-PIP-25, AC-PIP-26, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-04
 * @subtask  ST-PIP01-012-BE-03
 */


import type { LogLine, LogPage, NewLogLine, ProcessingLogsRepository } from '../repositories/processing-logs';

export class InMemoryLogs implements ProcessingLogsRepository {
  lines: LogLine[] = [];
  now: () => Date = () => new Date();
  private n = 0;
  async add(line: NewLogLine): Promise<LogLine> {
    const made: LogLine = { ...line, id: `00000000-0000-4000-9200-${String(++this.n).padStart(12, '0')}`, createdAt: this.now() };
    this.lines.push(made);
    return made;
  }
  async list(o: { jobId: string; step?: string; result?: string; limit: number; cursor?: string }): Promise<LogPage> {
    const all = this.lines.filter((l) => l.jobId === o.jobId && (!o.step || l.step === o.step) && (!o.result || l.result === o.result));
    const start = o.cursor ? all.findIndex((l) => l.id === Buffer.from(o.cursor as string, 'base64url').toString('utf8')) + 1 : 0;
    const items = all.slice(start, start + o.limit);
    return { items, nextCursor: start + o.limit < all.length ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async purge(o: { tenantId: string; before: Date }): Promise<number> {
    const keep = this.lines.filter((l) => !(l.tenantId === o.tenantId && l.createdAt.getTime() < o.before.getTime()));
    const gone = this.lines.length - keep.length;
    this.lines = keep;
    return gone;
  }
}
