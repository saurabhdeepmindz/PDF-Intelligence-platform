/**
 * @file    secure-link-rules.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the secure link rules. In plain words: these tests prove a signed link reads back, and that any change, a foreign key, a wrong form or a retired key makes it unreadable.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-013-S01
 * @story    US-IDN01-013
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
 * @contract API-DOC-34, API-DOC-35
 * @subtask  ST-IDN01-013-BE-02
 */

import { randomBytes } from 'node:crypto';
import { KeyRing, SecretKey } from './services/encryption.rules';
import { readLink, signLink } from './secure-link-rules';
import type { LinkPayload } from './secure-link-rules';

const ID = '00000000-0000-4000-8000-000000000001';
const ring = (id = 'k1') => new KeyRing([new SecretKey(id, randomBytes(32))], id);
const payload: LinkPayload = { l: ID, t: ID, d: ID, p: 'download', e: 1_900_000_000 };

describe('secure link rules', () => {
  it('a signed link reads back as it was made', () => {
    const r = ring();
    expect(readLink(r, signLink(r, payload))).toEqual(payload);
  });
  it('any change to any part makes it unreadable', () => {
    const r = ring();
    const t = signLink(r, payload);
    const parts = t.split('.');
    const flip = (i: number, v?: string) => parts.map((p, n) => (n === i ? v ?? (p[0] === 'A' ? 'B' : 'A') + p.slice(1) : p)).join('.');
    const other = Buffer.from(JSON.stringify({ ...payload, d: '00000000-0000-4000-8000-000000000002' })).toString('base64url');
    for (const bad of [flip(2), flip(3), flip(2, other), flip(1, 'zz'), flip(0, 'v2'), `${t}.x`, t.slice(0, -3), 'abc', '', 'v1.k1..', 'v1.k1.x.y']) expect(readLink(r, bad)).toBe('ALTERED');
  });
  it('a link signed with another key or by a retired key is unreadable; an older key still in the ring reads', () => {
    const a = new SecretKey('k1', randomBytes(32));
    const old = signLink(new KeyRing([a], 'k1'), payload);
    expect(readLink(ring('k1'), old)).toBe('ALTERED');
    expect(readLink(new KeyRing([a, new SecretKey('k2', randomBytes(32))], 'k2'), old)).toEqual(payload);
    expect(readLink(new KeyRing([new SecretKey('k2', randomBytes(32))], 'k2'), old)).toBe('ALTERED');
  });
  it('a correctly signed payload with wrong content is unreadable', () => {
    const r = ring();
    expect(readLink(r, signLink(r, { ...payload, p: 'delete' as never }))).toBe('ALTERED');
    expect(readLink(r, signLink(r, { ...payload, t: 'not-an-id' }))).toBe('ALTERED');
    expect(readLink(r, signLink(r, { ...payload, e: 1.5 }))).toBe('ALTERED');
  });
});
