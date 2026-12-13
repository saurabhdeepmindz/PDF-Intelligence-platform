/**
 * @file    secret-masker.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Supports the story. In plain words: this helps the story work.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @lld-file      docs/modules/PLT/lld/EPIC-PLT-00/LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/secret-masker.ts
 * @lld-synced    v0.1
 * @status        elaborated
 *
 * @story   US-PLT00-003
 * @subtask ST-PLT00-003-BE-03
 */

import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const SENSITIVE_KEY = /pass(word)?|secret|token|api[-_]?key|authorization|cookie|otp|private[-_]?key|credential|aadhaar|ssn/i;
const MIN_TOKEN_BYTES = 16;
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 32 };

/**
 * SecretMasker
 * Supports the story.
 * In plain words: this helps the story work.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-003; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-003
 * @contract none
 * @ac       AC-SEC-PLT-06, AC-SEC-PLT-07, AC-SEC-PLT-08, AC-SEC-PLT-09, AC-SEC-PLT-10, AC-SEC-PLT-11, AC-SEC-PLT-12, AC-SEC-PLT-37, AC-SEC-PLT-38, AC-SEC-PLT-39, AC-SEC-PLT-40, AC-SEC-PLT-41
 * @owasp   A02 AC-SEC-PLT-06
 * @owasp   A02 AC-SEC-PLT-07
 * @owasp   A02 AC-SEC-PLT-08
 * @owasp   A02 AC-SEC-PLT-09
 * @owasp   A02 AC-SEC-PLT-10
 * @owasp   A02 AC-SEC-PLT-11
 * @owasp   A02 AC-SEC-PLT-12
 * @owasp   A02 AC-SEC-PLT-57
 */
export class SecretMasker {
  /**
   * Mask.
   * In plain words: show a secret only in masked form, keeping at most the last four characters.
   *
   * @story    US-PLT00-003
   * @subtask  ST-PLT00-003-BE-03
   * @contract none
   * @ac       AC-SEC-PLT-10
   * @dependencies none
   * @param   value - the text to hide
   * @returns the masked text; a value of eight characters or fewer is hidden completely
   */
  mask(value: string): string {
    if (value.length <= 8) return '*'.repeat(value.length);
    return '*'.repeat(value.length - 4) + value.slice(-4);
  }

  /** Mask every sensitive field of a record, however deep (AC-SEC-PLT-10). */
  maskFields(record: Record<string, unknown>): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(record)) {
      if (SENSITIVE_KEY.test(key)) out[key] = typeof value === 'string' ? this.mask(value) : '[masked]';
      else out[key] = this.maskValue(value);
    }
    return out;
  }

  /** Mask the secrets that appear inside a free text line (AC-SEC-PLT-10). */
  maskText(line: string): string {
    return line
      .replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, '$1[masked]')
      .replace(/((?:password|passwd|secret|token|api[-_]?key)\s*[=:]\s*)[^\s,;]+/gi, '$1[masked]');
  }

  /** Store a secret as a salted hash, never the original (AC-SEC-PLT-08). Format: scrypt$salt$hash. */
  hashSecret(secret: string): string {
    const salt = randomBytes(16);
    const hash = scryptSync(secret, salt, SCRYPT.keylen, SCRYPT);
    return `scrypt$${salt.toString('base64url')}$${hash.toString('base64url')}`;
  }

  /** Check a secret against its stored hash in constant time (AC-SEC-PLT-08). */
  verifySecret(secret: string, stored: string): boolean {
    const [scheme, salt, hash] = stored.split('$');
    if (scheme !== 'scrypt' || !salt || !hash) return false;
    const expected = Buffer.from(hash, 'base64url');
    const actual = scryptSync(secret, Buffer.from(salt, 'base64url'), expected.length, SCRYPT);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }

  /** A token from the secure random source, at least 16 bytes, base64url (AC-SEC-PLT-12). */
  randomToken(bytes = 32): string {
    if (bytes < MIN_TOKEN_BYTES) throw new Error('TOKEN_TOO_SHORT');
    return randomBytes(bytes).toString('base64url');
  }

  /** The headers that tell browsers and proxies not to store a sensitive response (AC-SEC-PLT-11). */
  noStoreHeaders(): Record<string, string> {
    return { 'Cache-Control': 'no-store, no-cache, must-revalidate, private', Pragma: 'no-cache', Expires: '0' };
  }

  private maskValue(value: unknown): unknown {
    if (Array.isArray(value)) return value.map((v) => this.maskValue(v));
    if (value && typeof value === 'object') return this.maskFields(value as Record<string, unknown>);
    if (typeof value === 'string') return this.maskText(value);
    return value;
  }
}
