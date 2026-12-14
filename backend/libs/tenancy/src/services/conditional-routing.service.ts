/**
 * @file    conditional-routing.service.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Holds the business rules of routing. In plain words: a tenant reads and changes the routing rules of its own pipelines only, can try them on a sample before saving, and the platform decides the route of a document by the first rule that fits and records why.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/services/conditional-routing.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-011
 * @ac       AC-PIP-21, AC-PIP-22, AC-PIP-23, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-07, API-PIP-08
 * @subtask  ST-PIP01-011-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import { PIPELINE_RULES } from '../pipeline-rules';
import type { ConditionalRoutingRepository } from '../repositories/conditional-routing';
import { LOW_CONFIDENCE, checkFacts, checkRules, evaluate } from '../routing-rules';
import type { Facts, Route, RouteRule } from '../routing-rules';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort } from './tenant-onboarding.types';
import type { TenantFlags } from './model-routing-fallback.service';

export interface PipelineRoutingView { pipelineId: string; rules: RouteRule[]; version: number; updatedAt?: Date; saved: boolean; lowConfidence: number; sample?: Route }
const CLOSED = new Set(['deleting', 'removed']);
const BODY_FIELDS = ['rules', 'if_version', 'dry_run', 'sample'];

/**
 * ConditionalRoutingService
 * Holds the business rules of the story.
 * In plain words: the rules belong to a pipeline; a ready-made pipeline has none and cannot be given any; a change is saved on the version the caller read or not at all;
 * a try on a sample changes nothing; `routeFor` is what the workers call to decide where a document goes, and it audits the route and the reason.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-011; workflows W02, W07; frd FR-141; contracts API-PIP-07, API-PIP-08
 * @story    US-PIP01-011
 * @contract API-PIP-07, API-PIP-08
 * @ac       AC-PIP-21, AC-PIP-22, AC-PIP-23, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @owasp   A01 AC-SEC-PIP-01
 * @owasp   A03 AC-SEC-PIP-02
 * @owasp   A04 AC-SEC-PIP-03
 * @owasp   A09 AC-SEC-PIP-04
 */
export class ConditionalRoutingService {
  constructor(
    private readonly repo: ConditionalRoutingRepository,
    private readonly tenants: Pick<TenantFlags, 'statusOf'>,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
  ) {}

  /**
   * Read the routing rules of a pipeline.
   * In plain words: the saved rules and their version (0 when none), for a ready-made pipeline or one of the caller's own.
   *
   * @contract API-PIP-07
   * @ac       AC-PIP-21, AC-SEC-PIP-01
   */
  async getRules(caller: Caller, params: unknown): Promise<PipelineRoutingView> {
    this.known(caller);
    const id = await this.pipelineId(caller, params);
    await this.visible(caller, id);
    const rec = await this.repo.get(id);
    return { pipelineId: id, rules: rec?.rules ?? [], version: rec?.version ?? 0, updatedAt: rec?.updatedAt, saved: true, lowConfidence: LOW_CONFIDENCE };
  }

