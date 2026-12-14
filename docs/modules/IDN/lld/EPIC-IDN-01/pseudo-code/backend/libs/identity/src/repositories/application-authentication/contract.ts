/**
 * @file    contract.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The contract of the application key records. In plain words: what the token call needs to read and update about an application key; the secret is held only as a salted hash.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/application-authentication/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-007
 * @ac       AC-IDN-01, AC-IDN-02, AC-SEC-LGN-01-01, AC-SEC-LGN-01-02
 * @contract API-ACC-17
 * @subtask  ST-IDN01-007-BE-03
 */

export interface ApplicationKeyRecord {
  id: string;
  tenantId: string;
  keyId: string;
  name: string;
  secretHash: string;
  allowedOperations: string[];
  expiresAt?: Date;
  revokedAt?: Date;
  lastUsedAt?: Date;
}
export interface ApplicationKeyToSave {
  tenantId: string;
  keyId: string;
  name: string;
  secretHash: string;
  allowedOperations?: string[];
  expiresAt?: Date;
  actorId: string;
}

export interface ApplicationKeysRepository {
  /** Read a key by its public identifier; undefined when there is none. */
  findByKeyId(keyId: string): Promise<ApplicationKeyRecord | undefined>;
  /** Note that the key was used to get a token. */
  touch(keyId: string, at: Date): Promise<void>;
  /** Make a key (used by the key stories and the tests). */
  save(input: ApplicationKeyToSave): Promise<ApplicationKeyRecord>;
}
