/**
 * @file    digital-signature-verification.controller.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The controller of the check of digital signatures and of the trusted authorities. In plain words: it checks the right of the caller and hands the request on; it holds no rules.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/controllers/redaction/digital-signature-verification.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-01
 */


import type { DigitalSignatureVerificationService, TrustedAuthoritiesService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { DigitalSignatureVerificationDto as Dto } from '../../dtos/redaction/digital-signature-verification.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class DigitalSignatureVerificationController {
  constructor(private readonly guard: GuardPort, private readonly signatures: DigitalSignatureVerificationService, private readonly authorities: TrustedAuthoritiesService) {}

  /** POST /api/v1/documents/{document_id}/signatures/verify (API-DOC-30), right documents:read. Answers 200 with every signature checked. */
  verifySignatures(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: Dto.toVerification(await this.signatures.verify(who, call.params)) } })); }

  /** POST /api/v1/trusted-authorities (API-DOC-47), right documents:create. Answers 201. */
  createTrustedAuthority(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:create', async (who) => ({ status: 201, body: { data: Dto.toAuthority(await this.authorities.create(who, call.body)) } })); }

  /** GET /api/v1/trusted-authorities (API-DOC-48), right documents:read. */
  listTrustedAuthorities(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: (await this.authorities.list(who)).map(Dto.toAuthority) } })); }

  /** DELETE /api/v1/trusted-authorities/{authority_id} (API-DOC-49), right documents:delete. Answers 204. */
  deleteTrustedAuthority(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:delete', async (who) => { await this.authorities.remove(who, call.params); return { status: 204, body: undefined }; }); }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await act((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
