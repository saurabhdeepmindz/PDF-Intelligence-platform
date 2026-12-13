/**
 * @file    security-headers.interceptor.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security tests of the security headers. In plain words: every response carries the project's header set, only listed origins are allowed, debug pages are blocked in production, a failure answer shows no internal detail, and the repository and images hold no production value or administrator user.
 *
 * @tc       TC-PLT00-005-S01 to S06
 * @story    US-PLT00-005
 * @ac       AC-SEC-PLT-26 to 31
 * @contract none
 * @subtask  ST-PLT00-005-BE-03
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SecurityHeaders } from './security-headers.interceptor';

const REPO = join(__dirname, '..', '..', '..', '..', '..');

describe('SecurityHeaders', () => {
  const h = new SecurityHeaders();

  // In plain words: any response carries content policy, no type guessing, frame protection, referrer policy, transport policy.
  it('TC-PLT00-005-S01 sets the project header set and removes the server fingerprint', () => {
    const out = h.apply({ 'X-Powered-By': 'Express', 'Content-Type': 'application/json' });
    expect(out).toMatchObject({
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'Content-Type': 'application/json',
    });
    expect(out['X-Powered-By']).toBeUndefined();
  });

  // In plain words: a request from an origin that is not on the list is refused; a listed one gets exactly its own origin back.
  it('TC-PLT00-005-S02 allows only listed origins and never answers with a wildcard', () => {
    const list = ['https://console.example.org'];
    expect(h.corsOrigin('https://console.example.org', list)).toBe('https://console.example.org');
    expect(h.corsOrigin('https://evil.example.org', list)).toBeUndefined();
    expect(h.corsOrigin('null', list)).toBeUndefined();
    expect(h.corsOrigin(undefined, list)).toBeUndefined();
    expect(() => h.corsOrigin('https://x', ['*'])).toThrow('CORS_WILDCARD_REFUSED');
  });

  // In plain words: in production there are no documentation or debug endpoints.
  it('TC-PLT00-005-S03 blocks documentation and debug paths in production only', () => {
    for (const p of ['/docs', '/api-docs', '/swagger', '/openapi.json', '/debug/vars', '/api/v1/docs']) expect(h.isBlockedPath(p, 'production')).toBe(true);
    expect(h.isBlockedPath('/docs', 'development')).toBe(false);
    expect(h.isBlockedPath('/api/v1/documents', 'production')).toBe(false);
  });

  // In plain words: a failure answer is the standard body, with no stack, query, path or library name.
  it('TC-PLT00-005-S04 turns any error into the standard failure body without internal detail', () => {
    const body = h.failureBody(Object.assign(new Error('relation "users" does not exist at /srv/app/node_modules/pg/lib/client.js:12'), { stack: 'Error: ... at /srv/app' }));
    expect(body).toEqual({ error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Try again later.', fields: [] } });
    expect(JSON.stringify(body)).not.toMatch(/relation|node_modules|\/srv|pg\//);
    expect(h.failureBody({ code: 'VALIDATION_FAILED', fields: [{ field: 'name', problem: 'is required' }] }).error).toMatchObject({ code: 'VALIDATION_FAILED', fields: [{ field: 'name', problem: 'is required' }] });
  });

  // In plain words: the repository holds no production value; each environment reads its own settings.
  it('TC-PLT00-005-S05 the example settings file has no value for a secret and the real file is ignored by git', () => {
    const example = readFileSync(join(REPO, '.env.example'), 'utf8').split(/\r?\n/);
    const filled = example.filter((l) => /^[A-Z0-9_]*(PASSWORD|SECRET|TOKEN|KEY)[A-Z0-9_]*=.+/.test(l) && !/=\s*$/.test(l) && !/=(changeme|example|<.*>)\s*$/i.test(l));
    expect(filled).toEqual([]);
    expect(readFileSync(join(REPO, '.gitignore'), 'utf8')).toMatch(/^\.env$/m);
  });

  // In plain words: no service runs as the administrator user, and no cloud permission uses a wildcard.
  it('TC-PLT00-005-S06 every container image sets a non-administrator user and no policy file grants a wildcard', () => {
    const dockerDir = join(REPO, 'docker');
    for (const svc of readdirSync(dockerDir)) {
      const df = join(dockerDir, svc, 'Dockerfile');
      if (!existsSync(df)) continue;
      const users = readFileSync(df, 'utf8').split(/\r?\n/).filter((l) => /^USER\s+/i.test(l));
      expect(users.length).toBeGreaterThan(0);
      expect(users[users.length - 1]).not.toMatch(/^USER\s+(root|0)\b/i);
    }
    const policies = readdirSync(join(REPO, 'deploy'), { recursive: true }).map(String).filter((f) => /policy.*\.json$/i.test(f));
    for (const f of policies) expect(readFileSync(join(REPO, 'deploy', f), 'utf8')).not.toMatch(/"(Action|Resource)"\s*:\s*"\*"/);
  });
});
