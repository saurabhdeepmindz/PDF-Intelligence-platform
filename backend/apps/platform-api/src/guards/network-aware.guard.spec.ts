/**
 * @file    network-aware.guard.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the network-aware guard. In plain words: these tests prove a tenant person from a listed address passes, from another address is refused, a platform administrator and a public route are not checked, and the inner refusal comes first.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-014-S03
 * @story    US-IDN01-014
 * @ac       AC-IDN-21, AC-IDN-22
 * @contract none
 * @subtask  ST-IDN01-014-BE-02
 */

import { NetworkAccessService } from '@pdf/identity';
import { InMemorySecuritySettings } from '../../../../libs/identity/src/testing/in-memory-security-settings';
import { runWithAddress } from '../http/request-context';
import { NetworkAwareGuard } from './network-aware.guard';
import type { AccessGranted } from './access.guard';

const T1 = '00000000-0000-4000-8000-000000000001';

async function build(granted: AccessGranted | Error) {
  const repo = new InMemorySecuritySettings();
  await repo.inTransaction((tx) => repo.save(tx, T1, { ssoMethod: 'none', accessTokenMinutes: 15, sessionMaxHours: 8, allowedNetworks: ['10.0.0.0/8'] }, 'x'));
  const inner = { canActivate: async () => { if (granted instanceof Error) throw granted; return granted; } };
  return new NetworkAwareGuard(inner, new NetworkAccessService(repo, { write: async () => undefined }));
}
const req = { method: 'GET', path: '/x', permission: 'p' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const TA: AccessGranted = { userId: 'u', tenantId: T1, sessionId: 's', role: 'A4' };

describe('NetworkAwareGuard', () => {
  it('passes a tenant person from a listed address and refuses another', async () => {
    const g = await build(TA);
    expect(await runWithAddress('10.9.9.9', () => code(g.canActivate(req)))).toBe('OK');
    expect(await runWithAddress('203.0.113.1', () => code(g.canActivate(req)))).toBe('NETWORK_NOT_ALLOWED');
    expect(await code(g.canActivate(req))).toBe('NETWORK_NOT_ALLOWED');
  });
  it('does not check a platform administrator or a public route; the inner refusal comes first', async () => {
    expect(await runWithAddress('203.0.113.1', async () => code((await build({ userId: 'a', tenantId: 'platform', sessionId: 's', role: 'A3' })).canActivate(req)))).toBe('OK');
    expect(await runWithAddress('203.0.113.1', async () => code((await build({ public: true })).canActivate(req)))).toBe('OK');
    expect(await runWithAddress('10.0.0.1', async () => code((await build(new Error('PERMISSION_DENIED'))).canActivate(req)))).toBe('PERMISSION_DENIED');
  });
});
