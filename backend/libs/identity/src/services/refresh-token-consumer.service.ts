/**
 * @file    refresh-token-consumer.service.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Holds the business rules of the story. In plain words: this is where the rule of the story is carried out.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-12
 *
 * @lld           LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @lld-file      docs/modules/PLT/lld/EPIC-PLT-00/LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/identity/src/services/refresh-token-consumer.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-003
 * @subtask ST-PLT00-003-BE-05
 */

import { createHash } from 'node:crypto';
import { SecretMasker } from '@pdf/security';
import type { SessionEndInput } from './session-end.service';

/** One refresh record: only the hash of the value is stored. */
export interface RefreshRecord {
  tokenHash: string;
  sessionId: string;
  userId: string;
  tenantId: string;
  familyId: string;
  issuedAt: number;
  expiresAt: number;
}

export type ClaimResult =
  | { status: 'claimed'; record: RefreshRecord }
  | { status: 'already-used'; record: RefreshRecord }
  | { status: 'expired' }
  | { status: 'unknown' };

/** `claim` is ONE conditional update in the database: it marks the value used only if it was not used (AC-SEC-PLT-59). */
export interface RefreshTokenStore {
  claim(tokenHash: string, now: number): Promise<ClaimResult>;
  insert(record: RefreshRecord): Promise<void>;
}

export interface SessionEnder { end(input: SessionEndInput): Promise<void> }

export type ConsumeResult =
  | { ok: true; refreshToken: string; sessionId: string; userId: string; tenantId: string }
  | { ok: false; reason: 'REUSE' | 'EXPIRED' | 'INVALID' };

/**
 * RefreshTokenConsumer
 * Holds the business rules of the story.
 * In plain words: this is where the rule of the story is carried out.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-003; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-003
 * @contract none
 * @ac       AC-SEC-PLT-59
 * @owasp   A07 AC-SEC-PLT-59
 */
export class RefreshTokenConsumer {
  private readonly masker = new SecretMasker();

  constructor(
    private readonly store: RefreshTokenStore,
    private readonly sessions: SessionEnder,
    private readonly settings: { ttlSeconds: number },
    private readonly now: () => number = Date.now,
  ) {}

  /** The stored form of a refresh value: a hash, never the value. */
  hashOf(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  /**
   * Consume.
   * In plain words: check a refresh value and mark it used in one step; a second use is refused and ends the family.
   *
   * @story    US-PLT00-003
   * @subtask  ST-PLT00-003-BE-05
   * @contract none
   * @ac       AC-SEC-PLT-59
   * @dependencies SessionEndService.end
   * @param   token - the refresh value the caller sent
   * @returns a new refresh value for the same session, or the reason it was refused
   */
  async consume(token: string): Promise<ConsumeResult> {
    const at = this.now();
    const claim = await this.store.claim(this.hashOf(token), at);
    if (claim.status === 'unknown') return { ok: false, reason: 'INVALID' };
    if (claim.status === 'expired') return { ok: false, reason: 'EXPIRED' };
    const r = claim.record;
    if (claim.status === 'already-used') {
      await this.sessions.end({ sessionId: r.sessionId, userId: r.userId, tenantId: r.tenantId, reason: 'reuse', familyId: r.familyId });
      return { ok: false, reason: 'REUSE' };
    }
    const refreshToken = this.masker.randomToken();
    await this.store.insert({ ...r, tokenHash: this.hashOf(refreshToken), issuedAt: at, expiresAt: at + this.settings.ttlSeconds * 1000 });
    return { ok: true, refreshToken, sessionId: r.sessionId, userId: r.userId, tenantId: r.tenantId };
  }
}
