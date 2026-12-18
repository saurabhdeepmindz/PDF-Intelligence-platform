/**
 * @file    test-document-fetcher.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * A stand-in for the web fetcher in the test environment. In plain words: it answers for a few made-up host names and never touches the network, so the contract tests of ingest by reference run without internet.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-004
 * @ac       AC-ING-16, AC-ING-19
 * @contract API-DOC-05
 * @subtask  ST-ING01-004-BE-02
 */


import { FetchFailure } from '@pdf/documents';
import type { DocumentFetcherPort } from '@pdf/documents';

const PDF = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');

/**
 * Test environment only. Paths on the host files.example.test: /ok.pdf and /other.pdf give a PDF, /token.pdf gives a PDF only
 * when the token "test-token" is sent, /page.html gives a web page, /missing.pdf answers 404, anything else cannot be reached.
 */
export class TestModeDocumentFetcher implements DocumentFetcherPort {
  constructor(private readonly environment: string) {
    if (environment !== 'test') throw new Error('TEST_MODE_ONLY');
  }

  async fetch({ url, token }: { url: URL; token?: string; maxBytes: number }): Promise<Buffer> {
    if (url.hostname !== 'files.example.test') throw new FetchFailure('The address could not be reached.');
    switch (url.pathname) {
      case '/ok.pdf': return PDF;
      case '/other.pdf': return Buffer.concat([PDF, Buffer.from('\n% another file\n')]);
      case '/token.pdf':
        if (token !== 'test-token') throw new FetchFailure('The source refused the credential.');
        return PDF;
      case '/locked.pdf': return Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\ntrailer\n<< /Encrypt 9 0 R >>\n%%EOF\n');
      case '/page.html': return Buffer.from('<html><body>Not a PDF</body></html>');
      case '/missing.pdf': throw new FetchFailure('The source answered 404.');
      default: throw new FetchFailure('The address could not be reached.');
    }
  }
}
