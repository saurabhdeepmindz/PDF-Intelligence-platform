/**
 * @file    evaluation-quality-benchmarks.service.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Holds the business rules of golden sets and evaluation. In plain words: the platform and each tenant keep their own golden sets of test documents with correct answers; a run is asked for against a prompt version or a model and answered later by the AI gateway; accuracy is scored and each document that got worse than in the earlier run is flagged.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/services/evaluation-quality-benchmarks.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-011
 * @ac       AC-AIG-17, AC-AIG-18, AC-AIG-19, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @subtask  ST-AIG01-011-BE-02
 */


import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import { DEFAULT_LIMIT, GOLDEN_RULES, MAX_SETS, checkGoldenSet, checkRunTarget, scoreRun } from '../evaluation-rules';
import type { RunScore } from '../evaluation-rules';
import { OnPremisePrivateModelsPolicy } from '../policies/on-premise-private-models.policy';
import type { EvaluationQualityBenchmarksRepository, GoldenSetRecord, RunRecord } from '../repositories/evaluation-quality-benchmarks';
import type { MultiProviderSupportRepository } from '../repositories/multi-provider-support';
import type { PromptLibraryVersioningRepository } from '../repositories/prompt-library-versioning';
import type { TenantFlags } from './model-routing-fallback.service';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort } from './tenant-onboarding.types';

const TENANT_ADMIN = 'A4';
const CLOSED = new Set(['deleting', 'removed']);
export interface GoldenSetView { id: string; scope: 'platform' | 'tenant'; name: string; documentType: string; itemCount: number; itemNames: string[]; lastRun?: GoldenSetRecord['lastRun']; createdAt: Date }
export interface GoldenSetPageView { items: GoldenSetView[]; nextCursor?: string }
export interface RunView { id: string; goldenSetId: string; state: string; promptId?: string; providerId?: string; model?: string; createdAt: Date }

/**
 * EvaluationQualityBenchmarksService
 * Holds the business rules of the story.
 * In plain words: a golden set belongs to the platform or to one tenant and holds test text only, never a live document; the identifier in the path
 * must be one of the caller's own sets (otherwise not found); a run is asked for once at a time per set, a tenant set to private models only cannot be
 * run against a cloud provider; when the answers come in (`completeRun`, called by the AI gateway) accuracy is scored in whole thousandths and each
 * document that scores lower than in the earlier run is flagged; the set and the outcome are saved together.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-011; workflows W26, W27, W34; frd FR-174.1, FR-174.2, FR-174.3, FR-174.4; contracts API-AIG-12, API-AIG-13, API-AIG-14
 * @story    US-AIG01-011
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @ac       AC-AIG-17, AC-AIG-18, AC-AIG-19, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @owasp   A01 AC-SEC-AIG-01
 * @owasp   A03 AC-SEC-AIG-02
 * @owasp   A09 AC-SEC-AIG-04
 */
export class EvaluationQualityBenchmarksService {
  private readonly policy = new OnPremisePrivateModelsPolicy();

