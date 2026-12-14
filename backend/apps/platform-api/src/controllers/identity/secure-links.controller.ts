/**
 * @file    secure-links.controller.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The entry of the secure link calls. In plain words: making a link checks the right to call; fetching through a link needs no sign-in because the signed link is the proof.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/controllers/identity/secure-links.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-013
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20, AC-SEC-IDN-01
 * @contract API-DOC-34, API-DOC-35
 * @subtask  ST-IDN01-013-BE-01
 */

import type { IdentityCaller, SecureLinksService } from '@pdf/identity';
import type { Session } from '../../guards/access.guard';
import { SecureLinksDto as Dto } from '../../dtos/identity/secure-links.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * SecureLinksController
 * Receives the calls of the story and answers in the standard shape.
 * In plain words: one method per contract; the tenant is the session's (or the signed link's), never a value the caller can choose.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-013; workflows W24, W25; frd FR-165; contracts API-DOC-34, API-DOC-35
 * @story    US-IDN01-013
 * @contract API-DOC-34, API-DOC-35
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20, AC-SEC-IDN-01
 */
export class SecureLinksController {
  constructor(private readonly guard: GuardPort, private readonly service: SecureLinksService) {}

  /** POST /api/v1/documents/{document_id}/links (API-DOC-34), right links:create. */
  async createSignedLink(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'links:create' })) as Session;
      return { status: 201, body: { data: Dto.createdToResponse(await this.service.createSignedLink(who as IdentityCaller, call.params, call.body, call.idempotencyKey)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }

  /** GET /api/v1/links/{link_token} (API-DOC-35). Public: the signed link is the proof; no sign-in. */
  async downloadByLink(call: ApiCall): Promise<ApiAnswer> {
    try {
      return { status: 200, body: { data: Dto.linkedToResponse(await this.service.downloadByLink(call.params?.link_token)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
