/**
 * @file    licence-management-on-premise.service.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the licence service. In plain words: only the platform administrator reads and changes licences, a bad or expired key is refused and audited without the key, a replace keeps the record, a key sits under one record, the mode follows the date and warnings are sent.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-008
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-09, API-USG-10
 * @subtask  ST-USG01-008-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryLicences } from '../testing/in-memory-licences';
import { makeKeyPair, signKey } from '../testing/licence-keys';
import { LicenceManagementOnPremiseService } from './licence-management-on-premise.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const L1 = '00000000-0000-4000-8000-0000000000b1';
const L2 = '00000000-0000-4000-8000-0000000000b2';
const { publicPem, privateKey } = makeKeyPair();
let now = new Date('2026-12-14T00:00:00Z');
const keyed = new Map<string, unknown>();
const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (keyed.has(id)) return keyed.get(id) as T; const r = await run(); keyed.set(id, r); return r; } };
function build(pub: string | null = publicPem) {
  keyed.clear();
  now = new Date('2026-12-14T00:00:00Z');
  const repo = new InMemoryLicences();
  repo.now = () => now;
  const rows: Record<string, unknown>[] = [];
  const warned: unknown[] = [];
  const audit = { write: async (e: unknown) => { rows.push(e as Record<string, unknown>); } };
  const service = new LicenceManagementOnPremiseService(repo, pub ?? undefined, new RequestValidator(), audit, idem, { warn: async (l) => { warned.push(l); } }, () => now);
  return { repo, rows, warned, service };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const key = (over = {}) => signKey(privateKey, over);

describe('activateLicence (API-USG-10)', () => {
  it('activates a signed key: what it allows is kept, the key is not, and the entry names no key', async () => {
    const s = build();
    const k = key({ features: ['search'], limits: { storage_gb: 20 } });
    const v = await s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: k });
    expect(v).toMatchObject({ id: L1, customer: 'Test customer', features: ['search'], limits: { storage_gb: 20 }, state: 'valid', version: 1 });
    expect(JSON.stringify([...s.repo.rows.values()])).not.toContain(k);
    expect(JSON.stringify(s.rows)).not.toContain(k);
    expect(s.rows[0]).toMatchObject({ action: 'licence.activated', result: 'success', detail: { licence_id: L1, replaced: false, version: 1 } });
  });
  it('replaces the licence of an identifier and raises its version', async () => {
    const s = build();
    await s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: key({ customer: 'First' }) });
    const v = await s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: key({ customer: 'Second', expires_at: '2028-12-31T00:00:00Z' }) });
    expect(v).toMatchObject({ customer: 'Second', version: 2 });
    expect(s.repo.rows.size).toBe(1);
    expect(s.rows[1]).toMatchObject({ detail: { replaced: true, version: 2 } });
  });
  it('refuses a key that is wrong, expired, not checkable here, or already kept under another record', async () => {
    const s = build();
    expect(await code(s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: `PDFI1.${'a'.repeat(30)}.${'b'.repeat(30)}` }))).toBe('LICENCE_INVALID');
    expect(await code(s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: key({ expires_at: '2026-12-13T00:00:00Z' }) }))).toBe('LICENCE_EXPIRED');
    expect(await code(build(null).service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: key() }))).toBe('LICENCE_UNAVAILABLE');
    const k = key();
    await s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: k });
    expect(await code(s.service.activateLicence(ADMIN, { licence_id: L2 }, { licence_key: k }))).toBe('LICENCE_IN_USE');
    expect(s.repo.rows.size).toBe(1);
  });
  it('refuses a tenant administrator, a bad identifier and a bad body, and audits each without the key', async () => {
    const s = build();
    const k = key();
    expect(await code(s.service.activateLicence(T1, { licence_id: L1 }, { licence_key: k }))).toBe('FORBIDDEN');
    expect(await code(s.service.activateLicence(ADMIN, { licence_id: 'nope' }, { licence_key: k }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: "x'; --", extra: 1 }))).toBe('VALIDATION_FAILED');
    expect(s.rows.every((r) => r.result === 'refused')).toBe(true);
    expect(JSON.stringify(s.rows)).not.toContain(k);
    expect(JSON.stringify(s.rows)).not.toContain('DROP');
  });
  it('has no second effect for a repeated request key', async () => {
    const s = build();
    const k = key();
    await s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: k }, 'r1');
    const again = await s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: k }, 'r1');
    expect(again.version).toBe(1);
    expect(s.rows.filter((r) => r.action === 'licence.activated')).toHaveLength(1);
  });
});

describe('listLicences (API-USG-09)', () => {
  it('lists licences with their state and days left, the soonest to expire marked, paged', async () => {
    const s = build();
    await s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: key({ customer: 'Far', expires_at: '2028-12-31T00:00:00Z' }) });
    await s.service.activateLicence(ADMIN, { licence_id: L2 }, { licence_key: key({ customer: 'Near', expires_at: '2027-01-03T00:00:00Z' }) });
    const first = await s.service.listLicences(ADMIN, { limit: 1 });
    expect(first.items.map((l) => [l.customer, l.state])).toEqual([['Far', 'valid']]);
    const second = await s.service.listLicences(ADMIN, { limit: 1, cursor: first.nextCursor });
    expect(second.items[0]).toMatchObject({ customer: 'Near', state: 'expiring', daysLeft: 20, message: 'Expires in 20 days.' });
  });
  it('says what an expired licence means', async () => {
    const s = build();
    await s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: key({ expires_at: '2027-01-01T00:00:00Z' }) });
    now = new Date('2027-02-01T00:00:00Z');
    const l = (await s.service.listLicences(ADMIN, {})).items[0];
    expect(l.state).toBe('expired');
    expect(l.message).toContain('Existing documents can still be read');
  });
  it('refuses a tenant administrator and unknown query fields', async () => {
    const s = build();
    expect(await code(s.service.listLicences(T1, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.listLicences(ADMIN, { q: 'x' }))).toBe('VALIDATION_FAILED');
  });
});

describe('currentMode and checkExpiry', () => {
  it('is none without a licence, then normal, warning and read only as the date comes', async () => {
    const s = build();
    expect((await s.service.currentMode()).mode).toBe('none');
    await s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: key({ expires_at: '2027-03-01T00:00:00Z' }) });
    expect((await s.service.currentMode()).mode).toBe('normal');
    now = new Date('2027-02-10T00:00:00Z');
    expect((await s.service.currentMode()).mode).toBe('warning');
    now = new Date('2027-03-02T00:00:00Z');
    expect((await s.service.currentMode()).mode).toBe('read_only');
  });
  it('warns about a licence that is near its date or past it, once per run, with no key in the entry', async () => {
    const s = build();
    await s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: key({ expires_at: '2027-01-05T00:00:00Z' }) });
    s.rows.length = 0;
    const due = await s.service.checkExpiry();
    expect(due).toEqual([{ id: L1, state: 'expiring', daysLeft: 22 }]);
    expect(s.warned).toHaveLength(1);
    expect(s.rows).toEqual([{ actorId: 'system', action: 'licence.expiry_warned', tenantId: 'platform', result: 'success', detail: { licences: [{ licence_id: L1, state: 'expiring' }] } }]);
  });
  it('warns nobody when all licences are far from their date, and a failing channel does not stop the check', async () => {
    const s = build();
    await s.service.activateLicence(ADMIN, { licence_id: L1 }, { licence_key: key() });
    expect(await s.service.checkExpiry()).toEqual([]);
    expect(s.warned).toEqual([]);
    now = new Date('2027-12-30T00:00:00Z');
    const svc = new LicenceManagementOnPremiseService(s.repo, publicPem, new RequestValidator(), { write: async () => undefined }, idem, { warn: async () => { throw new Error('mail down'); } }, () => now);
    expect(await svc.checkExpiry()).toHaveLength(1);
  });
});
