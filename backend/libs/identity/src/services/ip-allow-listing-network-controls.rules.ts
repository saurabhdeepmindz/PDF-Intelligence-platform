/**
 * @file    ip-allow-listing-network-controls.rules.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The network address rules of a tenant. In plain words: a tenant may list the networks (single addresses or ranges) that may reach the platform; a list is checked for form, an address is matched against it, and a list that would shut out the administrator who saves it is detected.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/ip-allow-listing-network-controls.rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-014
 * @ac       AC-IDN-21, AC-IDN-22, AC-IDN-23
 * @contract none
 * @subtask  ST-IDN01-014-BE-01
 */

import { isIP } from 'node:net';

export const MAX_NETWORKS = 50;
interface Network { version: 4 | 6; base: bigint; bits: number; max: number }

/** Strip the IPv4-in-IPv6 wrapper a socket may add (`::ffff:1.2.3.4`). */
export function normaliseAddress(address: string): string {
  return address.startsWith('::ffff:') && isIP(address.slice(7)) === 4 ? address.slice(7) : address;
}

function toBigInt(address: string, version: 4 | 6): bigint | undefined {
  if (version === 4) {
    const p = address.split('.').map(Number);
    return p.length === 4 && p.every((n) => Number.isInteger(n) && n >= 0 && n <= 255) ? p.reduce((a, n) => (a << 8n) + BigInt(n), 0n) : undefined;
  }
  const [head, tail = ''] = address.split('::');
  if (address.split('::').length > 2) return undefined;
  const h = head ? head.split(':') : [];
  const t = tail ? tail.split(':') : [];
  const fill = address.includes('::') ? 8 - h.length - t.length : 0;
  const groups = [...h, ...Array<string>(Math.max(fill, 0)).fill('0'), ...t];
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-fA-F]{1,4}$/.test(g))) return undefined;
  return groups.reduce((a, g) => (a << 16n) + BigInt(parseInt(g, 16)), 0n);
}

/** Read `1.2.3.4`, `10.0.0.0/8`, `2001:db8::/32`. A range must start at its own base (host bits zero). */
export function parseNetwork(text: unknown): Network | undefined {
  if (typeof text !== 'string' || text.length > 60) return undefined;
  const [addr, len, extra] = text.split('/');
  if (extra !== undefined) return undefined;
  const version = isIP(addr) as 0 | 4 | 6;
  if (version === 0) return undefined;
  const max = version === 4 ? 32 : 128;
  if (len !== undefined && !/^\d{1,3}$/.test(len)) return undefined;
  const bits = len === undefined ? max : Number(len);
  const base = toBigInt(addr, version);
  if (base === undefined || bits > max) return undefined;
  const hostMask = (1n << BigInt(max - bits)) - 1n;
  return (base & hostMask) === 0n ? { version, base, bits, max } : undefined;
}

/** A problem text for one entry of the list, or nothing. */
export const networkProblem = (v: unknown): string | undefined => (parseNetwork(v) ? undefined : 'holds a network that is not a valid address or range (a range must start at its first address)');

/** True when the address lies inside any listed network. An empty list allows every address (the rule is switched off). */
export function addressAllowed(networks: readonly string[], address: string | undefined): boolean {
  if (networks.length === 0) return true;
  if (!address) return false;
  const a = normaliseAddress(address);
  const version = isIP(a) as 0 | 4 | 6;
  const value = version === 0 ? undefined : toBigInt(a, version);
  if (value === undefined) return false;
  return networks.some((n) => {
    const net = parseNetwork(n);
    return !!net && net.version === version && (value >> BigInt(net.max - net.bits)) === (net.base >> BigInt(net.max - net.bits));
  });
}

/** True when saving this list would shut out the person saving it (AC-IDN-22): the list is not empty and their own address is not in it. */
export const wouldBlockAddress = (networks: readonly string[], address: string | undefined): boolean => !addressAllowed(networks, address);
