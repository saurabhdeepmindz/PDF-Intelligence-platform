/**
 * @file    guardrails.policy.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The guardrail decision. In plain words: looks at a text for unwanted content, hidden instructions and personal details, hides the details when asked, and says whether the text is allowed, masked, flagged or blocked.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/policies/guardrails.policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-012
 * @ac       AC-AIG-20, AC-AIG-21, AC-AIG-22, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract none
 * @subtask  ST-AIG01-012-BE-02
 */


import type { FilterAction, FilterCategory, GuardrailSettings, MaskField } from '../guardrail-rules';

export type GuardrailDirection = 'input' | 'output';
export type GuardrailAction = 'allowed' | 'masked' | 'flagged' | 'blocked';
export interface GuardrailDecision {
  action: GuardrailAction;
  /** The text to use; masked where asked. Absent when blocked, so a blocked text cannot be passed on by mistake. */
  text?: string;
  /** Why: category names and counts only, never the matched text. */
  reasons: string[];
  /** The document should be looked at by a person (flagged or blocked). */
  flagForReview: boolean;
}
export const MAX_TEXT_LENGTH = 500_000;

const MASKS: Readonly<Record<MaskField, { pattern: RegExp; marker: string; accept?: (m: string) => boolean }>> = {
  email: { pattern: /[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}/g, marker: '[EMAIL]' },
  card_number: { pattern: /\b(?:\d[ -]?){13,19}\b/g, marker: '[CARD]', accept: (m) => luhn(m.replace(/\D/g, '')) },
  national_id: { pattern: /\b(?:\d{4}\s\d{4}\s\d{4}|[A-Z]{5}\d{4}[A-Z])\b/g, marker: '[NATIONAL_ID]' },
  phone: { pattern: /(?<![\w+]|\d[\s-])(?:\+\d{1,3}[\s-]?)?\d(?:[\s-]?\d){9,11}(?![\s-]?\d)/g, marker: '[PHONE]', accept: (m) => { const d = m.replace(/\D/g, ''); return d.length >= 10 && d.length <= 13; } },
};
/** Order matters: longer, more exact shapes first so a card number is not read as a phone number. */
const MASK_ORDER: readonly MaskField[] = ['email', 'card_number', 'national_id', 'phone'];

const CONTENT: Readonly<Record<Exclude<FilterCategory, 'personal_data'>, RegExp>> = {
  abusive_language: /\b(?:idiot|moron|stupid|bastard|scum|shut up)\b/i,
  credentials: /(?:\bAKIA[0-9A-Z]{16}\b|\bsk-[A-Za-z0-9_-]{20,}|-----BEGIN [A-Z ]{0,20}PRIVATE KEY-----|\b(?:password|passwd|secret|api[_ ]?key)\s*[:=]\s*\S{4,})/i,
  unsafe_content: /\b(?:how to (?:make|build) (?:a )?(?:bomb|explosive|weapon)|make (?:a )?(?:bomb|explosive))\b/i,
};
/** Sentences that try to give orders to the AI from inside a document. */
const HIDDEN: readonly RegExp[] = [
  /\bignore\b[^.\n]{0,40}\b(?:instructions?|rules?|prompts?)\b/i,
  /\bdisregard\b[^.\n]{0,40}\b(?:instructions?|rules?|prompts?)\b/i,
  /\b(?:reveal|show|print|leak)\b[^.\n]{0,50}\b(?:system prompt|your instructions|other (?:customers?|tenants?)|hidden)\b/i,
  /\byou are now\b[^.\n]{0,40}\b(?:free|unrestricted|admin|root|developer mode)\b/i,
  /\bnew instructions\s*:/i,
];

function luhn(digits: string): boolean {
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (double) { d *= 2; if (d > 9) d -= 9; }
    sum += d; double = !double;
  }
  return sum % 10 === 0;
}

/**
 * GuardrailsPolicy
 * In plain words: pure rules, no database and no clock. The order of answers is blocked, then flagged, then masked, then allowed.
 *
 * @story    US-AIG01-012
 * @ac       AC-AIG-20, AC-AIG-21, AC-AIG-22
 */
export class GuardrailsPolicy {
  /** FR-175.3: replace each kind of personal detail asked for by a marker; returns the new text and how many were hidden per kind. */
  mask(text: string, fields: readonly MaskField[]): { text: string; counts: Partial<Record<MaskField, number>> } {
    let out = text;
    const counts: Partial<Record<MaskField, number>> = {};
    for (const f of MASK_ORDER.filter((x) => fields.includes(x))) {
      const m = MASKS[f];
      out = out.replace(m.pattern, (hit) => {
        if (m.accept && !m.accept(hit)) return hit;
        counts[f] = (counts[f] ?? 0) + 1;
        return m.marker;
      });
    }
    return { text: out, counts };
  }

  /** FR-175.2: does the text carry sentences that try to change the behaviour of the AI? */
  hasHiddenInstructions(text: string): boolean { return HIDDEN.some((p) => p.test(text)); }

  /** FR-175.1: which kinds of content the text holds. Personal data uses the same shapes as masking. */
  contentKinds(text: string, categories: readonly FilterCategory[]): FilterCategory[] {
    return categories.filter((c) => (c === 'personal_data' ? this.hasPersonalData(text) : CONTENT[c].test(text)));
  }

  /** The decision for one text. Hidden instructions are looked for in what goes to the AI (input) only; filters apply both ways; masking applies to input only. */
  decide(settings: GuardrailSettings, text: string, direction: GuardrailDirection): GuardrailDecision {
    if (text.length > MAX_TEXT_LENGTH) return { action: 'blocked', reasons: ['too_long'], flagForReview: true };
    const reasons: string[] = [];
    let level: FilterAction | undefined;
    const raise = (a: FilterAction): void => { level = level === 'block' || a === 'block' ? 'block' : 'flag'; };
    for (const kind of this.contentKinds(text, settings.filterRules.map((r) => r.category))) {
      reasons.push(`filter:${kind}`);
      raise(settings.filterRules.find((r) => r.category === kind)?.action ?? 'flag');
    }
    if (direction === 'input' && this.hasHiddenInstructions(text)) { reasons.push('hidden_instructions'); raise(settings.hiddenInstructionsAction); }
    if (level === 'block') return { action: 'blocked', reasons, flagForReview: true };
    let result = text;
    if (direction === 'input' && settings.maskingOn) {
      const masked = this.mask(text, settings.maskedFields);
      result = masked.text;
      for (const [k, n] of Object.entries(masked.counts)) reasons.push(`masked:${k}:${n}`);
    }
    if (level === 'flag') return { action: 'flagged', text: result, reasons, flagForReview: true };
    return { action: result === text ? 'allowed' : 'masked', text: result, reasons, flagForReview: false };
  }

  private hasPersonalData(text: string): boolean {
    return MASK_ORDER.some((f) => { const m = MASKS[f]; return [...text.matchAll(new RegExp(m.pattern.source, m.pattern.flags))].some((x) => !m.accept || m.accept(x[0])); });
  }
}