  constructor(
    private readonly sets: EvaluationQualityBenchmarksRepository,
    private readonly prompts: PromptLibraryVersioningRepository,
    private readonly providers: MultiProviderSupportRepository,
    private readonly tenants: TenantFlags,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /**
   * List golden sets.
   * In plain words: the sets of the caller's own scope, without the test text.
   *
   * @contract API-AIG-12
   * @ac       AC-AIG-19, AC-SEC-AIG-01
   */
  async listGoldenSets(caller: Caller, query: unknown): Promise<GoldenSetPageView> {
    this.known(caller);
    const q = await this.checked(caller, () => this.validator.validate(GOLDEN_RULES.list, query ?? {}) as { limit?: number; cursor?: string });
    const page = await this.sets.listSets({ scopeKey: this.scopeOf(caller), limit: q.limit ?? DEFAULT_LIMIT, cursor: q.cursor });
    return { items: page.items.map((s) => this.view(s)), nextCursor: page.nextCursor };
  }

  /**
   * Create a golden set.
   * In plain words: a name, a document type and 1 to 100 test documents with their correct answers, saved in one write.
   *
   * @contract API-AIG-13
   * @ac       AC-AIG-19, AC-SEC-AIG-02, AC-SEC-AIG-04
   */
  async createGoldenSet(caller: Caller, input: unknown, key?: string): Promise<GoldenSetView> {
    this.known(caller);
    await this.open(caller);
    return this.once(caller, 'create', key, async () => {
      const req = await this.checked(caller, () => checkGoldenSet(this.validator, input));
      const scopeKey = this.scopeOf(caller);
      const made = await this.sets.inTransaction(async (tx) => {
        if ((await this.sets.countSets(scopeKey, tx)) >= MAX_SETS) await this.refuse(caller, undefined, 'GOLDEN_LIMIT_REACHED');
        if (await this.sets.nameTaken(scopeKey, req.name, tx)) await this.refuse(caller, undefined, 'GOLDEN_NAME_TAKEN');
        const saved = await this.sets.createSet(tx, { scopeKey, tenantId: caller.role === PLATFORM_ADMIN ? undefined : caller.tenantId, name: req.name, documentType: req.documentType, items: req.items, actorId: caller.userId });
        await this.record(caller, 'golden_set.created', saved.id, 'success', { name: saved.name, document_type: saved.documentType, items: saved.items.length });
        return saved;
      });
      return this.view(made);
    });
  }

  /**
   * Run an evaluation.
   * In plain words: ask for the set to be run against a prompt version or a model; the answer is a queued run, and the AI gateway finishes it.
   *
   * @contract API-AIG-14
   * @ac       AC-AIG-17, AC-SEC-AIG-01, AC-SEC-AIG-04
   */
  async runEvaluation(caller: Caller, params: unknown, input: unknown, key?: string): Promise<RunView> {
    this.known(caller);
    await this.open(caller);
    const id = await this.checked(caller, () => (this.validator.validate(GOLDEN_RULES.id, params) as { golden_set_id: string }).golden_set_id);
    return this.once(caller, `run:${id}`, key, async () => {
      const target = await this.checked(caller, () => checkRunTarget(this.validator, input));
      const set = await this.sets.findSet(id);
      if (!set || set.scopeKey !== this.scopeOf(caller)) return this.refuse(caller, id, 'GOLDEN_SET_NOT_FOUND');
      await this.knownTarget(caller, target);
      const run = await this.sets.inTransaction(async (tx) => {
        if (await this.sets.openRun(id, tx)) await this.refuse(caller, id, 'RUN_IN_PROGRESS');
        const made = await this.sets.createRun(tx, { goldenSetId: id, scopeKey: set.scopeKey, ...target, requestedBy: caller.userId });
        await this.record(caller, 'golden_run.requested', made.id, 'success', { golden_set_id: id, prompt_id: target.promptId, model: target.model });
        return made;
      });
      return this.runView(run);
    });
  }

  /**
   * Finish a run with the answers of the model (called by the AI gateway).
   * In plain words: score each document, compare with the earlier finished run of the same set, flag the documents that got worse, save it all together.
   *
   * @ac AC-AIG-17, AC-AIG-18
   */
  async completeRun(runId: string, answers: unknown): Promise<RunScore> {
    return this.sets.inTransaction(async (tx) => {
      const run = await this.sets.findRun(runId, tx);
      if (!run || run.state !== 'queued') throw new Error('RUN_NOT_OPEN');
      const set = (await this.sets.findSet(run.goldenSetId, tx)) as GoldenSetRecord;
      const earlier = await this.sets.lastCompletedRun(set.id, tx);
      const score = scoreRun(set.items, answers, earlier?.results);
      await this.sets.completeRun(tx, runId, { ...score, comparedTo: earlier?.id, completedAt: this.now() });
      await this.audit.write({ actorId: 'system', action: 'golden_run.completed', tenantId: set.tenantId ?? 'platform', targetId: runId, result: 'success', detail: { golden_set_id: set.id, accuracy_permille: score.accuracyPermille, worse: score.worseCount } });
      return score;
    });
  }

  /** Mark a run failed (the gateway could not get the answers). */
  async failRun(runId: string): Promise<void> {
    await this.sets.inTransaction(async (tx) => {
      const run = await this.sets.findRun(runId, tx);
      if (!run || run.state !== 'queued') throw new Error('RUN_NOT_OPEN');
      await this.sets.failRun(tx, runId);
    });
  }

  /** The prompt must be one the caller may use (its own, or an active platform prompt for a tenant); the provider must exist and be allowed for the tenant. */
  private async knownTarget(caller: Caller, t: { promptId?: string; providerId?: string; model?: string }): Promise<void> {
    const problems: FieldProblem[] = [];
    if (t.promptId) {
      const p = await this.prompts.find(t.promptId);
      const mine = p && (p.scopeKey === this.scopeOf(caller) || (caller.role !== PLATFORM_ADMIN && p.scopeKey === 'platform' && p.state === 'active'));
      if (!mine) problems.push({ field: 'prompt_id', problem: 'is not a known prompt' });
    }
    const provider = t.providerId ? await this.providers.find(t.providerId) : undefined;
    if (t.providerId && !provider) problems.push({ field: 'provider_id', problem: 'is not a known provider' });
    if (problems.length) await this.checked(caller, () => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems }); });
    if (provider) {
      const d = this.policy.decide(caller.role !== PLATFORM_ADMIN && (await this.tenants.privateOnly(caller.tenantId)), { id: provider.id, kind: provider.kind, enabled: provider.enabled });
      if (!d.allowed) await this.refuse(caller, t.providerId, d.reason);
    }
  }

  private scopeOf(caller: Caller): string { return caller.role === PLATFORM_ADMIN ? 'platform' : caller.tenantId; }

  private view(s: GoldenSetRecord): GoldenSetView {
    return { id: s.id, scope: s.scopeKey === 'platform' ? 'platform' : 'tenant', name: s.name, documentType: s.documentType, itemCount: s.items.length, itemNames: s.items.map((i) => i.name), lastRun: s.lastRun, createdAt: s.createdAt };
  }

  private runView(r: RunRecord): RunView {
    return { id: r.id, goldenSetId: r.goldenSetId, state: r.state, promptId: r.promptId, providerId: r.providerId, model: r.model, createdAt: r.createdAt };
  }

  private known(caller: Caller): void {
    if (caller.role !== PLATFORM_ADMIN && caller.role !== TENANT_ADMIN) throw new Error('FORBIDDEN');
  }

  private async open(caller: Caller): Promise<void> {
    if (caller.role === TENANT_ADMIN && CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) await this.refuse(caller, undefined, 'TRANSITION_REFUSED');
  }

  private async refuse(caller: Caller, targetId: string | undefined, code: string): Promise<never> {
    await this.record(caller, 'golden.refused', targetId, 'refused', { code });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T): Promise<T> {
    try {
      return check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.record(caller, 'golden.refused', undefined, 'refused', { code: (e as Error).message, fields: fields?.map((f) => f.field) });
      throw e;
    }
  }

  private once<T>(caller: Caller, what: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:golden:${what}:${key}`, run) : run();
  }

  private record(caller: Caller, action: string, targetId: string | undefined, result: AuditEntryInput['result'], detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action, tenantId: caller.tenantId, targetId, result, detail });
  }
}
