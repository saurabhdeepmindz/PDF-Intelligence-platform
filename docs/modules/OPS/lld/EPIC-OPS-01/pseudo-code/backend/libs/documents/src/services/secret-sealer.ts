/**
 * @file    secret-sealer.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Seals a secret for safekeeping. In plain words: a password sent for protecting a document must not be kept in the clear; it is locked with the platform key so that only the worker can open it, and it is removed when the work is done.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/services/secret-sealer.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-005
 * @ac       AC-OPS-17, AC-OPS-18, AC-OPS-19, AC-OPS-20, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-23
 * @subtask  ST-OPS01-005-BE-02
 */


import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

export interface SecretSealer { seal(plain: string): string; open(sealed: string): string }

/** AES-256-GCM with a key derived from the platform key (SECRET_CIPHER_KEY). The sealed text is `v1.<iv>.<tag>.<data>` in base64. */
export class AesSecretSealer implements SecretSealer {
  private readonly key: Buffer;

  constructor(platformKey: string) {
    if (platformKey.length < 16) throw new Error('SECRET_CIPHER_KEY_TOO_SHORT');
    this.key = createHash('sha256').update(platformKey).digest();
  }

  seal(plain: string): string {
    const iv = randomBytes(12);
    const c = createCipheriv('aes-256-gcm', this.key, iv);
    const data = Buffer.concat([c.update(plain, 'utf8'), c.final()]);
    return ['v1', iv.toString('base64'), c.getAuthTag().toString('base64'), data.toString('base64')].join('.');
  }

  open(sealed: string): string {
    const [v, iv, tag, data] = sealed.split('.');
    if (v !== 'v1' || !iv || !tag || !data) throw new Error('SEALED_SECRET_INVALID');
    const authTag = Buffer.from(tag, 'base64');
    if (authTag.length !== 16) throw new Error('SEALED_SECRET_INVALID');
    const d = createDecipheriv('aes-256-gcm', this.key, Buffer.from(iv, 'base64'), { authTagLength: 16 });
    d.setAuthTag(authTag);
    return Buffer.concat([d.update(Buffer.from(data, 'base64')), d.final()]).toString('utf8');
  }
}
