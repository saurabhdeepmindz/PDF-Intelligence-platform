/**
 * @file    api-versioning-backward-compatibility.dto.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * The shape of the version list answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/dtos/developer/api-versioning-backward-compatibility.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-009
 * @ac       AC-DEV-25, AC-DEV-26, AC-SEC-PADM-21-01, AC-SEC-PADM-21-02, AC-SEC-PADM-21-03
 * @contract API-DEV-01
 * @subtask  ST-DEV01-009-BE-04
 */


import type { VersionView } from '@pdf/developer';

/** ApiVersioningBackwardCompatibilityDto: one response shape per contract. */
export class ApiVersioningBackwardCompatibilityDto {
  static toVersion(v: VersionView): Record<string, unknown> {
    return { version: v.version, status: v.status, released_on: v.releasedOn, ends_on: v.endsOn, notice: v.notice, changes: v.changes.map((c) => ({ on: c.on, summary: c.summary })) };
  }
}
