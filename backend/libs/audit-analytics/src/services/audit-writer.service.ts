/**
 * @file    audit-writer.service.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Holds the business rules of the story. In plain words: this is where the rule of the story is carried out.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @lld-file      docs/modules/PLT/lld/EPIC-PLT-00/LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/audit-analytics/src/services/audit-writer.service.ts
 * @lld-synced    v0.1
 * @status        elaborated
 *
 * @story   US-PLT00-004
 * @subtask ST-PLT00-004-BE-03
 */

import { createHash, randomInt } from 'node:crypto';
import { FileInspector, SecretMasker } from '@pdf/security';

export type AuditResult = 'success' | 'failure' | 'refused';

/** One thing that happened: who did what to what, in which tenant, with what result. */
export interface AuditEntryInput {
  actorId: string;
  action: string;
  tenantId: string;
  result: AuditResult;
  targetId?: string;
  detail?: Record<string, unknown>;
}

/** One stored line: the entry, its time, its keep-until time and its place in the chain. */
export interface AuditRecord extends AuditEntryInput {
  at: number;
  retainUntil: number;
  prevHash: string;
  hash: string;
}

/** The one store. It can only add and read; it has no change or delete. */
export interface AuditStore {
  tail(tenantId: string): Promise<string | undefined>;
  append(record: AuditRecord, expectedPrevHash: string | undefined): Promise<boolean>;
  countRecentFailures(tenantId: string, actorId: string, sinceMs: number): Promise<number>;
}

export interface AlertSink {
  raise(alert: { owner: string; tenantId: string; actorId: string; failures: number; windowSeconds: number }): Promise<void>;
}

export interface AuditSettings {
  retentionDays: number;
  failureThreshold: number;
  windowSeconds: number;
  alertOwner: string;
}

const DAY_MS = 86_400_000;
const RESULTS: readonly AuditResult[] = ['success', 'failure', 'refused'];
const MAX_TRIES = 40;
const GENESIS = 'genesis';

/**
 * AuditWriter
 * Holds the business rules of the story.
 * In plain words: this is where the rule of the story is carried out.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-004; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-004
 * @contract none
 * @ac       AC-SEC-PLT-48, AC-SEC-PLT-49, AC-SEC-PLT-50, AC-SEC-PLT-51, AC-SEC-PLT-52
 * @owasp   A09 AC-SEC-PLT-48
 * @owasp   A09 AC-SEC-PLT-49
 * @owasp   A09 AC-SEC-PLT-50
 * @owasp   A09 AC-SEC-PLT-51
 * @owasp   A09 AC-SEC-PLT-52
 */
export class AuditWriter {
  private readonly masker = new SecretMasker();
  private readonly json = new FileInspector();

  constructor(
    private readonly store: AuditStore,
    private readonly alerts: AlertSink,
    private readonly settings: AuditSettings,
    private readonly now: () => number = Date.now,
  ) {
    if (!(settings.retentionDays >= 1)) throw new Error('AUDIT_RETENTION_REQUIRED');
  }

  /**
   * Write.
   * In plain words: write one audit entry (who, what, when, tenant, result), chained to the one before it.
   *
   * @story    US-PLT00-004
   * @subtask  ST-PLT00-004-BE-03
   * @contract none
   * @ac       AC-SEC-PLT-48, AC-SEC-PLT-49, AC-SEC-PLT-50, AC-SEC-PLT-51
   * @dependencies AccessGuard.canActivate
   * @param   input - who, what, tenant, result, and an optional target and detail
   * @returns nothing; throws AUDIT_ENTRY_INVALID for an incomplete entry
   */
  async write(input: AuditEntryInput): Promise<void> {
    this.validate(input);
    const at = this.now();
    const detail = input.detail ? this.masker.maskFields(input.detail) : undefined;
    await this.appendChained({ ...input, detail, at, retainUntil: at + this.settings.retentionDays * DAY_MS });
    if (input.result !== 'success') await this.alertOnRepeats(input, at);
  }

  private validate(e: AuditEntryInput): void {
    if (!e.actorId || !e.action || !e.tenantId || !RESULTS.includes(e.result)) throw new Error('AUDIT_ENTRY_INVALID');
  }

  private async appendChained(entry: Omit<AuditRecord, 'prevHash' | 'hash'>): Promise<void> {
    for (let attempt = 0; attempt < MAX_TRIES; attempt += 1) {
      const tail = await this.store.tail(entry.tenantId);
      const prevHash = tail ?? GENESIS;
      const hash = createHash('sha256').update(prevHash).update(this.json.canonicalJson(entry)).digest('hex');
      if (await this.store.append({ ...entry, prevHash, hash }, tail)) return;
      await new Promise((done) => setTimeout(done, randomInt(0, Math.min(attempt + 1, 10) * 6 + 1)));   // writers that raced for the same place wait a little, each a different time, so that one of them wins each round
    }
    throw new Error('AUDIT_APPEND_FAILED');
  }

  private async alertOnRepeats(e: AuditEntryInput, at: number): Promise<void> {
    const { failureThreshold, windowSeconds, alertOwner } = this.settings;
    const failures = await this.store.countRecentFailures(e.tenantId, e.actorId, at - windowSeconds * 1000);
    if (failures === failureThreshold) {
      await this.alerts.raise({ owner: alertOwner, tenantId: e.tenantId, actorId: e.actorId, failures, windowSeconds });
    }
  }
}
