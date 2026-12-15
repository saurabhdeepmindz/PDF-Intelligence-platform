/**
 * @file    licence-keys.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Test helper that makes licence keys. In plain words: makes a key pair for a test and signs keys with it, the same way the solution provider does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-008
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-09, API-USG-10
 * @subtask  ST-USG01-008-BE-04
 */


import { generateKeyPairSync, sign } from 'node:crypto';
import type { KeyObject } from 'node:crypto';

export interface TestLicenceBody { customer?: string; features?: string[]; limits?: Record<string, number>; issued_at?: string; expires_at?: string; v?: number }
export function makeKeyPair(): { publicPem: string; privateKey: KeyObject } {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  return { publicPem: publicKey.export({ type: 'spki', format: 'pem' }).toString(), privateKey };
}
/** A key as the solution provider makes it: PDFI1.<what it allows>.<signature of that part>. */
export function signKey(privateKey: KeyObject, body: TestLicenceBody): string {
  const payload = Buffer.from(JSON.stringify({ v: 1, customer: 'Test customer', features: ['pipelines'], limits: { documents_per_month: 100 }, issued_at: '2026-01-01T00:00:00Z', expires_at: '2027-12-31T00:00:00Z', ...body })).toString('base64url');
  return `PDFI1.${payload}.${sign(null, Buffer.from(payload, 'ascii'), privateKey).toString('base64url')}`;
}
