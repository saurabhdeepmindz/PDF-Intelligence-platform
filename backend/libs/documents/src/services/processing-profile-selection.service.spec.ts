/**
 * @file    processing-profile-selection.service.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the profile list. In plain words: the six profiles, the default mark, the module rule and the platform administrator view.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-17
 *
 * @story    US-ING01-007
 * @ac       AC-ING-29, AC-ING-30, AC-ING-31, AC-ING-32
 * @contract API-PIP-06
 * @subtask  ST-ING01-007-BE-01
 */

import { ProcessingProfileSelectionService } from './processing-profile-selection.service';

const TA = { userId: 'u1', tenantId: 'tenant-a', role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const settings = (modules: string[], defaultProfile = 'extract_and_structure') => ({ of: async () => ({ defaultProfile, maxUploadBytes: 1, enabledModules: modules, duplicatePolicy: 'allow' as const, reuseDuplicateResults: false, allowedHosts: [], maxBatchFiles: 20, maxBatchBytes: 50_000_000 }) });

describe('listProcessingProfiles (API-PIP-06)', () => {
  it('lists the six ready-made profiles, with extract only and extract and AI structure among them', async () => {
    const list = await new ProcessingProfileSelectionService(settings(['documents'])).listProcessingProfiles(TA);
    expect(list.map((p) => p.profileId)).toEqual(['extract_only', 'extract_and_structure', 'scanned_extract_only', 'scanned_extract_and_structure', 'reviewed', 'scanned_reviewed']);
    expect(list[0]).toMatchObject({ name: 'Extract only', steps: ['validate', 'extract'] });
    expect(list.every((p) => p.pipelineId.length > 0)).toBe(true);
  });
  it('marks the tenant default and the profiles that need a module the tenant has not switched on', async () => {
    const list = await new ProcessingProfileSelectionService(settings(['documents'], 'extract_only')).listProcessingProfiles(TA);
    expect(list.filter((p) => p.isDefault).map((p) => p.profileId)).toEqual(['extract_only']);
    expect(list.filter((p) => !p.allowed).map((p) => p.profileId)).toEqual(['reviewed', 'scanned_reviewed']);
  });
  it('allows the review profiles when the workflows module is on', async () => {
    const list = await new ProcessingProfileSelectionService(settings(['documents', 'workflows'])).listProcessingProfiles(TA);
    expect(list.every((p) => p.allowed)).toBe(true);
  });
  it('gives the platform administrator the list without tenant limits', async () => {
    const list = await new ProcessingProfileSelectionService({ of: async () => { throw new Error('no tenant'); } }).listProcessingProfiles(ADMIN);
    expect(list.every((p) => p.allowed === undefined)).toBe(true);
    expect(list.filter((p) => p.isDefault).map((p) => p.profileId)).toEqual(['extract_and_structure']);
  });
  it('refuses a caller with another role', async () => {
    await expect(new ProcessingProfileSelectionService(settings([])).listProcessingProfiles({ ...TA, role: 'A9' })).rejects.toThrow('FORBIDDEN');
  });
});
