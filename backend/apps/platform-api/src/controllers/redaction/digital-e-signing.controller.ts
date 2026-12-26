/**
 * @file    digital-e-signing.controller.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The controller of the signing of a document and of the signing identities. In plain words: it checks the right of the caller and hands the request on; it holds no rules.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/controllers/redaction/digital-e-signing.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-01
 */


import type { DocumentSigningService, SigningIdentitiesService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { DigitalESigningDto as Dto } from '../../dtos/redaction/digital-e-signing.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class DigitalESigningController {
  constructor(private readonly guard: GuardPort, private readonly signing: DocumentSigningService, private readonly identities: SigningIdentitiesService) {}

  /** POST /api/v1/documents/{document_id}/signatures (API-DOC-31), right documents:update. Answers 201 with the new version. */
  signDocument(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:update', async (who) => ({ status: 201, body: { data: Dto.toSigned(await this.signing.sign(who, call.params, call.body)) } })); }

  /** POST /api/v1/signing-identities (API-DOC-50), right documents:create. Answers 201; the key is not in the answer. */
  createSigningIdentity(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:create', async (who) => ({ status: 201, body: { data: Dto.toIdentity(await this.identities.create(who, call.body)) } })); }

  /** GET /api/v1/signing-identities (API-DOC-51), right documents:read. */
  listSigningIdentities(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: (await this.identities.list(who)).map(Dto.toIdentity) } })); }

  /** DELETE /api/v1/signing-identities/{identity_id} (API-DOC-52), right documents:delete. Answers 204. */
  deleteSigningIdentity(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:delete', async (who) => { await this.identities.remove(who, call.params); return { status: 204, body: undefined }; }); }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await act((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
