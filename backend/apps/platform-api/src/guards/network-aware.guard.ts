/**
 * @file    network-aware.guard.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The access guard with the network check added. In plain words: first the normal access check, then, for a tenant person, the request must come from a network the tenant allows.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-IDN01-014
 * @ac       AC-IDN-21, AC-IDN-22, AC-IDN-23
 * @contract none
 * @subtask  ST-IDN01-014-BE-02
 */

import type { NetworkAccessService } from '@pdf/identity';
import { currentAddress } from '../http/request-context';
import type { AccessGranted, AccessRequest, Session } from './access.guard';

interface Inner { canActivate(input: AccessRequest): Promise<AccessGranted> }

/** Wraps the access guard. A platform administrator belongs to no tenant and is not limited by a tenant's list. */
export class NetworkAwareGuard {
  constructor(private readonly inner: Inner, private readonly network: NetworkAccessService) {}

  async canActivate(input: AccessRequest): Promise<AccessGranted> {
    const granted = await this.inner.canActivate(input);
    if ('public' in granted) return granted;
    const s = granted as Session;
    if (s.role !== 'A3') await this.network.check(s.tenantId, s.userId, currentAddress());
    return granted;
  }
}
