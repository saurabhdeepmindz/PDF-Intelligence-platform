/**
 * @file    structure-profiles.service.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The document type profiles of a tenant. In plain words: a tenant defines a profile for a kind of document (policy, contract, tender, bye-law); a change makes a new version; a profile is visible only to its own tenant; every definition is recorded in the audit trail. It has no route yet.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/services/structure-profiles.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-010
 * @ac       AC-STR-37, AC-STR-38, AC-STR-39, AC-STR-40
 * @contract none
 * @subtask  ST-STR01-010-BE-01
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import type { StructureProfileRow, StructureProfilesRepository } from '../repositories/structure-profiles';
import { checkProfile } from '../structuring/type-profile';
import type { ProfileWord, TypeProfile } from '../structuring/type-profile';

const ROLES = new Set(['A1', 'A2', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);
export interface ProfileInput { code: string; name: string; docType: string; words: ProfileWord[]; flagBelowPercent?: number | null }

export const profileOf = (r: StructureProfileRow): TypeProfile => ({ code: r.code, version: r.version, name: r.name, docType: r.docType, definition: r.definition });

/**
 * StructureProfilesService
 * Holds the business rules of the story.
 * In plain words: lets a tenant keep versioned profiles for its kinds of document.
 *
 * @rtm      epic EPIC-STR-01; stories US-STR01-010; contracts none
 * @story    US-STR01-010
 * @contract none
 * @ac       AC-STR-37, AC-STR-38, AC-STR-39, AC-STR-40
 */
export class StructureProfilesService {
  constructor(private readonly profiles: StructureProfilesRepository, private readonly tenants: TenantStatusPort, private readonly audit: AuditPort) {}

  /** A new profile, or a new version of an existing one. @ac AC-STR-37, AC-STR-40 */
  async define(caller: Caller, input: ProfileInput): Promise<StructureProfileRow> {
    await this.allowed(caller, 'define');
    const problems = checkProfile({ code: input.code, name: input.name, docType: input.docType, definition: { words: input.words, flagBelowPercent: input.flagBelowPercent ?? null } });
    if (problems.length) throw await this.refused(caller, 'define', 'VALIDATION_FAILED', problems);
    const row = await this.profiles.save({ tenantId: caller.tenantId, code: input.code, name: input.name.trim(), docType: input.docType, definition: { words: input.words.map((w) => ({ word: w.word, level: w.level })), flagBelowPercent: input.flagBelowPercent ?? null }, createdBy: caller.userId });
    await this.audit.write({ actorId: caller.userId, action: 'structure.profile_defined', tenantId: caller.tenantId, result: 'success', targetId: row.code, detail: { code: row.code, version: row.version, doc_type: row.docType, words: row.definition.words.length } });
    return row;
  }

  /** The newest version of a profile, or the version asked for; another tenant's profile is never found. @ac AC-STR-39 */
  async get(caller: Caller, code: string, version?: number): Promise<StructureProfileRow> {
    await this.allowed(caller, 'read');
    const row = version === undefined ? await this.profiles.latest(caller.tenantId, code) : await this.profiles.find(caller.tenantId, code, version);
    if (!row) throw await this.refused(caller, 'read', 'NOT_FOUND');
    return row;
  }

  /** The newest version of each profile of the tenant. @ac AC-STR-39 */
  async list(caller: Caller): Promise<StructureProfileRow[]> {
    await this.allowed(caller, 'list');
    return this.profiles.list(caller.tenantId);
  }

  private async allowed(caller: Caller, what: string): Promise<void> {
    if (!ROLES.has(caller.role)) throw await this.refused(caller, what, 'FORBIDDEN');
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) throw await this.refused(caller, what, 'TRANSITION_REFUSED');
  }

  private async refused(caller: Caller, what: string, code: string, fields?: Array<{ field: string; problem: string }>): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'structure.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: `profile_${what}` } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
