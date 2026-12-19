/**
 * @file    version-linkage-for-dependent-data.rules.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The rules of version linkage, used by the features that make dependent data. In plain words: data made on a document is tied to the exact version, a request names the version or gets the current one, data stays with its version when a new version arrives, and carrying data over is a separate, chosen action.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/services/version-linkage-for-dependent-data.rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-006
 * @ac       AC-DOC-15, AC-DOC-16, AC-DOC-17, AC-DOC-18, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-006-BE-01
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import { decideVersion, keepsAfterNewVersion, mayCarryOver } from '../policies/version-linkage-for-dependent-data.policy';
import type { VersionLink } from '../policies/version-linkage-for-dependent-data.policy';
import type { VersionManagementRepository } from '../repositories/version-management';

const ROLES = new Set(['A1', 'A2', 'A4']);
/** Whether the customer allows dependent data to be carried over to a new version; until the customer agrees, the answer is no. */
export interface CarryOverSettingPort { allowed(tenantId: string): Promise<boolean> }
export interface CarryOverPlan { documentId: string; from: number; to: number }

/**
 * VersionLinkageForDependentDataRules
 * Holds the rules of the story for the features that make structures, annotations and feedback.
 * In plain words: dependent data always carries the number of the version it was made on.
 *
 * @rtm      epic EPIC-DOC-01; stories US-DOC01-006
 * @story    US-DOC01-006
 * @ac       AC-DOC-15, AC-DOC-16, AC-DOC-17, AC-DOC-18, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @owasp   A01 AC-SEC-DOC-01
 * @owasp   A03 AC-SEC-DOC-02
 * @owasp   A09 AC-SEC-DOC-04
 */
export class VersionLinkageForDependentDataRules {
  constructor(private readonly versions: VersionManagementRepository, private readonly audit: AuditPort, private readonly carryOver: CarryOverSettingPort = { allowed: async () => false }) {}

  /** FR-020.1: the exact version to tie new dependent data to: the one named, else the current one. */
  async checkFR020_1(caller: Caller, documentId: string, requested?: number): Promise<VersionLink> {
    return { documentId, version: await this.resolve(caller, documentId, requested) };
  }

  /** FR-020.2: whether data tied to this version is still kept now that newer versions may exist. */
  async checkFR020_2(caller: Caller, link: VersionLink): Promise<boolean> {
    return keepsAfterNewVersion(link, await this.known(caller, link.documentId));
  }

  /** FR-020.3: the version a request for dependent data reads: the one it names, else the current one. */
  async checkFR020_3(caller: Caller, documentId: string, requested?: number): Promise<number> {
    return this.resolve(caller, documentId, requested);
  }

  /** FR-020.4: a plan to carry data over from one version to a newer one; refused unless the customer allows it and a person chose it. */
  async checkFR020_4(caller: Caller, documentId: string, from: number, to: number, chosenByPerson: boolean): Promise<CarryOverPlan> {
    await this.allowed(caller);
    const known = await this.known(caller, documentId);
    const current = Math.max(0, ...known);
    if (!known.includes(from) || !known.includes(to)) throw await this.refused(caller, 'NOT_FOUND', 'carry_over');
    if (!mayCarryOver(await this.carryOver.allowed(caller.tenantId), chosenByPerson, from, to, current)) throw await this.refused(caller, 'TRANSITION_REFUSED', 'carry_over');
    await this.audit.write({ actorId: caller.userId, action: 'document.dependent_data_carry_over', tenantId: caller.tenantId, result: 'success', targetId: documentId, detail: { from, to } });
    return { documentId, from, to };
  }

  private async resolve(caller: Caller, documentId: string, requested?: number): Promise<number> {
    await this.allowed(caller);
    const known = await this.known(caller, documentId);
    const decided = decideVersion(requested, Math.max(0, ...known), known);
    if (!decided.ok) throw await this.refused(caller, 'NOT_FOUND', 'version');
    return decided.version;
  }

  private async known(caller: Caller, documentId: string): Promise<number[]> {
    const page = await this.versions.list(caller.tenantId, documentId, 100);
    if (!page) throw await this.refused(caller, 'NOT_FOUND', 'document');
    return page.items.map((v) => v.version);
  }

  private async allowed(caller: Caller): Promise<void> {
    if (!ROLES.has(caller.role)) throw await this.refused(caller, 'FORBIDDEN', 'access');
  }

  private async refused(caller: Caller, code: string, operation: string): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation } });
    return new Error(code);
  }
}
