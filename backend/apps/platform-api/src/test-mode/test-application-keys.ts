/**
 * @file    test-application-keys.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Stand-in application keys for tests only. In plain words: in test mode a tenant gets a known test key without any key being made first; the secret comes from the environment of the test run and is never stored.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story   US-IDN01-007
 * @subtask ST-IDN01-007-BE-03
 */

import { hashSecret } from '@pdf/identity';
import type { ApplicationKeyRecord, ApplicationKeysRepository, ApplicationKeyToSave } from '@pdf/identity';

const TEST_KEY = /^test-client-([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})(\.expired|\.revoked|\.scoped)?$/i;

/**
 * TestModeApplicationKeys
 * Supports the story.
 * In plain words: `test-client-<tenant id>` is a working key for that tenant; the endings `.expired`, `.revoked` and `.scoped` give a key in that state.
 * Any other identifier is looked up in the real table. Only built when the environment is `test`.
 *
 * @story    US-IDN01-007
 * @contract none
 * @ac       AC-IDN-01
 */
export class TestModeApplicationKeys implements ApplicationKeysRepository {
  private readonly hash: string;
  constructor(environment: string, secret: string, private readonly real: ApplicationKeysRepository) {
    if (environment !== 'test') throw new Error('TEST_MODE_FORBIDDEN');
    if (secret.length < 16) throw new Error('TEST_MODE_TOKENS_INVALID');
    this.hash = hashSecret(secret);
  }

  async findByKeyId(keyId: string): Promise<ApplicationKeyRecord | undefined> {
    const m = TEST_KEY.exec(keyId);
    if (!m) return this.real.findByKeyId(keyId);
    const kind = m[2]?.toLowerCase();
    return {
      id: `test-key-${m[1]}${kind ?? ''}`, tenantId: m[1].toLowerCase(), keyId, name: 'Test key', secretHash: this.hash,
      allowedOperations: kind === '.scoped' ? ['docs.read', 'docs.write'] : [],
      expiresAt: kind === '.expired' ? new Date('2020-01-01T00:00:00Z') : undefined,
      revokedAt: kind === '.revoked' ? new Date('2020-01-01T00:00:00Z') : undefined,
    };
  }
  async touch(keyId: string, at: Date): Promise<void> { if (!TEST_KEY.test(keyId)) await this.real.touch(keyId, at); }
  save(input: ApplicationKeyToSave): Promise<ApplicationKeyRecord> { return this.real.save(input); }
}
