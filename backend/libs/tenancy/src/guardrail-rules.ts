/**
 * @file    guardrail-rules.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Field rules of guardrails. In plain words: which kinds of content a tenant may block or flag, which personal details may be masked, how the platform and a tenant setting combine, and how a request body is checked.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-012
 * @ac       AC-AIG-20, AC-AIG-21, AC-AIG-22, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-15, API-AIG-16
 * @subtask  ST-AIG01-012-BE-04
 */


import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';

/** {blue}Suggested kinds of content and personal details; KCHSL to confirm which kinds must be masked and for which tenants (FRD query).{/blue} */
export const FILTER_CATEGORIES = ['abusive_language', 'personal_data', 'credentials', 'unsafe_content'] as const;
export const FILTER_ACTIONS = ['flag', 'block'] as const;
export const MASK_FIELDS = ['phone', 'email', 'card_number', 'national_id'] as const;
export type FilterCategory = (typeof FILTER_CATEGORIES)[number];
export type FilterAction = (typeof FILTER_ACTIONS)[number];
export type MaskField = (typeof MASK_FIELDS)[number];
export interface FilterRule { category: FilterCategory; action: FilterAction }
export interface GuardrailSettings { filterRules: FilterRule[]; maskingOn: boolean; maskedFields: MaskField[]; hiddenInstructionsAction: FilterAction }
export interface GuardrailInput { filterRules?: FilterRule[]; maskingOn?: boolean; maskedFields?: MaskField[]; hiddenInstructionsAction?: FilterAction }

export const DEFAULT_GUARDRAILS: GuardrailSettings = { filterRules: [], maskingOn: false, maskedFields: [], hiddenInstructionsAction: 'flag' };

const BODY: Readonly<Record<string, FieldRule>> = {
  masking_on: { type: 'bool', optional: true },
  hidden_instructions_action: { type: 'enum', values: [...FILTER_ACTIONS], optional: true },
};
const RULE: Readonly<Record<string, FieldRule>> = { category: { type: 'enum', values: [...FILTER_CATEGORIES] }, action: { type: 'enum', values: [...FILTER_ACTIONS] } };

const fail = (problems: FieldProblem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems }); };
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const strictness = (a: FilterAction): number => (a === 'block' ? 1 : 0);
const stricter = (a: FilterAction, b: FilterAction): FilterAction => (strictness(a) >= strictness(b) ? a : b);

/** The body of API-AIG-16: any of the four settings; a list replaces the old list. At least one must be given. */
export function checkGuardrails(validator: RequestValidator, input: unknown): GuardrailInput {
  if (!isObject(input)) return validator.validate(BODY, input) as never;
  const { filter_rules: rules, masked_fields: fields, ...rest } = input;
  const problems: FieldProblem[] = [];
  const out: GuardrailInput = {};
  try {
    const s = validator.validate(BODY, rest) as { masking_on?: boolean; hidden_instructions_action?: FilterAction };
    out.maskingOn = s.masking_on; out.hiddenInstructionsAction = s.hidden_instructions_action;
  } catch (e) { problems.push(...((e as { fields?: FieldProblem[] }).fields ?? [])); }
  if (rules !== undefined) out.filterRules = checkRules(validator, rules, problems);
  if (fields !== undefined) {
    if (!Array.isArray(fields) || fields.length > MASK_FIELDS.length || fields.some((f) => !(MASK_FIELDS as readonly unknown[]).includes(f)) || new Set(fields).size !== fields.length) problems.push({ field: 'masked_fields', problem: `must be a list of different kinds from: ${MASK_FIELDS.join(', ')}` });
    else out.maskedFields = fields as MaskField[];
  }
  if (!problems.length && Object.values(out).every((v) => v === undefined)) problems.push({ field: '(body)', problem: 'nothing to change' });
  return problems.length ? fail(problems) : out;
}

function checkRules(validator: RequestValidator, rules: unknown, problems: FieldProblem[]): FilterRule[] | undefined {
  if (!Array.isArray(rules) || rules.length > FILTER_CATEGORIES.length) { problems.push({ field: 'filter_rules', problem: `must be a list of at most ${FILTER_CATEGORIES.length} rules` }); return undefined; }
  const seen = new Set<string>();
  const list: FilterRule[] = [];
  rules.forEach((r, i) => {
    const path = `filter_rules[${i}]`;
    if (!isObject(r)) { problems.push({ field: path, problem: 'must be an object' }); return; }
    try {
      const v = validator.validate(RULE, r) as { category: FilterCategory; action: FilterAction };
      if (seen.has(v.category)) problems.push({ field: path, problem: 'repeats a category of an earlier rule' });
      seen.add(v.category);
      list.push({ category: v.category, action: v.action });
    } catch (e) { for (const f of (e as { fields?: FieldProblem[] }).fields ?? []) problems.push({ field: f.field === '(body)' ? path : `${path}.${f.field}`, problem: f.problem }); }
  });
  return list;
}

/** The settings after a change: fields not given stay as they were. Masking on needs at least one kind to mask. */
export function applyChange(old: GuardrailSettings, change: GuardrailInput): GuardrailSettings {
  const next: GuardrailSettings = {
    filterRules: change.filterRules ?? old.filterRules,
    maskingOn: change.maskingOn ?? old.maskingOn,
    maskedFields: change.maskedFields ?? old.maskedFields,
    hiddenInstructionsAction: change.hiddenInstructionsAction ?? old.hiddenInstructionsAction,
  };
  if (next.maskingOn && next.maskedFields.length === 0) fail([{ field: 'masked_fields', problem: 'must name at least one kind while masking is on' }]);
  return next;
}

/**
 * What applies to a tenant: the platform settings are a floor a tenant can only make stricter.
 * A kind is filtered if either side filters it (block beats flag); masking is on if either side has it on; masked kinds are those of the sides that have masking on.
 */
export function effectiveGuardrails(platform: GuardrailSettings, tenant: GuardrailSettings | undefined): GuardrailSettings {
  if (!tenant) return platform;
  const byCategory = new Map<FilterCategory, FilterAction>();
  for (const r of [...platform.filterRules, ...tenant.filterRules]) byCategory.set(r.category, byCategory.has(r.category) ? stricter(byCategory.get(r.category) as FilterAction, r.action) : r.action);
  const fields = new Set<MaskField>([...(platform.maskingOn ? platform.maskedFields : []), ...(tenant.maskingOn ? tenant.maskedFields : [])]);
  return {
    filterRules: FILTER_CATEGORIES.filter((c) => byCategory.has(c)).map((category) => ({ category, action: byCategory.get(category) as FilterAction })),
    maskingOn: platform.maskingOn || tenant.maskingOn,
    maskedFields: MASK_FIELDS.filter((f) => fields.has(f)),
    hiddenInstructionsAction: stricter(platform.hiddenInstructionsAction, tenant.hiddenInstructionsAction),
  };
}
