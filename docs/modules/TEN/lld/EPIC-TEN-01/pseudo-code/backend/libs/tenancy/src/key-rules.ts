/**
 * @file    key-rules.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The field rules, test check and wording of tenant keys. In plain words: which fields the key call may carry, how a supplied key is checked before it is accepted, and what each withdrawal makes unavailable (FR-157.1 to FR-157.4). {blue}The key formats and the wording are suggestions; the owner to confirm.{/blue}
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/key-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-009
 * @subtask ST-TEN01-009-BE-04
 */

import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';

export type KeyPurpose = 'data' | 'provider';
export type KeyAction = 'set' | 'withdraw';
export interface KeyRequest { purpose: KeyPurpose; action: KeyAction; provider?: string; key?: string }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const KEY_FIELD_RULES: { set: Readonly<Record<string, FieldRule>>; idOnly: Readonly<Record<string, FieldRule>> } = {
  /** API-TEN-13 body. The key travels only here, never in the address (AC-SEC-TEN-02). */
  set: {
    purpose: { type: 'enum', values: ['data', 'provider'] },
    action: { type: 'enum', values: ['set', 'withdraw'] },
    provider: { type: 'string', min: 2, max: 40, pattern: /^[a-z0-9][a-z0-9_-]*$/, optional: true },
    key: { type: 'string', min: 16, max: 4096, pattern: /^[\x21-\x7e]+$/, optional: true },
  },
  /** API-TEN-13 path. */
  idOnly: { tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
};

/** The test check of a supplied key. Returns why it is refused, or undefined. It looks at the form only; it never calls an outside system. */
export function keyProblem(purpose: KeyPurpose, key: string): string | undefined {
  if (purpose === 'data') {
    const bytes = /^[A-Za-z0-9+/]+={0,2}$/.test(key) ? Buffer.from(key, 'base64') : undefined;
    return bytes && bytes.length === 32 ? undefined : 'must be a base64 text that holds exactly 32 bytes (a 256-bit key)';
  }
  return key.length >= 20 ? undefined : 'is too short to be a provider key';
}

/** Check the whole request: fields, then the rules that tie them together. Throws VALIDATION_FAILED naming every wrong field, never a value. */
export function checkKeyRequest(validator: RequestValidator, input: unknown): KeyRequest {
  const r = validator.validate(KEY_FIELD_RULES.set, input) as unknown as KeyRequest;
  const problems: FieldProblem[] = [];
  if (r.purpose === 'provider' && !r.provider) problems.push({ field: 'provider', problem: 'is required for a provider key' });
  if (r.purpose === 'data' && r.provider) problems.push({ field: 'provider', problem: 'is not used for a data key' });
  if (r.action === 'set') {
    if (!r.key) problems.push({ field: 'key', problem: 'is required to set a key' });
    else { const why = keyProblem(r.purpose, r.key); if (why) problems.push({ field: 'key', problem: why }); }
  } else if (r.key) problems.push({ field: 'key', problem: 'is not used when withdrawing' });
  if (problems.length) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
  return r;
}

/** What becomes unreadable or unavailable when a key is withdrawn (FR-157.3, AC-TEN-16). */
export function withdrawalImpact(purpose: KeyPurpose, provider?: string): string {
  return purpose === 'data'
    ? 'Data encrypted with the tenant-held key can no longer be read until a key is supplied again; new data is protected with the platform-held key.'
    : `Calls to the AI provider "${provider}" with the tenant's own key stop; they use the platform key if the plan allows it, otherwise they are refused.`;
}

/** Show a key reference in masked form: only its last four characters (AC-TEN-15). */
export function maskRef(ref: string): string { return `****${ref.slice(-4)}`; }
