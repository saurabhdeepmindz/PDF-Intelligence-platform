/**
 * @file    ip-allow-listing-network-controls.rules.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the network address rules. In plain words: these tests prove addresses and ranges are read correctly for both address families, that an address is matched only inside a listed range, that an empty list allows all, and that a list that shuts out the saver is detected.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-014-S01
 * @story    US-IDN01-014
 * @ac       AC-IDN-21, AC-IDN-22, AC-IDN-23
 * @contract none
 * @subtask  ST-IDN01-014-BE-01
 */

import { addressAllowed, networkProblem, normaliseAddress, parseNetwork, wouldBlockAddress } from './ip-allow-listing-network-controls.rules';

describe('network rules', () => {
  it.each(['1.2.3.4', '10.0.0.0/8', '192.168.1.0/24', '0.0.0.0/0', '2001:db8::/32', '::1', '2001:db8:0:0:0:0:0:1', 'fe80::/10', '::/0'])('accepts %s', (n) => { expect(networkProblem(n)).toBeUndefined(); });
  it.each(['', 'abc', '1.2.3', '1.2.3.4/33', '1.2.3.4/', '10.0.0.1/8', '10.0.0.0/8/8', '256.1.1.1', '2001:db8::1/32', '1.2.3.4/-1', '::1/129', 5, null, 'a'.repeat(70), '10.0.0.0/08x'])('refuses %s', (n) => { expect(networkProblem(n)).toBeDefined(); });
  it('matches inside a range and not outside', () => {
    expect(addressAllowed(['10.0.0.0/8'], '10.200.3.4')).toBe(true);
    expect(addressAllowed(['10.0.0.0/8'], '11.0.0.1')).toBe(false);
    expect(addressAllowed(['192.168.1.0/24', '8.8.8.8'], '8.8.8.8')).toBe(true);
    expect(addressAllowed(['192.168.1.0/24'], '192.168.2.1')).toBe(false);
    expect(addressAllowed(['0.0.0.0/0'], '203.0.113.9')).toBe(true);
    expect(addressAllowed(['2001:db8::/32'], '2001:db8:ffff::1')).toBe(true);
    expect(addressAllowed(['2001:db8::/32'], '2001:db9::1')).toBe(false);
    expect(addressAllowed(['::1'], '::1')).toBe(true);
  });
  it('an IPv4 range never matches an IPv6 address and the reverse; a v4-mapped address is read as IPv4', () => {
    expect(addressAllowed(['10.0.0.0/8'], '::1')).toBe(false);
    expect(addressAllowed(['::/0'], '10.0.0.1')).toBe(false);
    expect(addressAllowed(['10.0.0.0/8'], '::ffff:10.1.1.1')).toBe(true);
    expect(normaliseAddress('::ffff:1.2.3.4')).toBe('1.2.3.4');
    expect(normaliseAddress('::ffff:zzz')).toBe('::ffff:zzz');
  });
  it('an empty list allows every address; a missing or unreadable address is refused when a list exists', () => {
    expect(addressAllowed([], undefined)).toBe(true);
    expect(addressAllowed(['10.0.0.0/8'], undefined)).toBe(false);
    expect(addressAllowed(['10.0.0.0/8'], 'not-an-address')).toBe(false);
    expect(addressAllowed(['bad entry'], '10.0.0.1')).toBe(false);
  });
  it('detects a list that would block the person saving it', () => {
    expect(wouldBlockAddress(['10.0.0.0/8'], '192.0.2.1')).toBe(true);
    expect(wouldBlockAddress(['10.0.0.0/8'], '10.0.0.7')).toBe(false);
    expect(wouldBlockAddress([], '192.0.2.1')).toBe(false);
    expect(wouldBlockAddress(['10.0.0.0/8'], undefined)).toBe(true);
  });
  it('reads a range as base and length', () => {
    expect(parseNetwork('10.0.0.0/8')).toMatchObject({ version: 4, bits: 8, max: 32 });
    expect(parseNetwork('::1')).toMatchObject({ version: 6, bits: 128 });
    expect(parseNetwork('1.2.3.4/32')?.bits).toBe(32);
  });
});
