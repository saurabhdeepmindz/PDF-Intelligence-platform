/**
 * @file    contract.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * What the audit trail store must do. In plain words: add a line to the chain of a tenant, and read lines back newest first, in pages, by filter.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @lld-file      docs/modules/AUD/lld/EPIC-AUD-01/LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @pseudo-source docs/modules/AUD/lld/EPIC-AUD-01/pseudo-code/backend/libs/audit-analytics/src/repositories/audit-trail/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AUD01-004
 * @ac       AC-SEC-PADM-18-01, AC-SEC-PADM-18-02, AC-SEC-PADM-18-03, AC-SEC-PADM-18-04, AC-SEC-PADM-18-05, AC-SEC-TADM-18-01, AC-SEC-TADM-18-02, AC-SEC-TADM-18-03, AC-SEC-TADM-18-04, AC-SEC-TADM-18-05
 * @contract API-AUD-01, API-AUD-02
 * @subtask  ST-AUD01-004-BE-03
 */


import type { AuditFilter } from '../../audit-trail-rules';
import type { AuditRecord, AuditStore } from '../../services/audit-writer.service';

export interface StoredAuditEvent extends AuditRecord { id: string }
export interface AuditEventPage { items: StoredAuditEvent[]; nextCursor?: string }

export interface AuditTrailRepository extends AuditStore {
  /** Newest line first; one tenant, or all when the filter names none. */
  search(f: AuditFilter & { limit: number; cursor?: string }): Promise<AuditEventPage>;
  /** The lines of a search for an export, oldest first, at most `max`. */
  forExport(f: AuditFilter, max: number): Promise<StoredAuditEvent[]>;
  tenantExists(tenantId: string): Promise<boolean>;
}
