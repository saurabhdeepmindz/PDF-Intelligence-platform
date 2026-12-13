/**
 * @file    file-inspector.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Supports the story. In plain words: this helps the story work.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @lld-file      docs/modules/PLT/lld/EPIC-PLT-00/LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/file-inspector.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-005
 * @subtask ST-PLT00-005-BE-05
 */

import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export interface UploadedFile { name: string; bytes: Buffer }
export interface UploadRules { maxBytes: number; allowed: readonly 'pdf'[] }
export interface InspectedFile { type: 'pdf'; safeName: string; sha256: string; size: number }
export interface ChainRow { prevHash: string; hash: string; [field: string]: unknown }
export type PlainType = 'string' | 'number' | 'boolean';
export interface InboundCall { body: string; timestamp: number; signature: string; nonce: string }
export interface InboundSettings { secret: string; toleranceSeconds: number; now: () => number }
/** `firstSeen` is true only the first time a nonce is offered (a unique-key insert in the store). */
export interface NonceStore { firstSeen(nonce: string): Promise<boolean> }

const SAFE_PART = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const WEB_SEGMENTS = /(^|\/)(public|static|www|html|wwwroot|web)(\/|$)/i;
const FORBIDDEN_KEYS = ['__proto__', 'constructor', 'prototype'];
const GENESIS = 'genesis';

/**
 * FileInspector
 * Supports the story.
 * In plain words: this helps the story work.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-005; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-005
 * @contract none
 * @ac       AC-SEC-PLT-26, AC-SEC-PLT-27, AC-SEC-PLT-28, AC-SEC-PLT-29, AC-SEC-PLT-30, AC-SEC-PLT-31, AC-SEC-PLT-32, AC-SEC-PLT-33, AC-SEC-PLT-34, AC-SEC-PLT-35, AC-SEC-PLT-36, AC-SEC-PLT-43
 * @owasp   A08 AC-SEC-PLT-43
 * @owasp   A08 AC-SEC-PLT-44
 * @owasp   A08 AC-SEC-PLT-45
 * @owasp   A08 AC-SEC-PLT-46
 * @owasp   A08 AC-SEC-PLT-47
 */
export class FileInspector {
  /**
   * Inspect.
   * In plain words: check an uploaded file by its content, size and name; give it a safe stored name and a checksum.
   *
   * @story    US-PLT00-005
   * @subtask  ST-PLT00-005-BE-05
   * @contract none
   * @ac       AC-SEC-PLT-16, AC-SEC-PLT-44
   * @dependencies none
   * @param   file - the name the user gave and the bytes
   * @param   rules - the largest size and the allowed kinds
   * @returns the kind, a safe name, the checksum and the size; throws `FILE_REFUSED: <reason>`
   */
  inspect(file: UploadedFile, rules: UploadRules): InspectedFile {
    if (!this.nameIsSafe(file.name)) throw new Error('FILE_REFUSED: UNSAFE_NAME');
    if (file.bytes.length > rules.maxBytes) throw new Error('FILE_REFUSED: TOO_LARGE');
    const type = this.typeOf(file.bytes);
    if (!type || !rules.allowed.includes(type) || !file.name.toLowerCase().endsWith(`.${type}`)) throw new Error('FILE_REFUSED: WRONG_TYPE');
    if (!file.bytes.subarray(-1024).includes('%%EOF')) throw new Error('FILE_REFUSED: DAMAGED');
    return { type, safeName: `${randomBytes(12).toString('hex')}.${type}`, sha256: this.checksum(file.bytes), size: file.bytes.length };
  }

  /** The folder and name for a stored file: under the tenant, outside the web path, no input in the folder part (AC-SEC-PLT-16). */
  storagePath(baseDir: string, tenantId: string, storedName: string): string {
    const base = baseDir.replace(/\/+$/, '');
    if (!SAFE_PART.test(tenantId) || !SAFE_PART.test(storedName) || WEB_SEGMENTS.test(base)) throw new Error('STORAGE_PATH_REFUSED');
    return `${base}/${tenantId}/${storedName}`;
  }

  checksum(bytes: Buffer): string {
    return createHash('sha256').update(bytes).digest('hex');
  }

  /** Refuse a stored file whose checksum changed (AC-SEC-PLT-44). */
  verifyChecksum(bytes: Buffer, expected: string): void {
    const a = Buffer.from(this.checksum(bytes), 'hex');
    const b = Buffer.from(expected, 'hex');
    if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error('CHECKSUM_MISMATCH');
  }

  /** JSON with sorted keys, so the same record always gives the same text (used by the audit chain). */
  canonicalJson(value: unknown): string {
    if (Array.isArray(value)) return `[${value.map((v) => this.canonicalJson(v)).join(',')}]`;
    if (value && typeof value === 'object') {
      const o = value as Record<string, unknown>;
      const parts = Object.keys(o).sort().filter((k) => o[k] !== undefined).map((k) => `${JSON.stringify(k)}:${this.canonicalJson(o[k])}`);
      return `{${parts.join(',')}}`;
    }
    return JSON.stringify(value) ?? 'null';
  }

  /** Index of the first audit row that was changed, removed or moved, or -1 when the chain is whole (AC-SEC-PLT-45). */
  verifyChain(rows: readonly ChainRow[], startHash: string = GENESIS): number {
    let expectedPrev = startHash;
    for (let i = 0; i < rows.length; i += 1) {
      const { prevHash, hash, ...entry } = rows[i];
      const recomputed = createHash('sha256').update(prevHash).update(this.canonicalJson(entry)).digest('hex');
      if (prevHash !== expectedPrev || recomputed !== hash) return i;
      expectedPrev = hash;
    }
    return -1;
  }

  /** Read text as plain JSON with an exact schema; no extra field, no prototype key, no other format (AC-SEC-PLT-46). */
  parsePlain(text: string, schema: Readonly<Record<string, PlainType>>): Record<string, unknown> {
    let value: unknown;
    try { value = JSON.parse(text); } catch { throw new Error('PLAIN_DATA_REFUSED'); }
    if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('PLAIN_DATA_REFUSED');
    const keys = Object.keys(value);
    const bad = keys.some((k) => FORBIDDEN_KEYS.includes(k) || !Object.prototype.hasOwnProperty.call(schema, k))
      || Object.entries(schema).some(([k, t]) => typeof (value as Record<string, unknown>)[k] !== t);
    if (bad) throw new Error('PLAIN_DATA_REFUSED');
    return { ...(value as Record<string, unknown>) };
  }

  /** Accept a call from outside only with a good signature, a fresh time and a nonce not seen before (AC-SEC-PLT-47). */
  async verifyInbound(call: InboundCall, s: InboundSettings, nonces: NonceStore): Promise<void> {
    const expected = createHmac('sha256', s.secret).update(`${call.timestamp}.${call.body}`).digest();
    const given = /^[0-9a-f]{64}$/.test(call.signature) ? Buffer.from(call.signature, 'hex') : Buffer.alloc(0);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw new Error('INBOUND_SIGNATURE_BAD');
    if (Math.abs(s.now() / 1000 - call.timestamp) > s.toleranceSeconds) throw new Error('INBOUND_STALE');
    if (!(await nonces.firstSeen(call.nonce))) throw new Error('INBOUND_REPEAT');
  }

  private nameIsSafe(name: string): boolean {
    return name.length > 0 && name.length <= 120 && !/[\\/\0-\x1f]/.test(name) && !name.includes('..');
  }

  private typeOf(bytes: Buffer): 'pdf' | undefined {
    return bytes.subarray(0, 5).toString('latin1') === '%PDF-' ? 'pdf' : undefined;
  }
}
