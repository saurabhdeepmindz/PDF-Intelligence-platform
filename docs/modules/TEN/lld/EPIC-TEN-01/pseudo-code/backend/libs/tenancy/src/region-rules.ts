/**
 * @file    region-rules.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The field rules and wording of the data region of a tenant. In plain words: which value the region call may carry, and where a tenant's storage, processing and AI services sit once a region is pinned (FR-158.1 to FR-158.4). {blue}The wording is a suggestion; the owner to confirm.{/blue}
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/region-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-010
 * @subtask ST-TEN01-010-BE-04
 */

import type { FieldRule } from '@pdf/security';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
/** The value that pins a tenant to its own premises instead of a cloud region (TEN-07). */
export const ON_PREMISE = 'on-premise';

export interface ResidencyView {
  region: string;
  on_premise: boolean;
  storage: string;
  processing: string;
  ai_services: string;
  statement: string;
}

/** Where the data of a tenant sits (AC-TEN-18): storage, processing and AI services are all pinned to the one place. */
export function residencyOf(region: string): ResidencyView {
  const onPremise = region === ON_PREMISE;
  const place = onPremise ? 'the tenant premises' : region;
  return {
    region, on_premise: onPremise, storage: place, processing: place, ai_services: place,
    statement: `Storage, processing and AI services for this tenant are pinned to ${place}; none is used outside it.`,
  };
}

export const REGION_FIELD_RULES: { set: Readonly<Record<string, FieldRule>>; idOnly: Readonly<Record<string, FieldRule>> } = {
  /** API-TEN-11 body. */
  set: { region: { type: 'string', min: 2, max: 40, pattern: /^[a-z0-9-]+$/ } },
  /** API-TEN-11 path. */
  idOnly: { tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
};
