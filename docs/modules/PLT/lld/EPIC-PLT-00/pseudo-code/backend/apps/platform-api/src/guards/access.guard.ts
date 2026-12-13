/**
 * @file    access.guard.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Decides who may do what. In plain words: this checks that the user may do the action.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @lld-file      docs/modules/PLT/lld/EPIC-PLT-00/LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/apps/platform-api/src/guards/access.guard.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-001
 * @subtask ST-PLT00-001-BE-03
 */

import { ForbiddenException, UnauthorizedException } from '@nestjs/common';

/** What the guard needs to know about one call. */
export interface AccessRequest {
  method: string;
  path: string;
  credential?: string;
  /** The right the route declares. A route that declares none is refused (deny by default). */
  permission?: string;
  /** The record the call touches, when it names one. */
  resource?: { tenantId?: string; ownerUserId?: string; holderUserId?: string };
}

export interface Session { userId: string; tenantId: string; sessionId: string; role: string }
export type SessionCheck = { ok: true; session: Session } | { ok: false; reason: string };

/** Answered by the session verifier of the identity library. */
export interface SessionVerifierPort { verify(credential: string | undefined): Promise<SessionCheck> }
/** Answered by the rights store; read on every call, never kept. */
export interface RightsLookup { rightsOf(userId: string, tenantId: string): Promise<readonly string[]> }
export interface SecurityLogEvent { reason: string; route: string; userId?: string; tenantId?: string; at: number }
export interface SecurityLog { record(event: SecurityLogEvent): Promise<void> }

export type AccessGranted = Session | { public: true };

const MESSAGES: Record<string, string> = {
  PERMISSION_DENIED: 'You are not allowed to do this.',
  OUT_OF_SCOPE: 'You are not allowed to do this.',
  HOLDER_ONLY: 'You are not allowed to do this.',
  DENY_BY_DEFAULT: 'You are not allowed to do this.',
  CHECK_FAILED: 'You are not allowed to do this.',
};

/**
 * AccessGuard
 * Decides who may do what.
 * In plain words: this checks that the user may do the action.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-001; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-001
 * @contract none
 * @ac       AC-SEC-PLT-01, AC-SEC-PLT-02, AC-SEC-PLT-03, AC-SEC-PLT-04, AC-SEC-PLT-05, AC-SEC-PLT-56
 * @owasp   A01 AC-SEC-PLT-01
 * @owasp   A01 AC-SEC-PLT-02
 * @owasp   A01 AC-SEC-PLT-03
 * @owasp   A01 AC-SEC-PLT-04
 * @owasp   A01 AC-SEC-PLT-05
 */
export class AccessGuard {
  constructor(
    private readonly verifier: SessionVerifierPort,
    private readonly rights: RightsLookup,
    private readonly securityLog: SecurityLog,
    private readonly publicRoutes: readonly string[],
    private readonly now: () => number = Date.now,
  ) {}

  /**
   * Can activate.
   * In plain words: this checks that the user may do the action; anything not allowed is refused and logged.
   *
   * @story    US-PLT00-001
   * @subtask  ST-PLT00-001-BE-03
   * @contract none
   * @ac       AC-SEC-PLT-01, AC-SEC-PLT-02, AC-SEC-PLT-03, AC-SEC-PLT-04, AC-SEC-PLT-05
   * @dependencies SessionVerifier.verify
   * @param   input - the call: route, credential, the right the route declares, the record it touches
   * @returns the session of the caller, or `{ public: true }` for a listed public route; otherwise throws the standard error
   */
  async canActivate(input: AccessRequest): Promise<AccessGranted> {
    const route = `${input.method} ${input.path}`;
    if (this.publicRoutes.includes(route)) return { public: true };
    if (!input.permission) return this.refuse('DENY_BY_DEFAULT', route);
    const checked = await this.lookup(input, route);
    const { session, held } = checked;
    if (!held.includes(input.permission)) return this.refuse('PERMISSION_DENIED', route, session);
    const scope = this.scopeProblem(input, session, held);
    if (scope) return this.refuse(scope, route, session);
    return session;
  }

  /** The session check and the rights lookup; an error inside either refuses the call (AC-SEC-PLT-24, fail closed). */
  private async lookup(input: AccessRequest, route: string): Promise<{ session: Session; held: readonly string[] }> {
    try {
      const check = await this.verifier.verify(input.credential);
      if (!check.ok) return await this.unauthorised(check.reason, route);
      const held = await this.rights.rightsOf(check.session.userId, check.session.tenantId);
      return { session: check.session, held };
    } catch (e) {
      if (e instanceof UnauthorizedException) throw e;
      return this.refuse('CHECK_FAILED', route);
    }
  }

  private scopeProblem(input: AccessRequest, s: Session, held: readonly string[]): string | undefined {
    const r = input.resource;
    if (!r) return undefined;
    if (r.tenantId !== undefined && r.tenantId !== s.tenantId) return 'OUT_OF_SCOPE';
    const others = held.includes(`${input.permission}:any`);
    if (r.ownerUserId !== undefined && r.ownerUserId !== s.userId && !others) return 'OUT_OF_SCOPE';
    if (r.holderUserId !== undefined && r.holderUserId !== s.userId) return 'HOLDER_ONLY';
    return undefined;
  }

  private async refuse(reason: string, route: string, s?: Session): Promise<never> {
    await this.securityLog.record({ reason, route, userId: s?.userId, tenantId: s?.tenantId, at: this.now() });
    throw new ForbiddenException({ error: { code: reason, message: MESSAGES[reason], fields: [] } });
  }

  private async unauthorised(reason: string, route: string): Promise<never> {
    await this.securityLog.record({ reason, route, at: this.now() });
    throw new UnauthorizedException({ error: { code: 'UNAUTHENTICATED', message: 'Sign in to continue.', fields: [] } });
  }
}
