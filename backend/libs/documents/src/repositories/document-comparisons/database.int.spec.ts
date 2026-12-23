/**
 * @file    database.int.spec.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * Tests of the store of comparisons against the database. In plain words: a comparison is kept and read again for its own tenant and document only, and goes with the document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/repositories/document-comparisons/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-CMP-04
 * @contract none
 * @subtask  ST-CMP01-001-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaComparisonsRepository } from './database';

describeWithDatabase('PrismaComparisonsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaComparisonsRepository;
  let docs: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const doc = (tenantId: string, n: number) => ({ id: randomUUID(), tenantId, title: `C${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100 + n, contentHash: String(n).padStart(64, '0'), storageKey: `k/${n}`, createdBy: actor });
  const row = (tenantId: string, documentId: string) => ({ tenantId, documentId, fromVersion: 1, toVersion: 2, options: { ignoreWhitespace: true, ignoreCase: false }, stats: { added: 1, deleted: 0, changed: 0, unchanged: 3, identical: false, pagesFrom: 1, pagesTo: 1, structured: { from: true, to: true }, sections: { added: 0, removed: 0, changed: 1, unchanged: 0, moved: 0, renumbered: 0, needsReview: 0 } }, changes: [], summary: null, visual: { unit: 'pt', origin: 'top-left', regionCount: 0, pagesWithDifferences: 0, pages: [], imagesFrom: false, imagesTo: true }, carried: [{ feedbackId: 'f1', text: 'Clear', status: 'carried' as const, reason: 'r', cameFromVersion: 1, carriedToVersion: 2, fromSection: null, toSection: null, confirm: false, sectionChanged: false }], sections: [{ status: 'changed' as const, from: { id: 's1', number: '1', title: 'Fees', level: 1, page: 1 }, to: { id: 's1', number: '1', title: 'Fees', level: 1, page: 1 }, score: 0.9, needsReview: false, moved: false, renumbered: false, retitled: false, changes: [] }], createdBy: 'u1' });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Compare ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaComparisonsRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('keeps a comparison and reads it again with its numbers and changes (AC-CMP-01)', async () => {
    const d = await docs.save(doc(t1, 1));
    const saved = await repo.save({ ...row(t1, d.id), changes: [{ kind: 'added', from: null, to: { ref: 'p1b1', page: 1, section: null, bbox: { x: 0, y: 0, width: 1, height: 1 }, text: 'new' }, similarity: null, segments: [{ op: 'insert', text: 'new' }] }] });
    expect(saved.id).toMatch(/^[0-9a-f-]{36}$/);
    const read = await repo.find(t1, d.id, saved.id);
    expect(read).toMatchObject({ fromVersion: 1, toVersion: 2, options: { ignoreWhitespace: true }, stats: { added: 1 }, createdBy: 'u1' });
    expect(read!.changes[0].kind).toBe('added');
    expect(read!.summary).toBeNull();
    expect(read!.visual).toMatchObject({ origin: 'top-left', imagesTo: true });
    expect(read!.carried[0]).toMatchObject({ feedbackId: 'f1', status: 'carried', cameFromVersion: 1 });
    expect(read!.sections[0]).toMatchObject({ status: 'changed', score: 0.9, from: { title: 'Fees' } });
  });
  it('gives nothing to another tenant, for another document or for an identifier that is not one (AC-CMP-04)', async () => {
    const d1 = await docs.save(doc(t1, 2));
    const d2 = await docs.save(doc(t1, 3));
    const saved = await repo.save(row(t1, d1.id));
    expect(await repo.find(t2, d1.id, saved.id)).toBeUndefined();
    expect(await repo.find(t1, d2.id, saved.id)).toBeUndefined();
    expect(await repo.find(t1, d1.id, randomUUID())).toBeUndefined();
    for (const bad of ['x', '', "x' OR '1'='1", '../../x']) expect(await repo.find(t1, d1.id, bad)).toBeUndefined();
  });
  it('goes with the document when the document is removed (AC-CMP-04)', async () => {
    const d = await docs.save(doc(t2, 4));
    const saved = await repo.save(row(t2, d.id));
    await db.document.deleteMany({ where: { id: d.id } });
    expect(await repo.find(t2, d.id, saved.id)).toBeUndefined();
    expect(await db.documentComparison.count({ where: { id: saved.id } })).toBe(0);
  });
});
