/**
 * @file    secret-masker.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security tests of the secret masker. In plain words: these tests prove secrets are stored only as
 * salted hashes, never shown in clear in a response or a log line, and only made from a secure random source.
 *
 * @tc       TC-PLT00-003-S03, TC-PLT00-003-S04, TC-PLT00-003-S05, TC-PLT00-003-S06, TC-PLT00-003-S07
 * @story    US-PLT00-003
 * @ac       AC-SEC-PLT-08, AC-SEC-PLT-09, AC-SEC-PLT-10, AC-SEC-PLT-11, AC-SEC-PLT-12
 * @contract none
 * @subtask  ST-PLT00-003-BE-03
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SecretMasker } from './secret-masker';

const ROOT = join(__dirname, '..', '..', '..');
function sources(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) sources(p, out);
    else if (p.endsWith('.ts')) out.push(p);
  }
  return out;
}

describe('SecretMasker', () => {
  const m = new SecretMasker();

  it.todo('TC-PLT00-003-S01 AC-SEC-PLT-06 plain HTTP refused, secure transport settings on: owner US-PLT00-005 (StartupConfigCheck), not built yet');
  it.todo('TC-PLT00-003-S02 AC-SEC-PLT-07 encryption at rest on, keys in a key service: owner US-PLT00-005 (StartupConfigCheck) and the infrastructure stream, not built yet');

  // In plain words: a saved password or token is a salted hash; the same secret gives a different hash each time.
  it('TC-PLT00-003-S03 stores a secret as a salted hash, never the original, and verifies it', () => {
    const h1 = m.hashSecret('correct horse battery staple');
    const h2 = m.hashSecret('correct horse battery staple');
    expect(h1).not.toContain('correct horse');
    expect(h1).not.toEqual(h2);
    expect(m.verifySecret('correct horse battery staple', h1)).toBe(true);
    expect(m.verifySecret('wrong', h1)).toBe(false);
    expect(m.verifySecret('x', 'not-a-hash')).toBe(false);
  });

  // In plain words: scanning the code and the fixtures finds no secret, key, token or password.
  it('TC-PLT00-003-S04 finds no secret, key, token or password in the back-end code or its tests', () => {
    const patterns = [/AKIA[0-9A-Z]{16}/, /ghp_[A-Za-z0-9]{30,}/, /sk-[A-Za-z0-9]{30,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /vcp_[A-Za-z0-9]{20,}/];
    const hits = sources(ROOT).filter((f) => patterns.some((p) => p.test(readFileSync(f, 'utf8'))));
    expect(hits).toEqual([]);
  });

  // In plain words: a sensitive field in a response or a log line is masked or left out.
  it('TC-PLT00-003-S05 masks a sensitive field and a secret inside a text line', () => {
    expect(m.mask('abcdefgh1234')).toBe('********1234');
    expect(m.mask('abc')).toBe('***');
    const out = m.maskFields({ user: 'u1', password: 'p@ss-word-1', nested: { apiKey: 'k-1234567890', note: 'ok' }, list: [{ token: 't-abcdef' }] });
    expect(JSON.stringify(out)).not.toMatch(/p@ss-word-1|k-1234567890|t-abcdef/);
    expect(out).toMatchObject({ user: 'u1', nested: { note: 'ok' } });
    expect(m.maskText('Authorization: Bearer abc.def.ghi password=hunter22 done')).toBe('Authorization: Bearer [masked] password=[masked] done');
  });

  // In plain words: a response with sign-in or personal data tells browsers and proxies not to store it.
  it('TC-PLT00-003-S06 gives the no-store headers for a sensitive response', () => {
    expect(m.noStoreHeaders()).toEqual({ 'Cache-Control': 'no-store, no-cache, must-revalidate, private', Pragma: 'no-cache', Expires: '0' });
  });

  // In plain words: a token comes from the secure random source and is long; the weak random call is not used in security code.
  it('TC-PLT00-003-S07 makes tokens from the secure random source and refuses the weak call in the code', () => {
    const a = m.randomToken();
    const b = m.randomToken();
    expect(a).not.toEqual(b);
    expect(a.length).toBeGreaterThanOrEqual(43);
    expect(() => m.randomToken(8)).toThrow();
    const weak = sources(ROOT).filter((f) => !f.endsWith('.spec.ts') && /Math\.random\s*\(/.test(readFileSync(f, 'utf8')));
    expect(weak).toEqual([]);
  });

  it.todo('TC-PLT00-003-S14 AC-SEC-PLT-57 each tenant has its own data key, wrapped by the key service: owner the infrastructure stream (key service), not built yet');
});
