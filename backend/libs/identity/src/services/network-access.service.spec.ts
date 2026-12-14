/**
 * @file    network-access.service.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the network gate. In plain words: these tests prove a tenant with no list lets everyone in, a listed tenant refuses other addresses and records the address, and a failing settings read refuses.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-014-S02
 * @story    US-IDN01-014
 * @ac       AC-IDN-21, AC-IDN-22, AC-IDN-23
 * @contract none
 * @subtask  ST-IDN01-014-BE-01
 */

import { InMemorySecuritySettings } from '../testing/in-memory-security-settings';
import { NetworkAccessService } from './network-access.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const base = { ssoMethod: 'none' as const, accessTokenMinutes: 15, sessionMaxHours: 8 };

async function build() {
  const repo = new InMemorySecuritySettings();
  await repo.inTransaction((tx) => repo.save(tx, T1, { ...base, allowedNetworks: ['10.0.0.0/8'] }, 'x'));
  const rows: Record<string, unknown>[] = [];
  return { rows, repo, service: new NetworkAccessService(repo, { write: async (e) => { rows.push(e as never); } }) };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('NetworkAccessService', () => {
  it('lets an allowed address in and a tenant with no list; nothing is recorded', async () => {
    const { service, rows } = await build();
    expect(await code(service.check(T1, 'u', '10.1.2.3'))).toBe('OK');
    expect(await code(service.check(T2, 'u', '203.0.113.5'))).toBe('OK');
    expect(rows).toEqual([]);
  });
  it('refuses another address even for a valid person and records the address and the person', async () => {
    const { service, rows } = await build();
    expect(await code(service.check(T1, 'u-1', '::ffff:203.0.113.5'))).toBe('NETWORK_NOT_ALLOWED');
    expect(rows[0]).toMatchObject({ action: 'network.refused', result: 'refused', tenantId: T1, actorId: 'u-1', detail: { address: '203.0.113.5' } });
    expect(await code(service.check(T1, '', undefined))).toBe('NETWORK_NOT_ALLOWED');
    expect(rows[1]).toMatchObject({ actorId: '00000000-0000-4000-8000-000000000000', detail: { address: 'unknown' } });
  });
  it('fails closed when the list cannot be read', async () => {
    const { service, repo } = await build();
    repo.read = async () => { throw new Error('DB_DOWN'); };
    expect(await code(service.check(T1, 'u', '10.1.2.3'))).toBe('NETWORK_NOT_ALLOWED');
  });
});
