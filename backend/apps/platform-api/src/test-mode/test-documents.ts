/**
 * @file    test-documents.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * A stand-in document list for tests only. In plain words: five made-up documents exist for every tenant until the document module is built; nothing else exists.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-IDN01-013
 * @ac       AC-IDN-18
 * @contract API-DOC-34, API-DOC-35
 * @subtask  ST-IDN01-013-BE-01
 */

import type { DocumentInfo, DocumentsPort } from '@pdf/identity';

const TEST_DOC = /^00000000-0000-4000-8000-0000000d0c0([1-5])$/;

/**
 * TestModeDocuments
 * In plain words: `00000000-0000-4000-8000-0000000d0c01` to `...05` are documents of every tenant. Only built when the environment is `test`.
 *
 * @story    US-IDN01-013
 * @contract none
 * @ac       AC-IDN-18
 */
export class TestModeDocuments implements DocumentsPort {
  constructor(environment: string) {
    if (environment !== 'test') throw new Error('TEST_MODE_FORBIDDEN');
  }

  async describe(_tenantId: string, documentId: string): Promise<DocumentInfo | undefined> {
    const m = TEST_DOC.exec(documentId);
    return m ? { name: `test-document-${m[1]}.pdf`, contentType: 'application/pdf', size: 1024 * Number(m[1]) } : undefined;
  }
}
