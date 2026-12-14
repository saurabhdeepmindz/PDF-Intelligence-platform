/**
 * @file    guardrails.service.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Holds the business rules of guardrails. In plain words: the platform administrator sets the floor for all tenants, a tenant administrator makes it stricter for its own tenant, and the AI gateway asks for each text to be checked, masked, flagged or blocked.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/services/guardrails.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-012
 * @ac       AC-AIG-20, AC-AIG-21, AC-AIG-22, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-15, API-AIG-16
 * @subtask  ST-AIG01-012-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import { DEFAULT_GUARDRAILS, applyChange, checkGuardrails, effectiveGuardrails } from '../guardrail-rules';
import type { GuardrailSettings } from '../guardrail-rules';
import { GuardrailsPolicy } from '../policies/guardrails.policy';
import type { GuardrailDecision, GuardrailDirection } from '../policies/guardrails.policy';
import type { GuardrailRecord, GuardrailsRepository } from '../repositories/guardrails';
import type { TenantFlags } from './model-routing-fallback.service';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort } from './tenant-onboarding.types';

const TENANT_ADMIN = 'A4';
const CLOSED = new Set(['deleting', 'removed']);
export interface GuardrailsView { scope: 'platform' | 'tenant'; settings: GuardrailSettings; effective: GuardrailSettings; updatedAt?: Date }
export interface TextCheck { tenantId: string; requestId: string; text: string; direction: GuardrailDirection; documentId?: string }

/**
 * GuardrailsService
 * Holds the business rules of the story.
 * In plain words: the platform setting is a floor and a tenant can only make it stricter; a change replaces what it names in one write and is audited;
 * a text that is masked, flagged or blocked is audited with the kinds found and never the text itself.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-012; workflows W26, W27, W34; frd FR-175; contracts API-AIG-15, API-AIG-16
 * @story    US-AIG01-012
 * @contract API-AIG-15, API-AIG-16
 * @ac       AC-AIG-20, AC-AIG-21, AC-AIG-22, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @owasp   A01 AC-SEC-AIG-01
 * @owasp   A03 AC-SEC-AIG-02
 * @owasp   A09 AC-SEC-AIG-04
 */
export class GuardrailsService {
  private readonly policy = new GuardrailsPolicy();
  constructor(
    private readonly repo: GuardrailsRepository,
    private readonly tenants: Pick<TenantFlags, 'statusOf'>,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
  ) {}

  /**
   * Read guardrail settings.
   * In plain words: a platform administrator sees the platform settings; a tenant administrator sees its own settings and what applies after the platform floor.
   *
   * @contract API-AIG-15
   * @ac       AC-AIG-20, AC-SEC-AIG-01
   */
  async getGuardrails(caller: Caller): Promise<GuardrailsView> {
    this.known(caller);
    return this.view(caller);
  }

  /**
   * Change guardrail settings.
   * In plain words: the settings named in the body replace the old ones in one write; masking on needs at least one kind to mask.
   *
   * @contract API-AIG-16
   * @ac       AC-AIG-21, AC-SEC-AIG-02, AC-SEC-AIG-04
   */
  async setGuardrails(caller: Caller, input: unknown, key?: string): Promise<GuardrailsView> {
    this.known(caller);
    if (caller.role === TENANT_ADMIN && CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) await this.refuse(caller, 'TRANSITION_REFUSED');
    return this.once(caller, key, async () => {
      const scopeKey = this.scopeOf(caller);
      const settings = await this.checked(caller, async () => applyChange(this.plain(await this.repo.find(scopeKey)), checkGuardrails(this.validator, input)));
      await this.repo.inTransaction(async (tx) => {
        await this.repo.save(tx, { scopeKey, tenantId: caller.role === PLATFORM_ADMIN ? undefined : caller.tenantId, settings, actorId: caller.userId });
        await this.audit.write({ actorId: caller.userId, action: 'guardrails.changed', tenantId: caller.tenantId, result: 'success',
          detail: { scope: caller.role === PLATFORM_ADMIN ? 'platform' : 'tenant', filter_rules: settings.filterRules.length, masking_on: settings.maskingOn, masked_fields: settings.maskedFields.length, hidden_instructions_action: settings.hiddenInstructionsAction } });
      });
      return this.view(caller);
    });
  }

  /**
   * FR-175.1 to FR-175.4: check one text for the tenant. Called by the AI gateway for each text that goes to or comes from a provider.
   * A text that is not allowed as it is leaves an audit entry (kinds and counts, never the text); a flagged or blocked one asks for human review.
   */
  async checkText(req: TextCheck): Promise<GuardrailDecision> {
    const effective = await this.effectiveFor(req.tenantId);
    const decision = this.policy.decide(effective, req.text, req.direction);
    if (decision.action !== 'allowed') {
      await this.audit.write({ actorId: 'system', action: `ai.guardrail_${decision.action}`, tenantId: req.tenantId, result: decision.action === 'blocked' ? 'refused' : 'success',
        detail: { request_id: req.requestId, direction: req.direction, reasons: decision.reasons, flag_for_review: decision.flagForReview, ...(req.documentId ? { document_id: req.documentId } : {}) } });
    }
    return decision;
  }

  /** What applies to a tenant: the platform floor with the tenant settings on top. */
  async effectiveFor(tenantId: string): Promise<GuardrailSettings> {
    const platform = this.plain(await this.repo.find('platform'));
    const own = await this.repo.find(tenantId);
    return effectiveGuardrails(platform, own ? this.plain(own) : undefined);
  }

  private async view(caller: Caller): Promise<GuardrailsView> {
    const own = await this.repo.find(this.scopeOf(caller));
    const settings = this.plain(own);
    const effective = caller.role === PLATFORM_ADMIN ? settings : await this.effectiveFor(caller.tenantId);
    return { scope: caller.role === PLATFORM_ADMIN ? 'platform' : 'tenant', settings, effective, updatedAt: own?.updatedAt };
  }

  private plain(r: GuardrailRecord | undefined): GuardrailSettings {
    return r ? { filterRules: r.filterRules, maskingOn: r.maskingOn, maskedFields: r.maskedFields, hiddenInstructionsAction: r.hiddenInstructionsAction } : DEFAULT_GUARDRAILS;
  }

  private scopeOf(caller: Caller): string { return caller.role === PLATFORM_ADMIN ? 'platform' : caller.tenantId; }

  private known(caller: Caller): void {
    if (caller.role !== PLATFORM_ADMIN && caller.role !== TENANT_ADMIN) throw new Error('FORBIDDEN');
  }

  private async refuse(caller: Caller, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'guardrails.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'guardrails.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }

  private once<T>(caller: Caller, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:guardrails:${key}`, run) : run();
  }
}
