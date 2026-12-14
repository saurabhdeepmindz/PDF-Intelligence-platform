/**
 * @file    encryption.rules.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the encryption rules. In plain words: these tests prove data is sealed and opened again, a label ties data to its tenant, an earlier key still opens old data while new data uses the active key, a changed or foreign text never opens, and a key never shows in text, JSON, console output or errors.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-012-S01, J01
 * @story    US-IDN01-012
 * @ac       AC-IDN-15, AC-IDN-16, AC-IDN-17
 * @contract none
 * @subtask  ST-IDN01-012-BE-01
 */

import { randomBytes } from 'node:crypto';
import { inspect } from 'node:util';
import { DataEncryptor, KeyRing, SecretKey, isSecureTransport, keyFromBase64 } from './encryption.rules';

const k = (id: string) => new SecretKey(id, randomBytes(32));
const T1 = 'tenant-1:documents';
const T2 = 'tenant-2:documents';

describe('DataEncryptor', () => {
  it('seals and opens text and bytes; the same data seals differently each time', () => {
    const enc = new DataEncryptor(new KeyRing([k('k1')], 'k1'));
    const a = enc.seal('hello report', T1);
    expect(a.startsWith('pdfenc1.k1.')).toBe(true);
    expect(a).not.toContain('hello');
    expect(enc.open(a, T1).toString()).toBe('hello report');
    expect(enc.seal('hello report', T1)).not.toBe(a);
    const bytes = randomBytes(5000);
    expect(enc.open(enc.seal(bytes, T1), T1).equals(bytes)).toBe(true);
    expect(enc.open(enc.seal('', T1), T1).length).toBe(0);
  });
  it('data sealed for one tenant cannot be opened with another label', () => {
    const enc = new DataEncryptor(new KeyRing([k('k1')], 'k1'));
    expect(() => enc.open(enc.seal('secret', T1), T2)).toThrow('DECRYPTION_FAILED');
  });
  it('a changed, cut, foreign or malformed text never opens and gives one plain failure', () => {
    const enc = new DataEncryptor(new KeyRing([k('k1')], 'k1'));
    const s = enc.seal('secret', T1);
    const parts = s.split('.');
    const flip = (i: number) => parts.map((p, n) => (n === i ? (p[0] === 'A' ? 'B' : 'A') + p.slice(1) : p)).join('.');
    for (const bad of [flip(2), flip(3), flip(4), s.slice(0, -4), `${s}.x`, 'abc', '', 'pdfenc1.k1.a.b.c', s.replace('k1', 'zz'), 'pdfenc1.k 1.a.b.c', 42 as unknown as string, null as unknown as string]) {
      expect(() => enc.open(bad, T1)).toThrow('DECRYPTION_FAILED');
    }
    const other = new DataEncryptor(new KeyRing([k('k1')], 'k1'));
    expect(() => other.open(s, T1)).toThrow('DECRYPTION_FAILED');
  });
  it('a key can be replaced without stopping: old data opens, new data uses the active key, rotate seals again', () => {
    const k1 = k('k1');
    const old = new DataEncryptor(new KeyRing([k1], 'k1')).seal('kept', T1);
    const enc = new DataEncryptor(new KeyRing([k1, k('k2')], 'k2'));
    expect(enc.needsRotation(old)).toBe(true);
    expect(enc.open(old, T1).toString()).toBe('kept');
    expect(enc.seal('new', T1).startsWith('pdfenc1.k2.')).toBe(true);
    const moved = enc.rotate(old, T1);
    expect(moved.startsWith('pdfenc1.k2.')).toBe(true);
    expect(enc.needsRotation(moved)).toBe(false);
    expect(enc.rotate(moved, T1)).toBe(moved);
    expect(enc.open(moved, T1).toString()).toBe('kept');
    expect(enc.needsRotation('garbage')).toBe(false);
    const retired = new DataEncryptor(new KeyRing([k('k2')], 'k2'));
    expect(() => retired.open(old, T1)).toThrow('DECRYPTION_FAILED');
  });
  it('refuses bad keys and bad rings', () => {
    expect(() => new SecretKey('k1', randomBytes(16))).toThrow('KEY_INVALID');
    expect(() => new SecretKey('bad id', randomBytes(32))).toThrow('KEY_INVALID');
    expect(() => new KeyRing([k('a'), k('a')], 'a')).toThrow('KEY_INVALID');
    expect(() => new KeyRing([k('a')], 'b')).toThrow('KEY_INVALID');
    expect(() => keyFromBase64('k1', 'AAAA')).toThrow('KEY_INVALID');
    expect(keyFromBase64('k1', randomBytes(32).toString('base64')).id).toBe('k1');
  });
  it('a key never shows in text, JSON, console output or an error (AC-IDN-17)', () => {
    const raw = randomBytes(32);
    const key = new SecretKey('k1', raw);
    const ring = new KeyRing([key], 'k1');
    const shown = [String(key), JSON.stringify(key), inspect(key), `${key}`, String(ring), JSON.stringify({ ring }), inspect({ ring, key }, { depth: 5 })].join('|');
    for (const form of [raw.toString('hex'), raw.toString('base64'), raw.toString('base64url')]) expect(shown).not.toContain(form);
    const enc = new DataEncryptor(ring);
    let message = '';
    try { enc.open(enc.seal('x', T1), T2); } catch (e) { message = String((e as Error).stack); }
    for (const form of [raw.toString('hex'), raw.toString('base64')]) expect(message).not.toContain(form);
  });
});

describe('isSecureTransport', () => {
  it('only an encrypted call is allowed outside the test environment', () => {
    expect(isSecureTransport({ environment: 'production', encrypted: true })).toBe(true);
    expect(isSecureTransport({ environment: 'production', forwardedProto: 'https' })).toBe(true);
    expect(isSecureTransport({ environment: 'production', forwardedProto: 'http' })).toBe(false);
    expect(isSecureTransport({ environment: 'production' })).toBe(false);
    expect(isSecureTransport({ environment: 'demo', encrypted: false })).toBe(false);
    expect(isSecureTransport({ environment: 'test' })).toBe(true);
  });
});
