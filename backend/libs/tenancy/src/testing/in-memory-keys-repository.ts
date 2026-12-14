/**
 * @file    in-memory-keys-repository.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Test-only stand-ins of the key-reference store and the key service. In plain words: keep key references and key material in memory so the rules can be tested without a database or a key service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story   US-TEN01-009
 * @subtask ST-TEN01-009-BE-03
 */

import type { KeyServicePort } from '../services/tenant-onboarding.types';
import type { TenantKeyRecord, TenantKeyToSave, TenantKeysRepository } from '../repositories/bring-your-own-keys-models';
import type { KeyPurpose } from '../key-rules';
import type { TenantTx } from '../repositories/tenant-onboarding';
import type { InMemoryTenantRepository } from './in-memory-tenant-repository';

const id = (t: string, p: string, v?: string): string => `${t}|${p}|${v ?? ''}`;

export class InMemoryKeysRepository implements TenantKeysRepository {
  rows = new Map<string, TenantKeyRecord>();
  constructor(tenants?: InMemoryTenantRepository) {
    tenants?.participants.push(() => { const before = new Map(this.rows); return () => { this.rows = before; }; });
  }
  async find(tenantId: string, purpose: KeyPurpose, provider: string | undefined): Promise<TenantKeyRecord | undefined> { return this.rows.get(id(tenantId, purpose, provider)); }
  async save(_tx: TenantTx, i: TenantKeyToSave): Promise<TenantKeyRecord> {
    const row: TenantKeyRecord = { tenantId: i.tenantId, purpose: i.purpose, provider: i.provider, keyRef: i.keyRef, origin: 'customer', rotatedAt: i.rotated ? new Date() : undefined, updatedAt: new Date(), updatedBy: i.actorId };
    this.rows.set(id(i.tenantId, i.purpose, i.provider), row);
    return row;
  }
  async remove(_tx: TenantTx, tenantId: string, purpose: KeyPurpose, provider: string | undefined): Promise<void> { this.rows.delete(id(tenantId, purpose, provider)); }
}

/** Stand-in of the key service: holds the material in this process only. */
export class InMemoryKeyService implements KeyServicePort {
  material = new Map<string, string>();
  private n = 0;
  async store(tenantId: string, _purpose: KeyPurpose, material: string): Promise<{ keyRef: string }> {
    this.n += 1;
    const keyRef = `kms-${tenantId.slice(-4)}-${String(this.n).padStart(6, '0')}`;
    this.material.set(keyRef, material);
    return { keyRef };
  }
  async withdraw(keyRef: string): Promise<void> { this.material.delete(keyRef); }
}
