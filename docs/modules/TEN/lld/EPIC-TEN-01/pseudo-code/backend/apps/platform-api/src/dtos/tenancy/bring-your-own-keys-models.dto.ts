/**
 * @file    bring-your-own-keys-models.dto.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Describes the shape of the data the key contract carries. In plain words: the request carries the key once, in the body; the answer carries only a masked reference and, for a withdrawal, what becomes unavailable.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/bring-your-own-keys-models.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-009
 * @subtask ST-TEN01-009-BE-04
 */

import type { FieldRule } from '@pdf/security';
import { KEY_FIELD_RULES } from '@pdf/tenancy';
import type { KeyView } from '@pdf/tenancy';

type Schema = Readonly<Record<string, FieldRule>>;

/**
 * BringYourOwnKeysModelsDto
 * Describes the shape of the data the contract carries.
 * In plain words: nothing that leaves the server can hold the key.
 *
 * @contract API-TEN-13
 * @story    US-TEN01-009
 */
export class BringYourOwnKeysModelsDto {
  static readonly set: Schema = KEY_FIELD_RULES.set;
  static readonly idOnly: Schema = KEY_FIELD_RULES.idOnly;

  static toResponse(v: KeyView): Record<string, unknown> {
    return {
      purpose: v.purpose, provider: v.provider ?? null, origin: v.origin, status: v.status,
      key_ref_masked: v.keyRefMasked ?? null, rotated_at: v.rotatedAt?.toISOString() ?? null, impact: v.impact ?? null,
    };
  }
}
