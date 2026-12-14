/**
 * @file    ai-provider-rules.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Field rules of AI providers. In plain words: what a provider may be called, which kinds and connectors exist, which addresses are allowed, and how a key is checked and masked.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-004
 * @ac       AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01 to AC-SEC-PADM-10-05
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @subtask  ST-AIG01-004-BE-02
 */


import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';

export const PROVIDER_KINDS = ['cloud', 'local'] as const;
/** Connectors known today; others are added as plug-in connectors (AC-AIG-01). */
export const PROVIDER_ADAPTERS = ['openai', 'anthropic', 'openai_compatible'] as const;
export type ProviderKind = (typeof PROVIDER_KINDS)[number];
export type ProviderAdapter = (typeof PROVIDER_ADAPTERS)[number];
/** {blue}At most 50 providers; KCHSL to confirm.{/blue} */
export const MAX_PROVIDERS = 50;
export const DEFAULT_LIMIT = 50;

export interface ProviderInput { name?: string; kind?: ProviderKind; adapter?: ProviderAdapter; base_url?: string; api_key?: string; enabled?: boolean }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NAME = /^[A-Za-z0-9][A-Za-z0-9 ._-]*$/;
const WEB_URL = /^https?:\/\/[A-Za-z0-9][A-Za-z0-9.-]{0,150}(:\d{1,5})?(\/[A-Za-z0-9._~%!$&'()*+,;=:@/-]{0,200})?$/;
const IP_LITERAL = /^\d{1,3}(\.\d{1,3}){3}$/;
const INSIDE_NAME = /(^|\.)(localhost|local|internal|intranet|lan|home|corp)$/i;

export const PROVIDER_FIELD_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  /** API-AIG-02 body. The key travels only here (AC-SEC-PADM-10). */
  create: {
    name: { type: 'string', min: 2, max: 60, pattern: NAME },
    kind: { type: 'enum', values: [...PROVIDER_KINDS] },
    adapter: { type: 'enum', values: [...PROVIDER_ADAPTERS] },
    base_url: { type: 'string', min: 8, max: 300, pattern: WEB_URL, optional: true },
    api_key: { type: 'string', min: 16, max: 4096, pattern: /^[\x21-\x7e]+$/, optional: true },
    enabled: { type: 'bool', optional: true },
  },
  /** API-AIG-03 body: the kind and the connector never change; only what is sent changes. */
  update: {
    name: { type: 'string', min: 2, max: 60, pattern: NAME, optional: true },
    base_url: { type: 'string', min: 8, max: 300, pattern: WEB_URL, optional: true },
    api_key: { type: 'string', min: 16, max: 4096, pattern: /^[\x21-\x7e]+$/, optional: true },
    enabled: { type: 'bool', optional: true },
  },
  id: { provider_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  list: { limit: { type: 'int', min: 1, max: 100, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true } },
};

/**
 * An outside address of a cloud provider must be secure (https), name a public host and carry no password or port.
 * A local (private) model may be on a private host, over http or https, but never at a machine's own address or the cloud metadata address.
 */
export function endpointProblem(kind: ProviderKind, value: string): string | undefined {
  let u: URL;
  try { u = new URL(value); } catch { return 'is not a valid address'; }
  if (u.username || u.password || u.hash || u.search) return 'is not an allowed address';
  const host = u.hostname;
  if (kind === 'cloud') {
    if (u.protocol !== 'https:' || u.port) return 'must be a secure (https) address without a port';
    if (IP_LITERAL.test(host) || host.includes(':') || !host.includes('.') || INSIDE_NAME.test(host)) return 'must name a public host';
    return undefined;
  }
  if (/^(127\.|0\.|169\.254\.)/.test(host) || host === 'localhost' || host === '[::1]' || host === '::1') return 'must not be the platform machine itself or the metadata address';
  return undefined;
}

/** Check a request: fields, then the rules that tie them together. Throws VALIDATION_FAILED naming every wrong field, never a value. */
export function checkProviderBody(validator: RequestValidator, mode: 'create' | 'update', input: unknown, kind?: ProviderKind): ProviderInput {
  const r = validator.validate(PROVIDER_FIELD_RULES[mode], input) as ProviderInput;
  const problems: FieldProblem[] = [];
  if (mode === 'update' && Object.keys(r).length === 0) problems.push({ field: '(body)', problem: 'must contain at least one field to change' });
  const k = mode === 'create' ? r.kind : kind;
  if (mode === 'create') {
    if (k === 'cloud' && r.adapter === 'openai_compatible') problems.push({ field: 'adapter', problem: 'is for a local model; a cloud provider uses openai or anthropic' });
    if (k === 'local' && r.adapter !== 'openai_compatible') problems.push({ field: 'adapter', problem: 'must be openai_compatible for a local model' });
    if (k === 'local' && !r.base_url) problems.push({ field: 'base_url', problem: 'is required for a local model' });
    if (k === 'cloud' && !r.api_key) problems.push({ field: 'api_key', problem: 'is required for a cloud provider' });
  }
  if (r.base_url && k) { const why = endpointProblem(k, r.base_url); if (why) problems.push({ field: 'base_url', problem: why }); }
  if (problems.length) { const e = new Error('VALIDATION_FAILED') as Error & { fields: FieldProblem[] }; e.fields = problems; throw e; }
  return r;
}

/** A reference to a stored key shown without its middle: only the last four characters. */
export function maskKeyRef(ref: string | undefined): string | undefined {
  return ref ? `…${ref.slice(-4)}` : undefined;
}
