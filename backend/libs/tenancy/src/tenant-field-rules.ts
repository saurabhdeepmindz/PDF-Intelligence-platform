/**
 * @file    tenant-field-rules.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The field rules of the tenant calls. In plain words: which fields a tenant request may carry and what each may look like.
 * They live in the library so the service can check them; the DTO of the platform API re-exports them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/tenant-field-rules.ts
 * @lld-synced    v0.1
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-04
 * @status  built
 */
import type { FieldRule } from '@pdf/security';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Schema = Readonly<Record<string, FieldRule>>;

export const TENANT_FIELD_RULES: { create: Schema; list: Schema; idOnly: Schema; reason: Schema } = {
  /** API-TEN-01 body. Letters, digits, spaces and a few marks only: no quote-and-semicolon or tag text gets in (AC-SEC-PADM-04-03). */
  create: {
    name: { type: 'string', min: 2, max: 100, pattern: /^[\p{L}\p{N} .,&()'-]+$/u },
    shortCode: { type: 'string', min: 2, max: 10, pattern: /^[A-Z0-9]+$/ },
    isolationTier: { type: 'enum', values: ['shared', 'dedicated_db', 'dedicated_deployment'] },
    region: { type: 'string', min: 2, max: 40, pattern: /^[a-z0-9-]+$/ },
    planId: { type: 'string', min: 36, max: 36, pattern: UUID },
  },
  /** API-TEN-02 query. */
  list: {
    limit: { type: 'int', min: 1, max: 100, optional: true },
    cursor: { type: 'string', min: 1, max: 64, pattern: /^[A-Za-z0-9_-]+$/, optional: true },
  },
  /** API-TEN-03 and the path of the others. */
  idOnly: { tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  /** API-TEN-05, 06, 07 and 08 body: an optional reason. */
  reason: { reason: { type: 'string', min: 0, max: 500, pattern: /^[^\u0000-\u001f<>]*$/, optional: true } },
};
