/**
 * @file    export-writers.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Writes the text formats of an export. In plain words: turns the sections of a document into JSON, Markdown, HTML or plain text; every piece of text is escaped for its format, and the document number, the version and the page of each section are kept.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/export-writers.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-02
 */


import type { ExportContent, ExportFile, ExportNode } from './export-model';
import type { ExportFormat } from './export-request';
import { textPdf } from './convert/pdf-writer';
import { docxOf } from './docx-writer';
import { pptxOf } from './pptx-writer';
import { xlsxOf } from './xlsx-writer';

const label = (n: ExportNode): string => [n.number, n.title].filter((x) => x && x.length > 0).join(' ');
const level = (n: ExportNode): number => Math.min(6, Math.max(1, n.level));
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const meta = (c: ExportContent): string => `Document ${c.documentId}, version ${c.version}${c.revision !== null ? `, review revision ${c.revision}` : ''}`;

function json(c: ExportContent, at: Date): string {
  return JSON.stringify({
    document: { id: c.documentId, title: c.title, version: c.version, review_revision: c.revision, content_source: c.source, exported_at: at.toISOString() },
    sections: c.nodes.map((n) => ({ id: n.id, parent_id: n.parentId, level: n.level, order: n.order, number: n.number, title: n.title, text: n.text, source: n.page === null ? null : { page: n.page } })),
  }, null, 2);
}

function markdown(c: ExportContent): string {
  const out = [`# ${c.title.replace(/\r?\n/g, ' ')}`, '', `*${meta(c)}*`, ''];
  for (const n of c.nodes) {
    const l = label(n);
    if (l) out.push(`${'#'.repeat(Math.min(6, level(n) + 1))} ${l.replace(/\r?\n/g, ' ')}`, '');
    if (n.text) out.push(n.text, '');
    if (n.page !== null) out.push(`*Page ${n.page}*`, '');
  }
  return out.join('\n');
}

function html(c: ExportContent): string {
  const parts = [`<!DOCTYPE html>`, `<html lang="en">`, `<head><meta charset="utf-8"><title>${esc(c.title)}</title><meta name="document-id" content="${esc(c.documentId)}"><meta name="document-version" content="${c.version}"></head>`, `<body>`, `<h1>${esc(c.title)}</h1>`, `<p><em>${esc(meta(c))}</em></p>`];
  for (const n of c.nodes) {
    const l = label(n);
    parts.push(`<section data-node-id="${esc(n.id)}"${n.page !== null ? ` data-page="${n.page}"` : ''}>`);
    if (l) parts.push(`<h${Math.min(6, level(n) + 1)}>${esc(l)}</h${Math.min(6, level(n) + 1)}>`);
    for (const p of n.text.split(/\r?\n/).filter((x) => x.length > 0)) parts.push(`<p>${esc(p)}</p>`);
    parts.push(`</section>`);
  }
  parts.push(`</body>`, `</html>`);
  return parts.join('\n');
}

function plain(c: ExportContent): string {
  const out = [c.title, meta(c), ''];
  for (const n of c.nodes) {
    const l = label(n);
    if (l) out.push(l);
    if (n.text) out.push(n.text);
    if (n.page !== null) out.push(`[page ${n.page}]`);
    out.push('');
  }
  return out.join('\n');
}

const TYPES: Readonly<Record<Exclude<ExportFormat, 'docx' | 'pdf' | 'xlsx' | 'pptx'>, { contentType: string; extension: string }>> = {
  json: { contentType: 'application/json', extension: 'json' },
  markdown: { contentType: 'text/markdown', extension: 'md' },
  html: { contentType: 'text/html', extension: 'html' },
  text: { contentType: 'text/plain', extension: 'txt' },
};

/** The file of an export in the format asked for. */
/** A clean PDF: the title, the version line and the sections in order, with no page marks. */
function pdf(c: ExportContent): Buffer {
  const title = c.title.replace(/\r?\n/g, ' ');
  const lines = [title, '='.repeat(Math.min(Math.max(title.length, 3), 60)), meta(c), ''];
  for (const n of c.nodes) {
    const l = label(n);
    if (l) lines.push(l.replace(/\r?\n/g, ' '));
    if (n.text) lines.push(...n.text.split(/\r?\n/));
    lines.push('');
  }
  return textPdf([lines]).bytes;
}

export function writeExport(format: ExportFormat, c: ExportContent, at: Date): ExportFile {
  if (format === 'pdf') return { bytes: pdf(c), contentType: 'application/pdf', extension: 'pdf' };
  if (format === 'xlsx') return { bytes: xlsxOf(c), contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', extension: 'xlsx' };
  if (format === 'pptx') return { bytes: pptxOf(c, at), contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', extension: 'pptx' };
  if (format === 'docx') return { bytes: docxOf(c, at), contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', extension: 'docx' };
  const text = format === 'json' ? json(c, at) : format === 'markdown' ? markdown(c) : format === 'html' ? html(c) : plain(c);
  return { bytes: Buffer.from(text, 'utf8'), ...TYPES[format] };
}
