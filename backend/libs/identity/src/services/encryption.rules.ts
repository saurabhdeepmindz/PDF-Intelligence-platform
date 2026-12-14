/**
 * @file    encryption.rules.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The encryption rules of the platform. In plain words: stored data is sealed with a current key and a label tying it to its tenant, any earlier key still opens old data, a key can be replaced without stopping the service, and a key never shows in a log, a screen or an export.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/encryption.rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-012
 * @ac       AC-IDN-15, AC-IDN-16, AC-IDN-17
 * @contract none
 * @subtask  ST-IDN01-012-BE-01
 */

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { inspect } from 'node:util';

const PREFIX = 'pdfenc1';
const KEY_BYTES = 32;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_ID = /^[A-Za-z0-9_-]{1,40}$/;
const PART = /^[A-Za-z0-9_-]*$/;

/** One key. It prints as `[key]` however it is shown (text, JSON, console), so it cannot reach a log, a screen or an export (AC-IDN-17). */
export class SecretKey {
  readonly #material: Buffer;
  constructor(readonly id: string, material: Buffer) {
    if (!KEY_ID.test(id)) throw new Error('KEY_INVALID');
    if (material.length !== KEY_BYTES) throw new Error('KEY_INVALID');
    this.#material = Buffer.from(material);
  }
  use<T>(work: (material: Buffer) => T): T { return work(this.#material); }
  toString(): string { return '[key]'; }
  toJSON(): string { return '[key]'; }
  [inspect.custom](): string { return '[key]'; }
}

/** The keys of the platform: one active key seals new data; every key in the ring opens what it sealed. */
export class KeyRing {
  private readonly keys = new Map<string, SecretKey>();
  constructor(keys: readonly SecretKey[], readonly activeId: string) {
    for (const k of keys) {
      if (this.keys.has(k.id)) throw new Error('KEY_INVALID');
      this.keys.set(k.id, k);
    }
    if (!this.keys.has(activeId)) throw new Error('KEY_INVALID');
  }
  get(id: string): SecretKey | undefined { return this.keys.get(id); }
  active(): SecretKey { return this.keys.get(this.activeId) as SecretKey; }
  toString(): string { return '[key ring]'; }
  toJSON(): string { return '[key ring]'; }
  [inspect.custom](): string { return '[key ring]'; }
}

/** A key from text (base64) such as a setting read by `config/`; the text is never kept. */
export const keyFromBase64 = (id: string, base64: string): SecretKey => new SecretKey(id, Buffer.from(base64, 'base64'));

/**
 * DataEncryptor
 * AES-256-GCM sealing with a label (context) bound into the seal, so data sealed for one tenant or purpose cannot be opened as another's.
 * In plain words: seal(data, label) gives text that is safe to store; open(text, label) gives the data back or a plain failure.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-012; workflows W24, W25; frd FR-164; contracts none
 * @story    US-IDN01-012
 * @contract none
 * @ac       AC-IDN-16, AC-IDN-17
 * @owasp   A02 AC-SEC-PADM-09-01
 */
export class DataEncryptor {
  constructor(private readonly ring: KeyRing) {}

  /** Seal with the active key. Format `pdfenc1.<key id>.<iv>.<tag>.<data>`; a new random iv every time. */
  seal(plain: Buffer | string, label: string): string {
    const iv = randomBytes(IV_BYTES);
    const key = this.ring.active();
    return key.use((m) => {
      const c = createCipheriv('aes-256-gcm', m, iv, { authTagLength: TAG_BYTES });
      c.setAAD(Buffer.from(label, 'utf8'));
      const data = Buffer.concat([c.update(plain), c.final()]);
      return [PREFIX, key.id, iv.toString('base64url'), c.getAuthTag().toString('base64url'), data.toString('base64url')].join('.');
    });
  }

  /** Open sealed text. Every failure (unknown key, changed text, wrong label) answers the same `DECRYPTION_FAILED`, with no detail. */
  open(sealed: string, label: string): Buffer {
    const p = DataEncryptor.parts(sealed);
    const key = p && this.ring.get(p.keyId);
    if (!p || !key) throw new Error('DECRYPTION_FAILED');
    try {
      return key.use((m) => {
        const d = createDecipheriv('aes-256-gcm', m, p.iv, { authTagLength: TAG_BYTES });
        d.setAAD(Buffer.from(label, 'utf8'));
        d.setAuthTag(p.tag);
        return Buffer.concat([d.update(p.data), d.final()]);
      });
    } catch { throw new Error('DECRYPTION_FAILED'); }
  }

  /** True when the text was sealed with a key that is no longer the active one (it should be sealed again). */
  needsRotation(sealed: string): boolean {
    const p = DataEncryptor.parts(sealed);
    return !!p && p.keyId !== this.ring.activeId;
  }

  /** Seal again with the active key, without the caller ever holding a key. */
  rotate(sealed: string, label: string): string {
    return this.needsRotation(sealed) ? this.seal(this.open(sealed, label), label) : sealed;
  }

  private static parts(sealed: unknown): { keyId: string; iv: Buffer; tag: Buffer; data: Buffer } | undefined {
    if (typeof sealed !== 'string' || sealed.length > 4_000_000) return undefined;
    const a = sealed.split('.');
    if (a.length !== 5 || a[0] !== PREFIX || !KEY_ID.test(a[1]) || a.slice(2).some((x) => !PART.test(x)) || a[2] === '' || a[3] === '') return undefined;
    const [iv, tag, data] = a.slice(2).map((x) => Buffer.from(x, 'base64url'));
    return iv.length === IV_BYTES && tag.length === TAG_BYTES ? { keyId: a[1], iv, tag, data } : undefined;
  }
}

export interface TransportCall { environment: string; encrypted?: boolean; forwardedProto?: string }

/**
 * True when the call arrived over an encrypted connection (AC-IDN-15). In the test environment only, a plain local connection is allowed;
 * everywhere else a call that is not encrypted (directly or as reported by the trusted front door) is refused.
 */
export function isSecureTransport(call: TransportCall): boolean {
  if (call.environment === 'test') return true;
  return call.encrypted === true || call.forwardedProto === 'https';
}
