/**
 * @file    ai-provider-rules.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the AI provider rules. In plain words: these tests prove which providers and addresses are accepted and which are refused with the field named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-004-S01
 * @story    US-AIG01-004
 * @ac       AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01 to AC-SEC-PADM-10-05
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @subtask  ST-AIG01-004-BE-02
 */

import { RequestValidator } from '@pdf/security';
import { checkProviderBody, endpointProblem, maskKeyRef } from './ai-provider-rules';

const v = new RequestValidator();
const KEY = 'sk-test-ABCDEFGHIJKLMNOPQRST';
const names = (f: () => unknown): string[] => { try { f(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((x) => x.field); } };

describe('AI provider rules', () => {
  it('accepts a cloud provider and a local model', () => {
    expect(checkProviderBody(v, 'create', { name: 'OpenAI main', kind: 'cloud', adapter: 'openai', api_key: KEY })).toMatchObject({ name: 'OpenAI main' });
    expect(checkProviderBody(v, 'create', { name: 'Private model', kind: 'local', adapter: 'openai_compatible', base_url: 'http://models.corp.example:8000/v1' })).toMatchObject({ kind: 'local' });
  });
  it('names the field of each wrong create request', () => {
    const cases: [Record<string, unknown>, string[]][] = [
      [{ kind: 'cloud', adapter: 'openai', api_key: KEY }, ['name']],
      [{ name: 'x', kind: 'cloud', adapter: 'openai', api_key: KEY }, ['name']],
      [{ name: 'A one', kind: 'cloud', adapter: 'openai_compatible', api_key: KEY }, ['adapter']],
      [{ name: 'A one', kind: 'local', adapter: 'openai', base_url: 'http://m.corp.example/v1' }, ['adapter']],
      [{ name: 'A one', kind: 'local', adapter: 'openai_compatible' }, ['base_url']],
      [{ name: 'A one', kind: 'cloud', adapter: 'openai' }, ['api_key']],
      [{ name: 'A one', kind: 'cloud', adapter: 'openai', api_key: 'short' }, ['api_key']],
      [{ name: 'A one', kind: 'cloud', adapter: 'openai', api_key: KEY, base_url: 'http://api.openai.com' }, ['base_url']],
      [{ name: "x'; DROP TABLE ai_providers;--", kind: 'cloud', adapter: 'openai', api_key: KEY }, ['name']],
      [{ name: 'A one', kind: 'cloud', adapter: 'openai', api_key: KEY, owner: 'x' }, ['owner']],
      [{ name: 'A one', kind: 'cloud', adapter: 'openai', api_key: KEY, enabled: 'yes' }, ['enabled']],
    ];
    for (const [body, expected] of cases) expect(names(() => checkProviderBody(v, 'create', body))).toEqual(expected);
  });
  it('an update changes only what is sent, never the kind or the connector, and needs one field', () => {
    expect(checkProviderBody(v, 'update', { enabled: false }, 'cloud')).toEqual({ enabled: false });
    expect(names(() => checkProviderBody(v, 'update', {}, 'cloud'))).toEqual(['(body)']);
    expect(names(() => checkProviderBody(v, 'update', { kind: 'local' }, 'cloud'))).toEqual(['kind']);
    expect(names(() => checkProviderBody(v, 'update', { base_url: 'http://api.x.com' }, 'cloud'))).toEqual(['base_url']);
  });
  it('a cloud address must be https on a public host; a local address may be private but never the machine itself or the metadata address', () => {
    for (const bad of ['http://api.openai.com', 'https://127.0.0.1', 'https://localhost', 'https://api.corp', 'https://10.0.0.5/v1', 'https://api.openai.com:8443', 'https://u:p@api.openai.com', 'https://api.openai.com/v1?x=1', 'not a url']) expect(endpointProblem('cloud', bad)).toBeDefined();
    expect(endpointProblem('cloud', 'https://api.openai.com/v1')).toBeUndefined();
    for (const bad of ['http://127.0.0.1:8000', 'http://localhost:8000', 'http://169.254.169.254/latest', 'http://0.0.0.0']) expect(endpointProblem('local', bad)).toBeDefined();
    expect(endpointProblem('local', 'http://10.0.0.5:8000/v1')).toBeUndefined();
    expect(endpointProblem('local', 'https://models.corp.example/v1')).toBeUndefined();
  });
  it('a key reference shows only its last four characters', () => {
    expect(maskKeyRef('kms-plat-000007')).toBe('…0007');
    expect(maskKeyRef(undefined)).toBeUndefined();
  });
});
