/**
 * @file    structured-output-enforcement.rules.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Holds the business rules of structured output enforcement. In plain words: asks the model, checks the answer against the structure of the task, asks for a repair a limited number of times, and never hands on an answer that failed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/services/structured-output-enforcement.rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-008
 * @ac       AC-AIG-09, AC-AIG-10, AC-AIG-11
 * @contract none
 * @subtask  ST-AIG01-008-BE-01
 */


import type { AuditEntryInput } from '@pdf/audit-analytics';
import { StructuredOutputEnforcementPolicy } from '../policies/structured-output-enforcement.policy';
import { MAX_REPAIRS, TASK_STRUCTURES } from '../structured-output-rules';
import type { StructureProblem, StructureSpec } from '../structured-output-rules';
import type { AuditPort } from './tenant-onboarding.types';

export interface EnforcementRequest { tenantId: string; requestId: string; task: string }
/** An answer is either valid (with its value) or failed (with problems and no value): a failed result carries nothing a later step could use. */
export type Enforced<T = unknown> =
  | { status: 'valid'; value: T; attempts: number }
  | { status: 'failed'; attempts: number; problems: StructureProblem[] };
/** Asks the model; the second argument is the repair note when this is a repair. Supplied by the AI gateway. */
export type AskModel = (repairNote?: string) => Promise<unknown>;

/**
 * StructuredOutputEnforcementRules
 * Holds the business rules of the story. No route: the AI gateway calls it for each request.
 * In plain words: every task has a structure; each answer is checked against it; a wrong answer is sent back for repair a limited number of times
 * (the note names the fields, not the answer); then the result is marked failed. The outcome is audited with the paths that failed, never the answer.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-008; workflows W26, W27, W34; frd FR-171.1, FR-171.2, FR-171.3, FR-171.4; contracts none
 * @story    US-AIG01-008
 * @contract none
 * @ac       AC-AIG-09, AC-AIG-10, AC-AIG-11
 */
export class StructuredOutputEnforcementRules {
  private readonly policy = new StructuredOutputEnforcementPolicy();

  constructor(private readonly audit: AuditPort, private readonly structures: Readonly<Record<string, StructureSpec>> = TASK_STRUCTURES, private readonly maxRepairs: number = MAX_REPAIRS) {}

  /** FR-171.1: the structure that every answer of this task must follow; a task without one is refused (STRUCTURE_NOT_DEFINED). */
  checkFR171_1(task: string): StructureSpec {
    const spec = Object.prototype.hasOwnProperty.call(this.structures, task) ? this.structures[task] : undefined;
    if (!spec) throw new Error('STRUCTURE_NOT_DEFINED');
    return spec;
  }

  /** FR-171.2: the note that asks the model to correct its answer. */
  checkFR171_2(problems: readonly StructureProblem[]): string { return this.policy.repairNote(problems); }

  /** FR-171.3: may another repair be asked for? */
  checkFR171_3(repairsDone: number): boolean { return this.policy.next(false, repairsDone, this.maxRepairs) === 'repair'; }

  /** FR-171.4: ask, check, repair up to the limit; only a valid answer is returned with its value. */
  async checkFR171_4<T = unknown>(req: EnforcementRequest, ask: AskModel): Promise<Enforced<T>> {
    const spec = this.checkFR171_1(req.task);
    let note: string | undefined;
    let problems: StructureProblem[] = [];
    let attempt = 0;
    for (;;) {
      attempt += 1;
      let raw: unknown;
      try { raw = await ask(note); } catch { raw = undefined; }
      const verdict = this.policy.judge(spec, raw);
      if (verdict.valid) {
        if (attempt > 1) await this.record(req, 'success', 'ai.structure_repaired', { attempts: attempt });
        return { status: 'valid', value: verdict.value as T, attempts: attempt };
      }
      problems = verdict.problems;
      if (this.policy.next(false, attempt - 1, this.maxRepairs) === 'fail') break;
      note = this.policy.repairNote(problems);
    }
    await this.record(req, 'refused', 'ai.structure_failed', { attempts: attempt, paths: problems.slice(0, 10).map((p) => p.path || 'answer') });
    return { status: 'failed', attempts: attempt, problems };
  }

  private record(req: EnforcementRequest, result: AuditEntryInput['result'], action: string, detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: 'system', action, tenantId: req.tenantId, result, detail: { request_id: req.requestId, task: req.task, ...detail } });
  }
}
