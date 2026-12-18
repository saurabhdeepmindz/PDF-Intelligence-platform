/**
 * @file    multipart.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Reads a multipart/form-data body. In plain words: splits an upload request into its text fields and its one file, and refuses anything that is not well formed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-01
 * @subtask  ST-ING01-001-BE-04
 */


export interface MultipartPart { name: string; filename?: string; contentType?: string; data: Buffer }
export const MAX_PARTS = 40;
const MAX_HEADER_BYTES = 8 * 1024;
const CRLF2 = Buffer.from('\r\n\r\n');

/** Splits the body on its boundary. Throws MULTIPART_INVALID when the body is not well formed. */
export function parseMultipart(body: Buffer, contentType: string, maxParts: number = MAX_PARTS): MultipartPart[] {
  const m = /boundary=(?:"([^"\r\n]{1,70})"|([^;\s]{1,70}))/i.exec(contentType);
  const boundary = m?.[1] ?? m?.[2];
  if (!boundary) throw new Error('MULTIPART_INVALID');
  const delim = Buffer.from(`--${boundary}`);
  const parts: MultipartPart[] = [];
  let at = body.indexOf(delim);
  if (at !== 0) throw new Error('MULTIPART_INVALID');
  for (;;) {
    const after = at + delim.length;
    if (body.subarray(after, after + 2).toString('latin1') === '--') return parts;
    if (body.subarray(after, after + 2).toString('latin1') !== '\r\n') throw new Error('MULTIPART_INVALID');
    const next = body.indexOf(Buffer.concat([Buffer.from('\r\n'), delim]), after + 2);
    if (next < 0) throw new Error('MULTIPART_INVALID');
    if (parts.length >= maxParts) throw new Error('MULTIPART_INVALID');
    parts.push(onePart(body.subarray(after + 2, next)));
    at = next + 2;
  }
}

function onePart(raw: Buffer): MultipartPart {
  const split = raw.indexOf(CRLF2);
  if (split < 0 || split > MAX_HEADER_BYTES) throw new Error('MULTIPART_INVALID');
  let name: string | undefined;
  let filename: string | undefined;
  let contentType: string | undefined;
  for (const line of raw.subarray(0, split).toString('utf8').split('\r\n')) {
    const colon = line.indexOf(':');
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (key === 'content-disposition') {
      name = /[;\s]name="([^"]*)"/i.exec(value)?.[1];
      filename = /filename="([^"]*)"/i.exec(value)?.[1];
    } else if (key === 'content-type') contentType = value;
  }
  if (name === undefined) throw new Error('MULTIPART_INVALID');
  return { name, filename, contentType, data: raw.subarray(split + 4) };
}
