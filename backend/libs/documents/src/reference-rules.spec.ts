/**
 * @file    reference-rules.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the address rules. In plain words: only secure addresses on a host the tenant allowed, nothing numeric, and no way into the private network.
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


import { checkAddress, hostAllowed, isPublicAddress, nameFromAddress, parseAllowedHosts } from './reference-rules';

const ALLOWED = ['files.example.com', '*.cdn.example.org'];
const problem = (raw: string) => { try { checkAddress(raw, ALLOWED); return ''; } catch (e) { return (e as { fields: { problem: string }[] }).fields[0].problem; } };

describe('parseAllowedHosts', () => {
  it('keeps host names and wildcards, in lower case, and drops everything else', () => {
    expect(parseAllowedHosts('Files.Example.com, *.cdn.example.org,10.0.0.1,localhost,,bad host')).toEqual(['files.example.com', '*.cdn.example.org']);
    expect(parseAllowedHosts('')).toEqual([]);
  });
});
describe('hostAllowed', () => {
  it('matches the host itself and sub-domains of a wildcard, but not the bare wildcard domain or look-alikes', () => {
    expect(hostAllowed('files.example.com', ALLOWED)).toBe(true);
    expect(hostAllowed('a.cdn.example.org', ALLOWED)).toBe(true);
    expect(hostAllowed('cdn.example.org', ALLOWED)).toBe(false);
    expect(hostAllowed('evilcdn.example.org', ALLOWED)).toBe(false);
    expect(hostAllowed('files.example.com.evil.net', ALLOWED)).toBe(false);
  });
});
describe('checkAddress', () => {
  it('accepts a secure address on an allowed host and records host and path only', () => {
    const c = checkAddress('https://Files.Example.com/a/b/report.pdf?sig=SECRET#x', ALLOWED);
    expect(c.location).toBe('https://files.example.com/a/b/report.pdf');
    expect(nameFromAddress(c.url)).toBe('report.pdf');
  });
  it('refuses an address that is not secure, holds a credential, is numeric, uses another port or is not allowed', () => {
    expect(problem('http://files.example.com/a.pdf')).toMatch(/https/);
    expect(problem('https://user:pw@files.example.com/a.pdf')).toMatch(/user name/);
    expect(problem('https://127.0.0.1/a.pdf')).toMatch(/numeric/);
    expect(problem('https://[::1]/a.pdf')).toMatch(/numeric/);
    expect(problem('https://files.example.com:8443/a.pdf')).toMatch(/port/);
    expect(problem('https://other.example.net/a.pdf')).toMatch(/may use/);
    expect(problem('ftp://files.example.com/a.pdf')).toMatch(/https/);
    expect(problem('not an address')).toMatch(/valid/);
  });
  it('names the file after the last part of the path, with a fallback', () => {
    expect(nameFromAddress(new URL('https://files.example.com/'))).toBe('document.pdf');
    expect(nameFromAddress(new URL('https://files.example.com/x/My%20File.pdf'))).toBe('My File.pdf');
  });
});
describe('isPublicAddress', () => {
  it('refuses the private, loopback, link-local, shared, multicast and reserved ranges', () => {
    for (const ip of ['0.0.0.0', '10.1.2.3', '127.0.0.1', '169.254.169.254', '172.16.0.1', '172.31.255.255', '192.168.1.1', '100.64.0.1', '224.0.0.1', '255.255.255.255', '198.18.0.1', '::', '::1', 'fe80::1', 'fc00::1', 'fd12::1', 'ff02::1', '::ffff:127.0.0.1', '::ffff:7f00:1', '2001:db8::1', 'not-an-ip']) expect(isPublicAddress(ip)).toBe(false);
  });
  it('allows addresses on the public internet', () => {
    for (const ip of ['8.8.8.8', '1.1.1.1', '172.15.0.1', '172.32.0.1', '2606:4700:4700::1111', '::ffff:8.8.8.8']) expect(isPublicAddress(ip)).toBe(true);
  });
});
