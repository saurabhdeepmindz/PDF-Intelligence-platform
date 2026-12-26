/**
 * @file    document-signing.service.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The business rules of the signing of a document. In plain words: signs the stored file of a document of the caller's own tenant with one of the tenant's identities and stores the result as a new version; the signers and times are in the signature itself and in the audit trail.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/document-signing.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-01
 */


import { X509Certificate, randomUUID } from 'crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { DocumentStoragePort } from '../document-ports';
import { unusable } from '../operations/merge-split-rules';
import type { DocumentRow } from '../repositories/single-file-upload';
import type { SigningIdentitiesRepository } from '../repositories/signing-identities';
import { SigningProblem } from '../signatures/pdf-sign';
import { providerList } from '../signatures/signing-provider';
import type { SigningProvider } from '../signatures/signing-provider';
import { verifySignatures } from '../signatures/verify-signatures';
import { refusing } from './content-refusal';
import { REDACTION_ROLES } from './pii-sensitive-data-detection.service';
import type { VersionPort } from './redaction.service';
import type { SecretSealer } from './secret-sealer';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FIELDS = new Set(['identity_id', 'reason', 'location']);
const TEXT = /^[\x20-\x7e]{1,200}$/;
const invalid = (field: string, problem: string): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem }] }); };

export interface SignedAnswer { documentId: string; fromVersion: number; version: number; identityId: string; signer: string; signedAt: Date; signatures: number; reason: string | null; location: string | null }

/**
 * DocumentSigningService
 * Holds the business rules of the signing of a document.
 * In plain words: opens the key of the chosen identity only for the moment of signing, signs the file by the provider of that identity, checks that the result reads back as a signature of the file, and stores it as a new version; the first version stays. Nothing about the key is written to the audit trail.
 *
 * @rtm      epic EPIC-RDX-01; stories US-RDX01-004; contracts API-DOC-31
 * @story    US-RDX01-004
 * @contract API-DOC-31
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19
 * @owasp   A01 AC-SEC-RDX-01
 * @owasp   A02 AC-RDX-19
 * @owasp   A03 AC-SEC-RDX-02
 * @owasp   A09 AC-SEC-RDX-04
 */
export class DocumentSigningService {
  constructor(
    private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
    private readonly storage: Pick<DocumentStoragePort, 'read'>,
    private readonly identities: SigningIdentitiesRepository,
    private readonly sealer: SecretSealer,
    private readonly versions: VersionPort,
    private readonly audit: AuditPort,
    private readonly providers: ReadonlyMap<string, SigningProvider> = providerList(),
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-DOC-31 @ac AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19 */
  async sign(caller: Caller, params: unknown, input: unknown): Promise<SignedAnswer> {
    if (!REDACTION_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    const id = (params as { document_id?: unknown } | null)?.document_id;
    const doc = typeof id === 'string' && UUID.test(id) ? await this.documents.find(caller.tenantId, id.toLowerCase()) : undefined;
    if (!doc || doc.tenantId !== caller.tenantId) throw new Error('NOT_FOUND');
    return refusing(this.audit, caller, async () => {
      const why = unusable(doc.status);
      if (why) invalid('document_id', why);
      const o = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
      const extra = Object.keys(o).find((k) => !FIELDS.has(k));
      if (extra) invalid(extra, 'is not a field of a signing request');
      if (typeof o.identity_id !== 'string' || !UUID.test(o.identity_id)) invalid('identity_id', 'is required: the identifier of a signing identity of the tenant');
      for (const f of ['reason', 'location'] as const) if (o[f] !== undefined && (typeof o[f] !== 'string' || !TEXT.test(o[f] as string))) invalid(f, 'must be 1 to 200 printable ASCII characters');
      const identity = await this.identities.find(caller.tenantId, (o.identity_id as string).toLowerCase());
      if (!identity) invalid('identity_id', 'is not a signing identity of this tenant');
      const row = identity as NonNullable<typeof identity>;
      const provider = this.providers.get(row.provider);
      if (!provider) invalid('identity_id', 'uses a signing provider that is not available');
      const at = this.now();
      if (new Date(row.notAfter) < at) invalid('identity_id', 'has a certificate that has expired');
      const name = new X509Certificate(row.certificatePem).subject.split('\n').find((l) => l.startsWith('CN='))?.slice(3) ?? row.name;
      const bytes = await this.storage.read(caller.tenantId, doc.repairedStorageKey ?? doc.storageKey);
      let signed: Buffer;
      try {
        signed = (provider as SigningProvider).sign(bytes, { certificatePem: row.certificatePem, privateKeyPem: this.sealer.open(row.sealedKey) }, { name: name.replace(/[^\x20-\x7e]/g, '?').slice(0, 100), at, ...(typeof o.reason === 'string' ? { reason: o.reason } : {}), ...(typeof o.location === 'string' ? { location: o.location } : {}) });
      } catch (e) {
        if (e instanceof SigningProblem) return invalid('document_id', e.problem);
        throw e;
      }
      const check = verifySignatures(signed, [], at).signatures;
      const mine = check[check.length - 1];
      if (!mine || mine.reasons.some((r) => r === 'digest_mismatch' || r === 'signature_invalid' || r === 'signature_unreadable')) throw new Error('SIGNING_FAILED');
      const added = await this.versions.addVersion(caller, doc.id, { name: `signed-${doc.originalName}`.slice(-200), contentType: 'application/pdf', bytes: signed }, `signing:${randomUUID()}`);
      await this.audit.write({ actorId: caller.userId, action: 'document.signed', tenantId: caller.tenantId, result: 'success', targetId: doc.id, detail: { identity_id: row.id, from_version: doc.version ?? 1, to_version: added.version, signatures: check.length } });
      return { documentId: doc.id, fromVersion: doc.version ?? 1, version: added.version, identityId: row.id, signer: name, signedAt: at, signatures: check.length, reason: typeof o.reason === 'string' ? o.reason : null, location: typeof o.location === 'string' ? o.location : null };
    });
  }
}
