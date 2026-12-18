/**
 * @file    https-document-fetcher.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The web fetcher. In plain words: reads a file from a secure web address, only from public network addresses, without following redirects, with a time limit and a size limit; the token is sent to that address only.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-004
 * @ac       AC-ING-16, AC-ING-17, AC-ING-18, AC-ING-19, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-05
 * @subtask  ST-ING01-004-BE-02
 */


import { lookup as dnsLookup } from 'node:dns';
import type { LookupAddress } from 'node:dns';
import { request as httpsRequest } from 'node:https';
import type { DocumentFetcherPort } from '../document-ports';
import { FetchFailure } from '../document-ports';
import { FETCH_TIMEOUT_MS, isPublicAddress } from '../reference-rules';

type Lookup = (host: string, options: { all?: boolean }, cb: (err: Error | null, address: string | LookupAddress[], family?: number) => void) => void;

/** Resolves the host and refuses any answer that is not on the public internet (also protects against a host name that points inside the network). */
export const publicOnlyLookup: Lookup = (host, options, cb) => {
  dnsLookup(host, { ...options, all: true }, (err, addresses) => {
    const list = (addresses as LookupAddress[] | undefined) ?? [];
    if (err || list.length === 0) return cb(err ?? new Error('no address'), '');
    if (list.some((a) => !isPublicAddress(a.address))) return cb(new Error('NOT_PUBLIC'), '');
    return options.all ? cb(null, list) : cb(null, list[0].address, list[0].family);
  });
};

export class HttpsDocumentFetcher implements DocumentFetcherPort {
  constructor(private readonly request: typeof httpsRequest = httpsRequest, private readonly lookup: Lookup = publicOnlyLookup, private readonly timeoutMs = FETCH_TIMEOUT_MS) {}

  fetch({ url, token, maxBytes }: { url: URL; token?: string; maxBytes: number }): Promise<Buffer> {
    return new Promise<Buffer>((resolve, reject) => {
      const fail = (reason: string): void => reject(new FetchFailure(reason));
      const req = this.request(url, { method: 'GET', lookup: this.lookup as never, timeout: this.timeoutMs, headers: { Accept: 'application/pdf', ...(token ? { Authorization: `Bearer ${token}` } : {}) } }, (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400) { res.resume(); return fail('The address redirects elsewhere; give the final address.'); }
        if (status === 401 || status === 403) { res.resume(); return fail('The source refused the credential.'); }
        if (status !== 200) { res.resume(); return fail(`The source answered ${status}.`); }
        const declared = Number(res.headers['content-length'] ?? 0);
        if (declared > maxBytes) { res.resume(); return fail('The file is larger than this tenant may send.'); }
        const chunks: Buffer[] = [];
        let size = 0;
        res.on('data', (c: Buffer) => {
          size += c.length;
          if (size > maxBytes) { res.destroy(); return fail('The file is larger than this tenant may send.'); }
          chunks.push(c);
        });
        res.on('end', () => resolve(Buffer.concat(chunks)));
        res.on('error', () => fail('The connection broke while the file was read.'));
      });
      req.on('timeout', () => { req.destroy(); fail('The source did not answer in time.'); });
      req.on('error', () => fail('The address could not be reached.'));
      req.end();
    });
  }
}
