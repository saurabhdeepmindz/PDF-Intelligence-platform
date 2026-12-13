/**
 * @file    after-commit-publisher.ts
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
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/common/src/after-commit-publisher.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-006
 * @subtask ST-PLT00-006-BE-06
 */

export interface Transaction { commit(): Promise<void>; rollback(): Promise<void> }
export interface TransactionRunner { begin(): Promise<Transaction> }
/** The outbox is a table written inside the transaction; a worker delivers it later, so a durable effect is never lost. */
export interface Outbox { add(tx: Transaction, effectName: string): Promise<void> }
export interface Effect { name: string; run(): Promise<void>; durable?: boolean }
export type Step = (tx: Transaction) => Promise<void>;
export interface PublishResult { failedEffects: string[] }

/**
 * AfterCommitPublisher
 * Holds the business rules of the story.
 * In plain words: this is where the rule of the story is carried out.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-006; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-006
 * @contract none
 * @ac       AC-SEC-PLT-61
 * @owasp   A04 AC-SEC-PLT-61
 */
export class AfterCommitPublisher {
  constructor(private readonly runner: TransactionRunner, private readonly outbox: Outbox) {}

  /**
   * Publish.
   * In plain words: do all the steps in one transaction, undo them all if one fails, and run the side effects only after the commit.
   *
   * @story    US-PLT00-006
   * @subtask  ST-PLT00-006-BE-06
   * @contract none
   * @ac       AC-SEC-PLT-25, AC-SEC-PLT-61
   * @dependencies none
   * @param   steps - the database steps of the action, in order
   * @param   effects - cache, session or mail effects; a `durable` one goes to the outbox inside the transaction
   * @returns the names of the effects that failed after the commit; throws ACTION_FAILED if a step failed (nothing is kept)
   */
  async publish(steps: readonly Step[], effects: readonly Effect[]): Promise<PublishResult> {
    const tx = await this.runner.begin();
    try {
      for (const step of steps) await step(tx);
      for (const e of effects.filter((x) => x.durable)) await this.outbox.add(tx, e.name);
      await tx.commit();
    } catch {
      await tx.rollback();
      throw new Error('ACTION_FAILED');
    }
    return { failedEffects: await this.runEffects(effects.filter((x) => !x.durable)) };
  }

  private async runEffects(effects: readonly Effect[]): Promise<string[]> {
    const failed: string[] = [];
    for (const e of effects) {
      try { await e.run(); } catch { failed.push(e.name); }
    }
    return failed;
  }
}
