/**
 * @file    file-answer.ts
 * @module  EPIC-PUB-01 Publishing and viewer
 *
 * @description
 * The headers of an answer that is a file. In plain words: a file is sent as a download with a safe name and its own type; anything that is not a PDF goes out as plain bytes, and the browser is told not to guess the type.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @story   US-PUB01-004
 * @subtask ST-PUB01-004-BE-01
 */

import type { ServerResponse } from 'http';

/** The response headers of a file answer (before the security headers are added). */
export function fileHeaders(file: { contentType: string; name: string; bytes: Buffer }, close: boolean): Record<string, string> {
  const name = file.name.replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 100) || 'document.pdf';
  return {
    'Content-Type': file.contentType === 'application/pdf' ? 'application/pdf' : 'application/octet-stream',
    'Content-Disposition': `attachment; filename="${name}"`,
    'Content-Length': String(file.bytes.length),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...(close ? { Connection: 'close' } : {}),
  };
}

/** Sends a file answer: the bytes unchanged, with the headers above and the security headers of the platform. */
export function sendFile(res: ServerResponse, status: number, file: { contentType: string; name: string; bytes: Buffer }, security: { apply(h: Record<string, string>): Record<string, string> }, close: boolean): void {
  res.writeHead(status, security.apply(fileHeaders(file, close)));
  res.end(file.bytes);
}
