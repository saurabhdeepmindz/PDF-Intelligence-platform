/**
 * @file    reference-rules.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The rules of ingest by reference. In plain words: which addresses may be fetched (secure web address, a host the tenant allowed, no user name or password in it, no numeric address), which network addresses a fetch may reach, and what is recorded as the source.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-004
 * @ac       AC-ING-16, AC-ING-17, AC-ING-18, AC-ING-19, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-05
 * @subtask  ST-ING01-004-BE-01
 */


import { isIP } from 'node:net';
import type { FieldProblem, FieldRule } from '@pdf/security';

export const MAX_ADDRESS = 2000;
export const MAX_TOKEN = 2000;
/** {blue}Suggested: a fetch gives up after 20 seconds.{/blue} */
export const FETCH_TIMEOUT_MS = 20_000;
export const MAX_ALLOWED_HOSTS = 20;

export const REFERENCE_EXTRA: Readonly<Record<string, FieldRule>> = {
  url: { type: 'string', min: 8, max: MAX_ADDRESS },
  access_token: { type: 'string', min: 1, max: MAX_TOKEN, optional: true },
  password: { type: 'string', min: 1, max: 128, optional: true },
};

const HOST = /^(\*\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

/** The hosts a tenant allowed: a name, or *.name for every sub-domain. Entries that are not host names are dropped. */
export function parseAllowedHosts(setting: string): string[] {
  return setting.split(',').map((h) => h.trim().toLowerCase()).filter((h) => HOST.test(h) && !/^[\d.]+$/.test(h)).slice(0, MAX_ALLOWED_HOSTS);
}

export const hostAllowed = (host: string, allowed: readonly string[]): boolean =>
  allowed.some((a) => (a.startsWith('*.') ? host.endsWith(a.slice(1)) && host.length > a.length - 1 : host === a));

export interface CheckedAddress { url: URL; location: string }

/**
 * Checks the address the caller gave. Every problem is returned together.
 * The recorded location keeps the scheme, host and path only: a query may carry a signed token and is never kept.
 */
export function checkAddress(raw: string, allowedHosts: readonly string[]): CheckedAddress {
  const problems: FieldProblem[] = [];
  const bad = (problem: string): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [...problems, { field: 'url', problem }] }); };
  let url: URL;
  try { url = new URL(raw); } catch { return bad('is not a valid address'); }
  if (url.protocol !== 'https:') return bad('must start with https://');
  if (url.username || url.password) return bad('must not hold a user name or password; send a credential in access_token');
  if (isIP(url.hostname) || url.hostname.startsWith('[')) return bad('must use a host name, not a numeric address');
  if (url.port && url.port !== '443') return bad('must use the standard secure port');
  if (!hostAllowed(url.hostname.toLowerCase(), allowedHosts)) return bad('is not a location this tenant may use');
  return { url, location: `https://${url.hostname.toLowerCase()}${url.pathname}` };
}

/** The file name taken from the end of the address path; never used as a path. */
export const nameFromAddress = (url: URL): string => decodeURIComponentSafe(url.pathname.split('/').filter(Boolean).pop() ?? '') || 'document.pdf';
function decodeURIComponentSafe(s: string): string { try { return decodeURIComponent(s); } catch { return s; } }

/**
 * True only for an address on the public internet. Loopback, private, shared, link-local, multicast and reserved ranges
 * (and IPv6 equivalents, including IPv4 inside IPv6) are refused, so a fetch cannot reach the inside of the network.
 */
export function isPublicAddress(ip: string): boolean {
  const kind = isIP(ip);
  if (kind === 4) return publicV4(ip.split('.').map(Number));
  if (kind !== 6) return false;
  const lower = ip.toLowerCase();
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(lower);
  if (mapped) return publicV4(mapped[1].split('.').map(Number));
  const hex = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(lower);
  if (hex) { const a = parseInt(hex[1], 16); const b = parseInt(hex[2], 16); return publicV4([a >> 8, a & 255, b >> 8, b & 255]); }
  const first = parseInt(lower.split(':')[0] || '0', 16);
  if (lower === '::' || lower === '::1') return false;
  if ((first & 0xfe00) === 0xfc00 || (first & 0xffc0) === 0xfe80 || (first & 0xff00) === 0xff00 || first === 0) return false;
  return !(first === 0x2001 && lower.startsWith('2001:db8'));
}

function publicV4([a, b, c]: number[]): boolean {
  if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && ((b === 0 && c === 0) || b === 168 || (b === 0 && c === 2))) return false;
  if (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) return false;
  return !(a === 203 && b === 0 && c === 113);
}
