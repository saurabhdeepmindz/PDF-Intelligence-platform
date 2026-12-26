/**
 * @file    signing-provider.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The signing provider port. In plain words: the piece that makes a signature is separate and replaceable (chosen for each identity of a tenant); the one built here signs on the platform with the key of the tenant, and a provider that sends the file to an outside service would take its place.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/signatures/signing-provider.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-02
 */


import { addSignature } from './pdf-sign';
import type { SignOptions } from './pdf-sign';
import { buildSignature } from './cms-sign';

export interface SigningMaterial { certificatePem: string; privateKeyPem: string }

/** A way of signing a PDF: the file in, the signed file out. */
export interface SigningProvider { readonly id: string; sign(pdf: Buffer, who: SigningMaterial, opts: SignOptions): Buffer }

/** Signs here, with the certificate and key the tenant gave; nothing leaves the platform. */
export class BuiltInSigningProvider implements SigningProvider {
  readonly id = 'builtin';
  sign(pdf: Buffer, who: SigningMaterial, opts: SignOptions): Buffer {
    return addSignature(pdf, opts, (signed) => buildSignature(signed, who.certificatePem, who.privateKeyPem, opts.at));
  }
}

/** The providers the platform knows, by name. */
export function providerList(): ReadonlyMap<string, SigningProvider> {
  return new Map<string, SigningProvider>([['builtin', new BuiltInSigningProvider()]]);
}
