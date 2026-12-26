/**
 * @file    signing-identities.service.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The business rules of the identities a tenant signs with. In plain words: a caller gives the certificate and the private key of a signer; the key is kept sealed, never shown again, never in the audit trail; the platform checks that the key belongs to the certificate and that it is a kind it can sign with.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/signing-identities.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-03
 */


import { X509Certificate, createPrivateKey, randomUUID } from 'crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { SigningIdentitiesRepository, SigningIdentityRow } from '../repositories/signing-identities';
import { providerList } from '../signatures/signing-provider';
import type { SecretSealer } from './secret-sealer';
import { REDACTION_ROLES } from './pii-sensitive-data-detection.service';

export const MAX_IDENTITIES = 50;
const MAX_PEM = 16384;
const FIELDS = new Set(['name', 'certificate', 'private_key', 'provider']);
const bad = (field: string, problem: string): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem }] }); };
const one = (text: string, kind: string): boolean => (text.match(/-----BEGIN [A-Z ]+-----/g) ?? []).length === 1 && text.includes(`-----BEGIN ${kind}-----`);

/**
 * SigningIdentitiesService
 * Holds the business rules of the signing identities of a tenant.
 * In plain words: keeps the certificate in the open and the private key sealed (AES-256-GCM with the platform key), at most 50 per tenant; the key is in the request body only and is never returned or written to the audit trail, which records the fingerprint.
 *
 * @rtm      epic EPIC-RDX-01; stories US-RDX01-004; contracts API-DOC-50, API-DOC-51, API-DOC-52
 * @story    US-RDX01-004
 * @contract API-DOC-50, API-DOC-51, API-DOC-52
 * @ac       AC-RDX-17, AC-RDX-19
 * @owasp   A01 AC-SEC-RDX-01
 * @owasp   A02 AC-RDX-19
 * @owasp   A03 AC-SEC-RDX-02
 * @owasp   A09 AC-SEC-RDX-04
 */
export class SigningIdentitiesService {
  constructor(private readonly identities: SigningIdentitiesRepository, private readonly sealer: SecretSealer, private readonly audit: AuditPort, private readonly now: () => Date = () => new Date()) {}

  /** @contract API-DOC-50 @ac AC-RDX-17, AC-RDX-19, AC-SEC-RDX-02 */
  async create(caller: Caller, input: unknown): Promise<SigningIdentityRow> {
    this.allow(caller);
    try {
      const o = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
      const extra = Object.keys(o).find((k) => !FIELDS.has(k));
      if (extra) bad(extra, 'is not a field of a signing identity');
      const name = typeof o.name === 'string' ? o.name.trim() : '';
      if (!/^[\p{L}\p{N} ._()\-]{1,100}$/u.test(name)) bad('name', 'is required: 1 to 100 letters, digits, spaces or . _ ( ) -');
      const provider = o.provider === undefined ? 'builtin' : o.provider;
      if (typeof provider !== 'string' || !providerList().has(provider)) bad('provider', `must be one of: ${[...providerList().keys()].join(', ')}`);
      const certText = o.certificate;
      if (typeof certText !== 'string' || certText.length === 0 || certText.length > MAX_PEM || !one(certText, 'CERTIFICATE')) bad('certificate', `is required: one certificate in PEM form, at most ${MAX_PEM} characters`);
      const keyText = o.private_key;
      if (typeof keyText !== 'string' || keyText.length === 0 || keyText.length > MAX_PEM || !one(keyText, 'PRIVATE KEY')) bad('private_key', `is required: one private key in PKCS#8 PEM form without a passphrase, at most ${MAX_PEM} characters`);
      let cert: X509Certificate;
      try { cert = new X509Certificate(certText as string); } catch { return bad('certificate', 'cannot be read as a certificate'); }
      let key: ReturnType<typeof createPrivateKey>;
      try { key = createPrivateKey(keyText as string); } catch { return bad('private_key', 'cannot be read as a private key (a key with a passphrase is not accepted)'); }
      const kind = key.asymmetricKeyType;
      const size = key.asymmetricKeyDetails?.modulusLength ?? 0;
      const curve = key.asymmetricKeyDetails?.namedCurve;
      if (!((kind === 'rsa' && size >= 2048) || (kind === 'ec' && (curve === 'prime256v1' || curve === 'secp384r1' || curve === 'secp521r1')))) bad('private_key', 'must be an RSA key of 2048 bits or more, or an elliptic curve key (P-256, P-384 or P-521)');
      if (!cert.checkPrivateKey(key)) bad('private_key', 'does not belong to the certificate');
      const notAfter = new Date(cert.validTo);
      const at = this.now();
      if (notAfter < at || new Date(cert.validFrom) > at) bad('certificate', 'is not valid now (it has expired or is not yet valid)');
      if ((await this.identities.list(caller.tenantId)).length >= MAX_IDENTITIES) bad('name', `cannot be added: the most identities allowed (${MAX_IDENTITIES}) are already kept`);
      const flat = (dn: string): string => dn.split('\n').join(', ').slice(0, 300);
      const row = await this.identities.save({ id: randomUUID(), tenantId: caller.tenantId, name, provider: provider as string, subject: flat(cert.subject), issuer: flat(cert.issuer), fingerprint: cert.fingerprint256, notAfter, certificatePem: cert.toString(), sealedKey: this.sealer.seal(key.export({ type: 'pkcs8', format: 'pem' }) as string), createdBy: caller.userId, createdAt: at });
      await this.audit.write({ actorId: caller.userId, action: 'signing_identity.created', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { fingerprint: row.fingerprint, provider: row.provider } });
      return row;
    } catch (e) {
      await this.audit.write({ actorId: caller.userId, action: 'signing_identity.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, operation: 'create' } });
      throw e;
    }
  }

  /** @contract API-DOC-51 @ac AC-RDX-17 */
  async list(caller: Caller): Promise<SigningIdentityRow[]> {
    this.allow(caller);
    return this.identities.list(caller.tenantId);
  }

  /** @contract API-DOC-52 @ac AC-RDX-19 */
  async remove(caller: Caller, params: unknown): Promise<void> {
    this.allow(caller);
    const id = (params as { identity_id?: unknown } | null)?.identity_id;
    if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || !(await this.identities.remove(caller.tenantId, id.toLowerCase()))) throw new Error('NOT_FOUND');
    await this.audit.write({ actorId: caller.userId, action: 'signing_identity.removed', tenantId: caller.tenantId, result: 'success', targetId: id, detail: {} });
  }

  private allow(caller: Caller): void {
    if (!REDACTION_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
  }
}
