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
 * @status        pseudo
 *
 * @story   US-PLT00-001
 * @subtask ST-PLT00-001-BE-03
 */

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
  /**
   * Can activate.
   * In plain words: this checks that the user may do the action; this step is "can activate".
   *
   * @story    US-PLT00-001
   * @subtask  ST-PLT00-001-BE-03
   * @contract none
   * @ac       AC-SEC-PLT-01, AC-SEC-PLT-02, AC-SEC-PLT-03
   * @dependencies SessionVerifier.verify
   * @param   input - the request or the user's entry
   * @returns the result or the standard error
   */
  canActivate(input: unknown): unknown {
    // TODO: Refuse the call unless the role holds the right
    // TODO: deny by default (criteria AC-SEC-PLT-01, AC-SEC-PLT-02, AC-SEC-PLT-03, AC-SEC-PLT-04 ...)
    throw new Error('NOT_IMPLEMENTED');
  }

}
