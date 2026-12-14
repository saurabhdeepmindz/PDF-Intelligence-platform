/**
 * @file    in-memory-stores.ts
 * @module  Platform API test mode
 *
 * @description
 * Stores that live in the memory of the running API, for test mode only: the audit lines, the idempotency keys and the security
 * log. In plain words: they stand in for the audit table (module T5 stories) and Redis until those exist. Nothing is kept after a restart.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-02
 * @status  built
 */
import { randomBytes } from 'node:crypto';
import type { AlertSink, AuditRecord, AuditStore } from '@pdf/audit-analytics';
import type { ExportPort, KeyServicePort } from '@pdf/tenancy';
import type { SecurityLog, SecurityLogEvent } from '../guards/access.guard';
import type { IdempotencyRecord, IdempotencyStore } from '../interceptors/idempotency.interceptor';

export class InMemoryAuditStore implements AuditStore {
  readonly rows: AuditRecord[] = [];
  private last(tenantId: string): AuditRecord | undefined { return [...this.rows].reverse().find((r) => r.tenantId === tenantId); }
  async tail(tenantId: string): Promise<string | undefined> { return this.last(tenantId)?.hash; }
  async append(record: AuditRecord, expectedPrevHash: string | undefined): Promise<boolean> {
    if (this.last(record.tenantId)?.hash !== expectedPrevHash) return false;
    this.rows.push(record);
    return true;
  }
  async countRecentFailures(tenantId: string, actorId: string, sinceMs: number): Promise<number> {
    return this.rows.filter((r) => r.tenantId === tenantId && r.actorId === actorId && r.result !== 'success' && r.at >= sinceMs).length;
  }
}

export class InMemoryIdempotencyStore implements IdempotencyStore {
  private readonly keys = new Map<string, IdempotencyRecord>();
  async begin(key: string): Promise<IdempotencyRecord | undefined> {
    const existing = this.keys.get(key);
    if (!existing) this.keys.set(key, { state: 'running' });
    return existing;
  }
  async finish(key: string, result: unknown): Promise<void> { this.keys.set(key, { state: 'done', result }); }
  async forget(key: string): Promise<void> { this.keys.delete(key); }
}

/** Writes one JSON line per event to the output; the event holds reasons and identifiers only, never a credential. */
export class ConsoleSecurityLog implements SecurityLog, AlertSink {
  constructor(private readonly write: (line: string) => void = (l) => process.stdout.write(`${l}\n`)) {}
  async record(event: SecurityLogEvent): Promise<void> { this.write(JSON.stringify({ kind: 'security', ...event })); }
  async raise(alert: { owner: string; tenantId: string; actorId: string; failures: number; windowSeconds: number }): Promise<void> {
    this.write(JSON.stringify({ kind: 'alert', ...alert }));
  }
}

/** Stand-in of the export queue: remembers the request and returns a job number. The event worker that makes the file is not built yet. */
export class InMemoryExportQueue implements ExportPort {
  readonly requests: { jobId: string; tenantId: string; requestedBy: string; scope: string }[] = [];
  async enqueue(tenantId: string, requestedBy: string, scope: string): Promise<{ jobId: string }> {
    const jobId = `export-${this.requests.length + 1}`;
    this.requests.push({ jobId, tenantId, requestedBy, scope });
    return { jobId };
  }
}

/** Stand-in of the key service: keeps key material in this process only and never prints it. The real key service is a later story. */
export class InMemoryKeyService implements KeyServicePort {
  private readonly material = new Map<string, string>();
  private n = 0;
  async store(tenantId: string, _purpose: 'data' | 'provider', material: string): Promise<{ keyRef: string }> {
    this.n += 1;
    const keyRef = `kms-${tenantId.slice(-4)}-${String(this.n).padStart(6, '0')}`;
    this.material.set(keyRef, material);
    return { keyRef };
  }
  async withdraw(keyRef: string): Promise<void> { this.material.delete(keyRef); }
}

/** Stand-in of the token issuer: random opaque tokens held in this process only; real signing comes with the sign-in story. */
export class InMemoryTokenIssuer {
  private readonly issued = new Map<string, { clientId: string; tenantId: string; scopes: string[] }>();
  async issue(claims: { clientId: string; tenantId: string; scopes: string[]; lifetimeSeconds: number }): Promise<{ accessToken: string }> {
    const accessToken = `tk_${randomBytes(24).toString('base64url')}`;
    this.issued.set(accessToken, { clientId: claims.clientId, tenantId: claims.tenantId, scopes: claims.scopes });
    return { accessToken };
  }
}

/** Stand-in of the session-end port: the test tokens carry no session records, so there is nothing to end; the calls are kept for inspection. */
export class InMemoryUserSessions {
  readonly ended: { tenantId: string; userId: string; actorId: string }[] = [];
  async endAll(tenantId: string, userId: string, actorId: string): Promise<void> { this.ended.push({ tenantId, userId, actorId }); }
}
