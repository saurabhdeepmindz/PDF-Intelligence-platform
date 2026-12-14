/**
 * @file    structured-output-enforcement.policy.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The decisions of structured output enforcement. In plain words: is an answer in its structure, may another repair be asked for, and what the model is told to correct. No outside calls.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/policies/structured-output-enforcement.policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-008
 * @ac       AC-AIG-09, AC-AIG-10, AC-AIG-11
 * @contract none
 * @subtask  ST-AIG01-008-BE-02
 */


import { MAX_REPAIRS, checkStructure, parseAnswer } from '../structured-output-rules';
import type { StructureProblem, StructureSpec } from '../structured-output-rules';

export type Verdict = { valid: true; value: unknown } | { valid: false; problems: StructureProblem[] };
export type NextStep = 'accept' | 'repair' | 'fail';

/**
 * StructuredOutputEnforcementPolicy
 * Decides what is allowed.
 * In plain words: an answer counts only if it reads as JSON and follows the structure of its task; a wrong answer gets at most an agreed number
 * of repairs and then fails; the repair note names the fields to correct and never repeats the answer.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-008; workflows W26, W27, W34; frd FR-171.1, FR-171.2, FR-171.3, FR-171.4; contracts none
 * @story    US-AIG01-008
 * @contract none
 * @ac       AC-AIG-09, AC-AIG-10, AC-AIG-11
 */
export class StructuredOutputEnforcementPolicy {
  /** FR-171.1: does this answer follow the structure of its task? */
  judge(spec: StructureSpec, raw: unknown): Verdict {
    const read = parseAnswer(raw);
    if (!read.ok) return { valid: false, problems: [{ path: '', problem: read.problem }] };
    const problems = checkStructure(spec, read.value);
    return problems.length ? { valid: false, problems } : { valid: true, value: read.value };
  }

  /** FR-171.3: after a wrong answer, ask for a repair or give up. `repairsDone` counts the repairs already asked for. */
  next(valid: boolean, repairsDone: number, maxRepairs: number = MAX_REPAIRS): NextStep {
    if (valid) return 'accept';
    return repairsDone < Math.max(0, maxRepairs) ? 'repair' : 'fail';
  }

  /** FR-171.2: the note given to the model. It names paths and rules only, never any part of the wrong answer. */
  repairNote(problems: readonly StructureProblem[]): string {
    const lines = problems.slice(0, 10).map((p) => `- ${p.path || 'answer'}: ${p.problem}`);
    return `Your previous answer did not follow the required structure. Answer again with one JSON object only and correct these points:\n${lines.join('\n')}`;
  }
}
