/**
 * @file    network-access.service.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Decides whether a request may reach a tenant from its network address. In plain words: when a tenant has listed allowed networks, a request from any other address is refused even if the sign-in proof is valid, and every refusal is recorded with the address and the time.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/network-access.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-014
 * @ac       AC-IDN-21, AC-IDN-22, AC-IDN-23
 * @contract none
 * @subtask  ST-IDN01-014-BE-02
 */

import type { SecuritySettingsRepository } from '../repositories/security-settings';
import { addressAllowed, normaliseAddress } from './ip-allow-listing-network-controls.rules';
import type { RbacAuditPort } from './rbac-context';

const NOBODY = '00000000-0000-4000-8000-000000000000';

/**
 * NetworkAccessService
 * In plain words: the gate every signed-in tenant request passes after the sign-in proof.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-014; workflows W24, W25; frd FR-166; contracts none
 * @story    US-IDN01-014
 * @contract none
 * @ac       AC-IDN-21, AC-IDN-22, AC-IDN-23
 * @owasp   A01 AC-SEC-IDN-01
 * @owasp   A09 AC-SEC-IDN-04
 */
export class NetworkAccessService {
  constructor(private readonly settings: SecuritySettingsRepository, private readonly audit: RbacAuditPort) {}

  /** Let the request through, or record the refusal (address and caller) and throw `NETWORK_NOT_ALLOWED`. A failure to read the list also refuses (fail closed). */
  async check(tenantId: string, userId: string, address: string | undefined): Promise<void> {
    let allowed = false;
    try { allowed = addressAllowed((await this.settings.read(tenantId)).allowedNetworks, address); } catch { allowed = false; }
    if (allowed) return;
    await this.audit.write({ actorId: userId || NOBODY, action: 'network.refused', tenantId, result: 'refused', detail: { code: 'NETWORK_NOT_ALLOWED', address: address ? normaliseAddress(address).slice(0, 45) : 'unknown' } });
    throw new Error('NETWORK_NOT_ALLOWED');
  }
}
