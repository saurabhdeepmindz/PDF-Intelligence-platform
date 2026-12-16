/**
 * @file    multipart.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the upload reader. In plain words: text fields and the file are split correctly, binary bytes survive, and a body that is not well formed is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-02, AC-SEC-ING-03
 * @contract API-DOC-01
 * @subtask  ST-ING01-001-BE-04
 */


import { SingleFileUploadDto } from '../dtos/documents/single-file-upload.dto';
import { MAX_PARTS, parseMultipart } from './multipart';

const B = 'XyZ123';
const TYPE = `multipart/form-data; boundary=${B}`;
const text = (name: string, value: string) => `--${B}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`;
const file = (name: string, filename: string, bytes: Buffer) => Buffer.concat([Buffer.from(`--${B}\r\nContent-Disposition: form-data; name="${name}"; filename="${filename}"\r\nContent-Type: application/pdf\r\n\r\n`), bytes, Buffer.from('\r\n')]);
const body = (...chunks: (string | Buffer)[]) => Buffer.concat([...chunks.map((c) => (typeof c === 'string' ? Buffer.from(c) : c)), Buffer.from(`--${B}--\r\n`)]);

describe('parseMultipart', () => {
  it('splits text fields and a file and keeps every byte of the file, even line breaks and the boundary text inside', () => {
    const bytes = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x0d, 0x0a, 0x00, 0xff, ...Buffer.from('--XyZ12'), 0x0d, 0x0a]);
    const parts = parseMultipart(body(text('title', 'Q3'), file('file', 'a.pdf', bytes)), TYPE);
    expect(parts.map((p) => p.name)).toEqual(['title', 'file']);
    expect(parts[0].data.toString()).toBe('Q3');
    expect(parts[1]).toMatchObject({ filename: 'a.pdf', contentType: 'application/pdf' });
    expect(parts[1].data.equals(bytes)).toBe(true);
  });
  it('accepts a quoted boundary and an empty body of parts', () => {
    expect(parseMultipart(Buffer.from(`--${B}--\r\n`), `multipart/form-data; boundary="${B}"`)).toEqual([]);
  });
  it('refuses a missing boundary, a body that does not start with it, an unfinished part and too many parts', () => {
    expect(() => parseMultipart(body(text('a', '1')), 'multipart/form-data')).toThrow('MULTIPART_INVALID');
    expect(() => parseMultipart(Buffer.from('hello'), TYPE)).toThrow('MULTIPART_INVALID');
    expect(() => parseMultipart(Buffer.from(`--${B}\r\nContent-Disposition: form-data; name="a"\r\n\r\nno end`), TYPE)).toThrow('MULTIPART_INVALID');
    expect(() => parseMultipart(Buffer.from(`--${B}\r\nX: y\r\n\r\nv\r\n--${B}--\r\n`), TYPE)).toThrow('MULTIPART_INVALID');
    expect(() => parseMultipart(body(...Array.from({ length: MAX_PARTS + 1 }, (_, i) => text(`f${i}`, 'v'))), TYPE)).toThrow('MULTIPART_INVALID');
  });
});

describe('SingleFileUploadDto.fromParts', () => {
  const pdf = Buffer.from('%PDF-1.7');
  it('turns parts into fields: repeated tags, a JSON tag list, JSON metadata and the file', () => {
    const a = SingleFileUploadDto.fromParts(parseMultipart(body(text('title', 'T'), text('tags', 'a'), text('tags', 'b'), text('metadata', '{"k":"v"}'), file('file', 'x.pdf', pdf)), TYPE));
    expect(a.fields).toEqual({ title: 'T', tags: ['a', 'b'], metadata: { k: 'v' } });
    expect(a.file?.name).toBe('x.pdf');
    const b = SingleFileUploadDto.fromParts(parseMultipart(body(text('title', 'T'), text('tags', '["x","y"]'), file('file', 'x.pdf', pdf)), TYPE));
    expect(b.fields.tags).toEqual(['x', 'y']);
  });
  it('marks invalid JSON and a second file so the service refuses them', () => {
    const a = SingleFileUploadDto.fromParts(parseMultipart(body(text('title', 'T'), text('metadata', '{oops'), file('file', 'x.pdf', pdf), file('file', 'y.pdf', pdf)), TYPE));
    expect(a.fields.metadata).toEqual({ __invalid: true });
    expect(a.fields.file).toBe('twice');
  });
});
