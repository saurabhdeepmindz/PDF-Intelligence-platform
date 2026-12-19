/**
 * @file    version-checks.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The checks of a file sent as a new version. In plain words: the file goes through the same checks as an upload (size, pages, damage, password, content, scanner, standards); a file that fails adds no version and the current one stays.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/services/version-checks.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-005
 * @ac       AC-DOC-11, AC-DOC-12, AC-DOC-13, AC-DOC-14, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
 * @contract API-DOC-14
 * @subtask  ST-DOC01-005-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import { sha256 } from '../document-rules';
import type { IngestionSettings } from '../document-rules';
import type { MalwareScannerPort, PdfOpenerPort } from '../document-ports';
import { assessStructure, repairNote } from '../validation/corruption-rules';
import { checkConformance, summarise } from '../validation/conformance-rules';
import type { StandardReport } from '../validation/conformance-rules';
import { quarantineReasons, scanActiveContent } from '../validation/active-content-rules';
import { isEncrypted } from '../validation/pdf-scan';
import { preflight } from '../validation/preflight-rules';

export interface VersionFile { bytes: Buffer; password?: string }
/** `working` is the copy kept for processing when the file was repaired or opened with its password. */
export interface CheckedVersion { working?: Buffer; note?: string; hash: string; pageCount?: number; conformance: StandardReport[] }
export interface VersionCheckPorts { audit: AuditPort; opener?: PdfOpenerPort; scanner?: MalwareScannerPort }

/** Runs the checks and returns what is needed to keep the file; refuses with VALIDATION_FAILED (and an audit entry) at the first failure. */
export async function checkNewVersion(p: VersionCheckPorts, caller: Caller, file: VersionFile, currentHash: string, own: IngestionSettings): Promise<CheckedVersion> {
  const refuse = async (check: string, field: string, problem: string, extra: Record<string, unknown> = {}): Promise<never> => {
    await p.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'version', check, ...extra } });
    throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem }] });
  };
  const sized = preflight(file.bytes, { maxBytes: own.maxUploadBytes, maxPages: own.maxPages });
  if (!sized.ok) return refuse(sized.problems[0].check, sized.problems[0].field, sized.problems[0].problem);
  const structure = assessStructure(file.bytes);
  if (structure.state === 'unrepairable') return refuse('corruption', 'file', `is damaged and cannot be repaired: ${structure.findings[0]}`, { findings: structure.findings });
  let working = structure.repaired;
  let note = structure.repaired ? repairNote(structure) : undefined;
  if (isEncrypted(working ?? file.bytes)) {
    const opened = file.password && p.opener ? await p.opener.open(working ?? file.bytes, file.password) : undefined;
    if (opened?.kind !== 'opened') return refuse('encryption', opened ? 'password' : 'file', opened ? 'does not open this file' : 'is password protected: send the password in the field password', { reason: opened ? 'wrong_password' : 'no_password' });
    working = opened.bytes;
    note = `${note ? `${note} ` : ''}Opened with the password supplied with the request; the copy kept for processing is not protected.`;
  }
  const hash = sha256(file.bytes);
  if (hash === currentHash) return refuse('unchanged', 'file', 'is the same file as the current version');
  const reasons = quarantineReasons(scanActiveContent(working ?? file.bytes), await p.scanner?.scan(working ?? file.bytes).then((v) => (v.clean ? undefined : v.signature)));
  if (reasons.length) return refuse('quarantine', 'file', `${reasons[0]}, so it is not added as a version`, { reasons });
  const conformance = checkConformance(working ?? file.bytes, own.conformanceStandards ?? ['pdfa', 'pdfua']);
  if (own.conformanceBlock && conformance.some((r) => !r.conforms)) return refuse('conformance', 'file', `does not meet the standards the tenant requires (${summarise(conformance)})`);
  return { working, note, hash, pageCount: sized.look.pageCount > 0 ? sized.look.pageCount : undefined, conformance };
}
