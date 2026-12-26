/**
 * @file    pdf-sign.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The adding of a digital signature to a PDF. In plain words: appends a signature to the end of the file (the earlier bytes are not touched, so earlier signatures stay valid), leaves room for the signature data, signs everything but that room and fills it in. The signature is not drawn on a page.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/signatures/pdf-sign.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-02
 */


export const SLOT_BYTES = 8192;
const HEX = SLOT_BYTES * 2;

/** The reason a file cannot be signed this way. */
export class SigningProblem extends Error { constructor(readonly problem: string) { super(problem); } }

export interface SignOptions { name: string; reason?: string; location?: string; at: Date }

const escaped = (s: string): string => s.replace(/[\\()]/g, (c) => `\\${c}`);
const stamp = (d: Date): string => d.toISOString().replace(/[-:T]/g, '').slice(0, 14);

/** The end of the dictionary that starts at `at` (<<), counting nested ones. */
function dictionaryEnd(text: string, at: number): number {
  let depth = 0;
  for (let i = at; i < text.length - 1; i += 1) {
    const two = text.slice(i, i + 2);
    if (two === '<<') { depth += 1; i += 1; } else if (two === '>>') { depth -= 1; i += 1; if (depth === 0) return i + 1; }
  }
  throw new SigningProblem('the catalogue of the file cannot be read');
}

/** The file with a signature added; `make` receives the bytes to sign and answers the signature data. */
export function addSignature(pdf: Buffer, opts: SignOptions, make: (signed: Buffer) => Buffer): Buffer {
  const text = pdf.toString('latin1');
  if (/\/Type\s*\/XRef\b/.test(text)) throw new SigningProblem('the file keeps its index in a compressed form, which is not supported for signing');
  const roots = [...text.matchAll(/\/Root\s+(\d+)\s+(\d+)\s+R/g)];
  const sizes = [...text.matchAll(/\/Size\s+(\d+)/g)];
  const starts = [...text.matchAll(/startxref\s+(\d+)/g)];
  if (!roots.length) throw new SigningProblem('the file has no readable index');
  const root = Number(roots[roots.length - 1][1]);
  const size = Math.max(...sizes.map((m) => Number(m[1])), ...[...text.matchAll(/(?:^|[\r\n])(\d+)\s+\d+\s+obj\b/g)].map((m) => Number(m[1]) + 1));
  const prev = starts.length ? Number(starts[starts.length - 1][1]) : undefined;
  const head = [...text.matchAll(new RegExp(`(?:^|[\\r\\n])${root}\\s+0\\s+obj\\s*<<`, 'g'))].pop();
  if (!head) throw new SigningProblem('the catalogue of the file cannot be found');
  const open = (head.index as number) + head[0].length - 2;
  const close = dictionaryEnd(text, open);
  let catalogue = text.slice(open, close);
  const form = /\/AcroForm\s*<<\s*\/Fields\s*\[([^\]]*)\]\s*\/SigFlags\s+3\s*>>/.exec(catalogue);
  if (catalogue.includes('/AcroForm') && !form) throw new SigningProblem('the file has forms of its own, which are not supported for signing');
  const sigNo = size;
  const fieldNo = size + 1;
  const count = (text.match(/\/ByteRange\s*\[/g) ?? []).length + 1;
  const fields = `${form ? form[1].trim() + ' ' : ''}${fieldNo} 0 R`;
  catalogue = form ? catalogue.replace(form[0], `/AcroForm << /Fields [${fields}] /SigFlags 3 >>`) : `${catalogue.slice(0, -2)} /AcroForm << /Fields [${fields}] /SigFlags 3 >> >>`;
  const fixed = '[0 0000000000 0000000000 0000000000]';
  const extra = `${opts.reason ? ` /Reason (${escaped(opts.reason)})` : ''}${opts.location ? ` /Location (${escaped(opts.location)})` : ''}`;
  const parts: Array<{ no: number; body: string }> = [
    { no: sigNo, body: `<< /Type /Sig /Filter /Adobe.PPKLite /SubFilter /adbe.pkcs7.detached /ByteRange ${fixed} /M (D:${stamp(opts.at)}Z) /Name (${escaped(opts.name)})${extra} /Contents <${'0'.repeat(HEX)}> >>` },
    { no: fieldNo, body: `<< /Type /Annot /Subtype /Widget /FT /Sig /T (Signature${count}) /V ${sigNo} 0 R /F 132 /Rect [0 0 0 0] >>` },
    { no: root, body: catalogue },
  ];
  let out = `${text}${text.endsWith('\n') ? '' : '\n'}`;
  const offsets: Array<[number, number]> = [];
  for (const p of parts) { offsets.push([p.no, out.length]); out += `${p.no} 0 obj\n${p.body}\nendobj\n`; }
  const xrefAt = out.length;
  out += `xref\n${offsets.map(([no, off]) => `${no} 1\n${String(off).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${size + 2} /Root ${root} 0 R${prev === undefined ? '' : ` /Prev ${prev}`} >>\nstartxref\n${xrefAt}\n%%EOF\n`;
  const lt = out.indexOf('<', out.indexOf('/Contents <', out.indexOf(`${sigNo} 0 obj`)) + '/Contents'.length);
  const gt = lt + HEX + 1;
  const range = `[0 ${String(lt).padStart(10, '0')} ${String(gt + 1).padStart(10, '0')} ${String(out.length - gt - 1).padStart(10, '0')}]`;
  out = out.replace(fixed, range);
  const file = Buffer.from(out, 'latin1');
  const signature = make(Buffer.concat([file.subarray(0, lt), file.subarray(gt + 1)]));
  if (signature.length > SLOT_BYTES) throw new SigningProblem('the signature is larger than the room left for it');
  file.write(signature.toString('hex').toUpperCase().padEnd(HEX, '0'), lt + 1, 'latin1');
  return file;
}
