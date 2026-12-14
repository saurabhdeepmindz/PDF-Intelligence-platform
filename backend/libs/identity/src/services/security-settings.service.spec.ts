/**
 * @file    security-settings.service.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the sign-in settings service. In plain words: these tests prove settings stay inside one tenant, only the fields sent change, an incomplete or unsafe change is refused with nothing saved, and every change and refusal is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-008-S01, J01
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-01 to AC-SEC-PADM-08-07
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @subtask  ST-IDN01-008-BE-02
 */

import { RequestValidator } from '@pdf/security';
import { InMemorySecuritySettings } from '../testing/in-memory-security-settings';
import { SecuritySettingsService } from './security-settings.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA1 = { userId: 'u1', tenantId: T1, sessionId: 's1', role: 'A4' };
const TA2 = { userId: 'u2', tenantId: T2, sessionId: 's2', role: 'A4' };
const PLATFORM = { userId: 'u0', tenantId: 'platform', sessionId: 's0', role: 'A3' };
const ON = { sso_method: 'oidc', issuer: 'https://idp.example.org', audience: 'pdf-platform', jwks_uri: 'https://idp.example.org/keys' };

function build(status = 'active', auditDown = false) {
  const repo = new InMemorySecuritySettings();
  const rows: Record<string, unknown>[] = [];
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  const audit = { write: async (e: Record<string, unknown>) => { if (auditDown) throw new Error('AUDIT_DOWN'); rows.push(e); } };
  return { repo, rows, service: new SecuritySettingsService(repo, { statusOf: async () => status }, new RequestValidator(), audit as never, idem) };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fields = (p: Promise<unknown>) => p.then(() => [] as string[], (e: { fields?: { field: string }[]; message: string }) => e.fields?.map((f) => f.field) ?? [e.message]);

describe('SecuritySettingsService', () => {
  it('reads the defaults, then a saved change (API-ACC-15, 16)', async () => {
    const { service, rows } = build();
    expect(await service.getSettings(TA1)).toMatchObject({ ssoMethod: 'none', accessTokenMinutes: 15, sessionMaxHours: 8 });
    const saved = await service.updateSettings(TA1, ON);
    expect(saved).toMatchObject({ ssoMethod: 'oidc', issuer: 'https://idp.example.org', jwksUri: 'https://idp.example.org/keys' });
    expect(await service.getSettings(TA1)).toEqual(saved);
    expect(rows.at(-1)).toMatchObject({ action: 'security_settings.changed', result: 'success', tenantId: T1 });
  });
  it('only the fields sent change; an unchanged call writes no second audit row; the same key gives the first answer', async () => {
    const { service, rows } = build();
    await service.updateSettings(TA1, ON);
    const n = rows.length;
    const next = await service.updateSettings(TA1, { session_max_hours: 4 }, 'k1');
    expect(next).toMatchObject({ ssoMethod: 'oidc', sessionMaxHours: 4 });
    expect(await service.updateSettings(TA1, { session_max_hours: 12 }, 'k1')).toEqual(next);
    expect(rows.length).toBe(n + 1);
    await service.updateSettings(TA1, { session_max_hours: 4 });
    expect(rows.length).toBe(n + 1);
  });
  it('keeps each tenant apart (AC-SEC-PADM-08-02)', async () => {
    const { service } = build();
    await service.updateSettings(TA1, ON);
    expect((await service.getSettings(TA2)).ssoMethod).toBe('none');
  });
  it('refuses an incomplete switch-on, unsafe addresses, bad fields and an empty body; nothing is saved', async () => {
    const { service, rows } = build();
    expect(await fields(service.updateSettings(TA1, { sso_method: 'oidc' }))).toEqual(['issuer', 'audience', 'jwks_uri']);
    expect(await fields(service.updateSettings(TA1, { ...ON, jwks_uri: 'https://127.0.0.1/keys' }))).toEqual(['jwks_uri']);
    expect(await fields(service.updateSettings(TA1, { ...ON, issuer: 'http://idp.example.org' }))).toEqual(['issuer']);
    expect(await fields(service.updateSettings(TA1, { access_token_minutes: 500 }))).toEqual(['access_token_minutes']);
    expect(await fields(service.updateSettings(TA1, { sso_method: 'saml' }))).toEqual(['sso_method']);
    expect(await fields(service.updateSettings(TA1, { admin: true }))).toEqual(['admin']);
    expect(await fields(service.updateSettings(TA1, {}))).toEqual(['(body)']);
    expect(await code(service.updateSettings(TA1, 'x'))).toBe('VALIDATION_FAILED');
    expect((await service.getSettings(TA1)).ssoMethod).toBe('none');
    expect(rows.every((r) => r.result === 'refused' || r.action !== 'security_settings.changed')).toBe(true);
  });
  it('a platform administrator has no own tenant; a stopped tenant takes no change; no audit means no change', async () => {
    expect(await code(build().service.getSettings(PLATFORM))).toBe('FORBIDDEN');
    expect(await code(build('deleting').service.updateSettings(TA1, ON))).toBe('TRANSITION_REFUSED');
    const down = build('active', true);
    expect(await code(down.service.updateSettings(TA1, ON))).toBe('AUDIT_DOWN');
    expect((await down.repo.read(T1)).ssoMethod).toBe('none');
  });
  it('allowed networks: saved, checked entry by entry, capped, and a list that blocks the saver needs a confirmation (AC-IDN-22)', async () => {
    const { service, rows } = build();
    const mine = '10.1.2.3';
    expect((await service.updateSettings(TA1, { allowed_networks: ['10.0.0.0/8'] }, undefined, mine)).allowedNetworks).toEqual(['10.0.0.0/8']);
    expect(await fields(service.updateSettings(TA1, { allowed_networks: ['192.0.2.0/24'] }, undefined, mine))).toEqual(['allowed_networks']);
    expect(await fields(service.updateSettings(TA1, { allowed_networks: ['192.0.2.0/24'] }))).toEqual(['allowed_networks']);
    expect((await service.getSettings(TA1)).allowedNetworks).toEqual(['10.0.0.0/8']);
    const sure = await service.updateSettings(TA1, { allowed_networks: ['192.0.2.0/24'], confirm_lockout: true }, undefined, mine);
    expect(sure.allowedNetworks).toEqual(['192.0.2.0/24']);
    expect(rows.at(-1)).toMatchObject({ detail: { fields: ['allowed_networks'], lockoutConfirmed: true } });
    expect((await service.updateSettings(TA1, { allowed_networks: [] }, undefined, mine)).allowedNetworks).toEqual([]);
    for (const bad of [['not a network'], ['10.0.0.1/8'], Array.from({ length: 51 }, (_, i) => `10.0.${i}.0/24`), 'text', ['10.0.0.0/8', '10.0.0.0/8']]) {
      expect(await fields(service.updateSettings(TA1, { allowed_networks: bad }, undefined, mine))).toEqual(['allowed_networks']);
    }
    expect(await fields(service.updateSettings(TA1, { confirm_lockout: true }))).toEqual(['(body)']);
    expect(await fields(service.updateSettings(TA1, { confirm_lockout: 'yes' }))).toEqual(['confirm_lockout']);
  });
});