  /**
   * Change the routing rules of a pipeline.
   * In plain words: the whole list is replaced; with `dry_run` nothing is saved and the sample shows where it would go.
   *
   * @contract API-PIP-08
   * @ac       AC-PIP-21, AC-PIP-22, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-04
   */
  async setRules(caller: Caller, params: unknown, input: unknown, key?: string): Promise<PipelineRoutingView> {
    this.known(caller);
    if (caller.role !== 'A4') await this.refuse(caller, undefined, 'FORBIDDEN');
    const id = await this.pipelineId(caller, params);
    const pipeline = await this.visible(caller, id);
    if (pipeline.predefined || pipeline.scopeKey === 'platform') await this.refuse(caller, id, 'PIPELINE_READ_ONLY');
    const req = await this.checked(caller, () => this.body(input));
    const sample = req.sample ? evaluate(req.rules, req.sample) : undefined;
    if (req.dryRun) return { pipelineId: id, rules: req.rules, version: (await this.repo.get(id))?.version ?? 0, saved: false, lowConfidence: LOW_CONFIDENCE, sample };
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) await this.refuse(caller, id, 'TRANSITION_REFUSED');
    return this.once(caller, `routing:${id}`, key, async () => {
      const done = await this.repo.inTransaction(async (tx) => {
        const expected = req.ifVersion ?? (await this.repo.get(id, tx))?.version ?? 0;
        const saved = await this.repo.save(tx, { pipelineId: id, rules: req.rules, expectedVersion: expected, actorId: caller.userId });
        if (!saved) return undefined;
        await this.audit.write({ actorId: caller.userId, action: 'pipeline.routing_changed', tenantId: caller.tenantId, targetId: id, result: 'success', detail: { rules: saved.rules.length, version: saved.version } });
        return saved;
      });
      if (!done) return this.refuse(caller, id, 'PIPELINE_CHANGED');
      return { pipelineId: id, rules: done.rules, version: done.version, updatedAt: done.updatedAt, saved: true, lowConfidence: LOW_CONFIDENCE, sample };
    });
  }

  /**
   * Decide where a document goes (called by the workers, not over HTTP).
   * In plain words: the first rule that fits, or review for low confidence, or on as normal; the route and the reason are written to the audit trail.
   *
   * @contract API-PIP-08
   * @ac       AC-PIP-21, AC-PIP-23
   */
  async routeFor(o: { tenantId: string; pipelineId: string; jobId: string; facts: Facts }): Promise<Route> {
    const route = evaluate((await this.repo.get(o.pipelineId))?.rules ?? [], o.facts);
    await this.audit.write({ actorId: 'system', action: 'job.routed', tenantId: o.tenantId, targetId: o.jobId, result: 'success', detail: { route: route.route, rule: route.rule, step: route.step, reason: route.reason } });
    return route;
  }

  private body(input: unknown): { rules: RouteRule[]; ifVersion?: number; dryRun: boolean; sample?: Facts } {
    const obj = (typeof input === 'object' && input !== null && !Array.isArray(input) ? input : undefined) as Record<string, unknown> | undefined;
    if (!obj) return this.validator.validate({ rules: { type: 'string' } }, input) as never;
    const extra: FieldProblem[] = Object.keys(obj).filter((k) => !BODY_FIELDS.includes(k)).map((k) => ({ field: k, problem: 'unknown field' }));
    const head = this.sub({ if_version: { type: 'int', min: 0, max: 1_000_000, optional: true }, dry_run: { type: 'bool', optional: true } }, { if_version: obj.if_version, dry_run: obj.dry_run }, extra);
    let sample: Facts | undefined;
    if (obj.sample !== undefined) { try { sample = checkFacts(this.validator, obj.sample); } catch (e) { for (const f of (e as { fields?: FieldProblem[] }).fields ?? []) extra.push({ field: `sample.${f.field}`, problem: f.problem }); } }
    let rules: RouteRule[] = [];
    try { rules = checkRules(this.validator, obj.rules); } catch (e) { extra.push(...((e as { fields?: FieldProblem[] }).fields ?? [])); }
    if (extra.length) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: extra });
    return { rules, ifVersion: head.if_version as number | undefined, dryRun: head.dry_run === true, sample };
  }

  private sub(schema: Parameters<RequestValidator['validate']>[0], value: Record<string, unknown>, out: FieldProblem[]): Record<string, unknown> {
    try { return this.validator.validate(schema, Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined))); } catch (e) { out.push(...((e as { fields?: FieldProblem[] }).fields ?? [])); return {}; }
  }

  /** The pipeline when it is ready-made or the caller's own; anything else is not found. */
  private async visible(caller: Caller, id: string): Promise<{ id: string; scopeKey: string; predefined: boolean }> {
    const found = await this.repo.findPipeline(id);
    if (!found || (found.scopeKey !== 'platform' && (caller.role === PLATFORM_ADMIN || found.scopeKey !== caller.tenantId))) return this.refuse(caller, id, 'PIPELINE_NOT_FOUND');
    return found;
  }

  private pipelineId(caller: Caller, params: unknown): Promise<string> {
    return this.checked(caller, () => (this.validator.validate(PIPELINE_RULES.id, params) as { pipeline_id: string }).pipeline_id);
  }

  private known(caller: Caller): void {
    if (!['A1', 'A2', 'A3', 'A4'].includes(caller.role)) throw new Error('FORBIDDEN');
  }

  private async refuse(caller: Caller, pipelineId: string | undefined, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'pipeline.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, ...(pipelineId ? { pipeline_id: pipelineId } : {}) } });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'pipeline.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }

  private once<T>(caller: Caller, scope: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:${scope}:${key}`, run) : run();
  }
}
