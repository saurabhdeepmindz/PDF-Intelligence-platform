/**
 * @file    session-verifier.service.ts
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
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/identity/src/services/session-verifier.service.ts
 * @lld-synced    v0.1
 * @status        elaborated
 *
 * @story   US-PLT00-003
 * @subtask ST-PLT00-003-BE-04
 */

import type { SessionEndInput } from './session-end.service';

/** What the signed access token says (its signature is checked by the reader). */
export interface AccessClaims { sessionId: string; userId: string; tenantId: string; role: string; secondFactor: boolean }
export interface AccessTokenReader { read(credential: string): Promise<AccessClaims | undefined> }
export interface SessionRecord { sessionId: string; userId: string; createdAt: number; lastSeenAt: number; revoked: boolean }
export interface SessionLookup { get(sessionId: string): Promise<SessionRecord | undefined>; touch(sessionId: string): Promise<void> }
export interface LockLookup { lockedUntil(userId: string): Promise<number | undefined> }
export interface SessionEnder { end(input: SessionEndInput): Promise<void> }
export interface VerifierSettings { idleSeconds: number; absoluteSeconds: number; privilegedRoles: readonly string[] }

export type VerifyResult =
  | { ok: true; session: { userId: string; tenantId: string; sessionId: string; role: string } }
  | { ok: false; reason: 'MISSING' | 'INVALID' | 'REVOKED' | 'IDLE_TIMEOUT' | 'ABSOLUTE_TIMEOUT' | 'LOCKED' | 'SECOND_FACTOR_REQUIRED' };

/**
 * SessionVerifier
 * Holds the business rules of the story.
 * In plain words: this is where the rule of the story is carried out.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-003; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-003
 * @contract none
 * @ac       AC-SEC-PLT-06, AC-SEC-PLT-07, AC-SEC-PLT-08, AC-SEC-PLT-09, AC-SEC-PLT-10, AC-SEC-PLT-11, AC-SEC-PLT-12, AC-SEC-PLT-37, AC-SEC-PLT-38, AC-SEC-PLT-39, AC-SEC-PLT-40, AC-SEC-PLT-41
 * @owasp   A07 AC-SEC-PLT-37
 * @owasp   A07 AC-SEC-PLT-38
 * @owasp   A07 AC-SEC-PLT-39
 * @owasp   A07 AC-SEC-PLT-40
 * @owasp   A07 AC-SEC-PLT-41
 * @owasp   A07 AC-SEC-PLT-42
 */
export class SessionVerifier {
  constructor(
    private readonly reader: AccessTokenReader,
    private readonly sessions: SessionLookup,
    private readonly locks: LockLookup,
    private readonly ender: SessionEnder,
    private readonly settings: VerifierSettings,
    private readonly now: () => number = Date.now,
  ) {}

  /**
   * Verify.
   * In plain words: check the sign-in, the session age, the lock state and, for the most privileged role, the second proof.
   *
   * @story    US-PLT00-003
   * @subtask  ST-PLT00-003-BE-04
   * @contract none
   * @ac       AC-SEC-PLT-37, AC-SEC-PLT-38, AC-SEC-PLT-42
   * @dependencies none
   * @param   credential - the access token the caller sent
   * @returns the session of the caller, or the reason it is refused
   */
  async verify(credential: string | undefined): Promise<VerifyResult> {
    if (!credential) return { ok: false, reason: 'MISSING' };
    const claims = await this.reader.read(credential);
    if (!claims) return { ok: false, reason: 'INVALID' };
    const session = await this.sessions.get(claims.sessionId);
    if (!session || session.revoked) return { ok: false, reason: 'REVOKED' };
    const age = await this.ageProblem(claims, session);
    if (age) return { ok: false, reason: age };
    const lockedUntil = await this.locks.lockedUntil(claims.userId);
    if (lockedUntil !== undefined && lockedUntil > this.now()) return { ok: false, reason: 'LOCKED' };
    if (this.settings.privilegedRoles.includes(claims.role) && !claims.secondFactor) return { ok: false, reason: 'SECOND_FACTOR_REQUIRED' };
    await this.sessions.touch(claims.sessionId);
    return { ok: true, session: { userId: claims.userId, tenantId: claims.tenantId, sessionId: claims.sessionId, role: claims.role } };
  }

  private async ageProblem(c: AccessClaims, s: SessionRecord): Promise<'IDLE_TIMEOUT' | 'ABSOLUTE_TIMEOUT' | undefined> {
    const at = this.now();
    const idle = at - s.lastSeenAt > this.settings.idleSeconds * 1000;
    const old = at - s.createdAt > this.settings.absoluteSeconds * 1000;
    if (!idle && !old) return undefined;
    await this.ender.end({ sessionId: c.sessionId, userId: c.userId, tenantId: c.tenantId, reason: old ? 'absolute-timeout' : 'idle-timeout' });
    return old ? 'ABSOLUTE_TIMEOUT' : 'IDLE_TIMEOUT';
  }
}
