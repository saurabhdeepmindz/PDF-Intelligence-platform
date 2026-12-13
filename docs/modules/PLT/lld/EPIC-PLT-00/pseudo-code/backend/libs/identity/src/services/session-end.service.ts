/**
 * @file    session-end.service.ts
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
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/identity/src/services/session-end.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-003
 * @subtask ST-PLT00-003-BE-06
 */

export type EndReason = 'sign-out' | 'idle-timeout' | 'absolute-timeout' | 'reuse' | 'account-lock' | 'role-removal' | 'admin-action';

export interface SessionEndInput {
  sessionId: string;
  userId: string;
  tenantId: string;
  reason: EndReason;
  /** Who caused the ending, when it is not the user (for example an administrator). */
  actorId?: string;
  /** The refresh family to revoke with it, for a reuse. */
  familyId?: string;
}

/** The session records. `revoke` is true only for the call that changed it. */
export interface SessionStore {
  revoke(sessionId: string): Promise<boolean>;
  removeFromActive(userId: string, sessionId: string): Promise<void>;
  activeSessionIds(userId: string): Promise<readonly string[]>;
  revokeFamily(familyId: string): Promise<void>;
}

/** Answered by the audit writer. */
export interface AuditPort {
  write(entry: { actorId: string; action: string; tenantId: string; result: 'success' | 'failure' | 'refused'; targetId?: string }): Promise<void>;
}

/**
 * SessionEndService
 * Holds the business rules of the story.
 * In plain words: this is where the rule of the story is carried out.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-003; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-003
 * @contract none
 * @ac       AC-SEC-PLT-60
 * @owasp   A07 AC-SEC-PLT-60
 */
export class SessionEndService {
  constructor(private readonly store: SessionStore, private readonly audit: AuditPort) {}

  /**
   * End.
   * In plain words: revoke the session, take it off the user's active list and write the audit entry; every ending goes through here.
   *
   * @story    US-PLT00-003
   * @subtask  ST-PLT00-003-BE-06
   * @contract none
   * @ac       AC-SEC-PLT-60
   * @dependencies AuditWriter.write
   * @param   input - the session, the user, the tenant and the reason
   * @returns nothing; the session is revoked even if the audit write then fails (the error is passed on)
   */
  async end(input: SessionEndInput): Promise<void> {
    const changed = await this.store.revoke(input.sessionId);
    await this.store.removeFromActive(input.userId, input.sessionId);
    if (input.familyId) await this.store.revokeFamily(input.familyId);
    if (!changed) return;
    await this.audit.write({
      actorId: input.actorId ?? input.userId,
      action: `session-end:${input.reason}`,
      tenantId: input.tenantId,
      result: 'success',
      targetId: input.sessionId,
    });
  }

  /** End every active session of a user, for example when a role is removed (AC-SEC-PLT-60). */
  async endAllForUser(input: Omit<SessionEndInput, 'sessionId'>): Promise<void> {
    for (const sessionId of await this.store.activeSessionIds(input.userId)) {
      await this.end({ ...input, sessionId });
    }
  }
}
