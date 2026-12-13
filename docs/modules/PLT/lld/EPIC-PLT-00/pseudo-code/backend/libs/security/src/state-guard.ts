/**
 * @file    state-guard.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Supports the story. In plain words: this helps the story work.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @lld-file      docs/modules/PLT/lld/EPIC-PLT-00/LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/state-guard.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-006
 * @subtask ST-PLT00-006-BE-03
 */



/**
 * StateGuard
 * Supports the story.
 * In plain words: this helps the story work.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-006; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-006
 * @contract none
 * @ac       AC-SEC-PLT-20, AC-SEC-PLT-21, AC-SEC-PLT-22, AC-SEC-PLT-23, AC-SEC-PLT-24, AC-SEC-PLT-25
 * @owasp   A04 AC-SEC-PLT-20
 */
export class StateGuard {
  /**
   * Assert transition.
   * In plain words: refuse a status change that is not an allowed step; nothing changes when it refuses.
   *
   * @story    US-PLT00-006
   * @subtask  ST-PLT00-006-BE-03
   * @contract none
   * @ac       AC-SEC-PLT-20
   * @dependencies none
   * @param   table - for each status, the statuses it may move to
   * @param   from - the current status
   * @param   to - the wanted status
   * @returns the new status; throws TRANSITION_REFUSED
   */
  assertTransition(table: Readonly<Record<string, readonly string[]>>, from: string, to: string): string {
    const allowed = Object.prototype.hasOwnProperty.call(table, from) ? table[from] : undefined;
    if (!allowed || !allowed.includes(to)) throw new Error('TRANSITION_REFUSED');
    return to;
  }
}
