/**
 * @file    form-pdf-builder.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * A PDF with a fillable form, for tests. In plain words: fields of every kind (text, check box, radio group, choice, list, signature, password) with values, groups and places, and optionally an XFA form.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-RCH01-003
 * @ac       AC-RCH-10, AC-RCH-11, AC-RCH-12, AC-RCH-13
 * @contract API-CNT-05
 * @subtask  ST-RCH01-003-BE-02
 */


import { deflateSync } from 'zlib';

export interface FieldSpec {
  name: string; type?: 'text' | 'checkbox' | 'radio' | 'choice' | 'list' | 'button' | 'signature' | 'password'; value?: string; values?: string[]; dv?: string; options?: Array<string | [string, string]>;
  parents?: string[]; required?: boolean; readOnly?: boolean; multiline?: boolean; maxLen?: number; page?: number; rect?: [number, number, number, number]; checked?: boolean; hex?: boolean;
}
export interface FormOptions { fields?: FieldSpec[]; pages?: number; xfa?: { template: string; datasets: string }; flate?: boolean; noForm?: boolean }

const esc = (t: string): string => t.replace(/[\\()]/g, (c) => `\\${c}`);
const str = (t: string, hex?: boolean): string => (hex ? `<${[...Buffer.from(`\ufeff${t}`, 'utf16le').swap16()].map((b) => b.toString(16).padStart(2, '0')).join('')}>` : `(${esc(t)})`);

export function buildFormPdf(o: FormOptions = {}): Buffer {
  const objs: string[] = [];
  const streams = new Map<number, Buffer>();
  const add = (d: string, s?: Buffer): number => { objs.push(d); if (s) streams.set(objs.length, s); return objs.length; };
  add('<< /Type /Catalog /Pages 2 0 R >>'); add('');
  const pageCount = o.pages ?? 1;
  const pageNos = Array.from({ length: pageCount }, () => add('<< >>'));
  const annots = new Map<number, number[]>();
  const nodes = new Map<string, number>();
  const top: number[] = [];
  const node = (path: string[]): number => {
    const key = path.join('\u0001');
    const found = nodes.get(key);
    if (found) return found;
    const num = add('<< /T (x) /Kids [] >>');
    nodes.set(key, num);
    (path.length > 1 ? kidsOf(node(path.slice(0, -1))) : top).push(num);
    objs[num - 1] = `<< /T (${esc(path[path.length - 1])}) /Kids [] >>`;
    return num;
  };
  const kids = new Map<number, number[]>();
  const kidsOf = (n: number): number[] => { if (!kids.has(n)) kids.set(n, []); return kids.get(n) as number[]; };
  const FT = { text: '/Tx', password: '/Tx', checkbox: '/Btn', radio: '/Btn', button: '/Btn', choice: '/Ch', list: '/Ch', signature: '/Sig' } as const;
  for (const f of o.fields ?? []) {
    const type = f.type ?? 'text';
    const page = f.page ?? 1;
    const rect = f.rect ?? [72, 700, 272, 720];
    const ff = (f.required ? 2 : 0) + (f.readOnly ? 1 : 0) + (f.multiline ? 4096 : 0) + (type === 'password' ? 8192 : 0) + (type === 'radio' ? 32768 : 0) + (type === 'button' ? 65536 : 0) + (type === 'choice' ? 131072 : 0);
    const opt = f.options?.length ? ` /Opt [${f.options.map((x) => (Array.isArray(x) ? `[${str(x[0])} ${str(x[1])}]` : str(x))).join(' ')}]` : '';
    const value = type === 'checkbox' ? ` /V /${f.checked ? 'Yes' : 'Off'}` : type === 'radio' ? (f.value ? ` /V /${f.value}` : '') : f.values ? ` /V [${f.values.map((v) => str(v)).join(' ')}]` : f.value !== undefined ? ` /V ${str(f.value, f.hex)}` : type === 'signature' && f.checked ? ' /V << /Type /Sig /Contents <00> >>' : '';
    const dv = f.dv !== undefined ? ` /DV ${str(f.dv)}` : '';
    const common = `/FT ${FT[type]} /T (${esc(f.name)}) /Ff ${ff}${value}${dv}${opt}${f.maxLen ? ` /MaxLen ${f.maxLen}` : ''}`;
    const widget = (r: number[], extra = ''): number => {
      const w = add(`<< /Type /Annot /Subtype /Widget /Rect [${r.join(' ')}] /P ${pageNos[page - 1]} 0 R${extra} >>`);
      annots.set(page, [...(annots.get(page) ?? []), w]);
      return w;
    };
    let num: number;
    if (type === 'radio') {
      const ws = (f.options ?? ['a', 'b']).map((x, i) => {
        const nm = Array.isArray(x) ? x[0] : x;
        const ap = add('<< /Type /XObject /Subtype /Form /BBox [0 0 10 10] /Length 0 >>', Buffer.alloc(0));
        return widget([rect[0], rect[1] - 20 * i, rect[2], rect[3] - 20 * i], ` /AS /${nm === f.value ? nm : 'Off'} /AP << /N << /${nm} ${ap} 0 R /Off ${ap} 0 R >> >>`);
      });
      num = add(`<< ${common.replace(/ \/Opt \[.*\]/, '')} /Kids [${ws.map((w) => `${w} 0 R`).join(' ')}] >>`);
      ws.forEach((w) => { objs[w - 1] = objs[w - 1].replace(/ >>$/, ` /Parent ${num} 0 R >>`); });
    } else if (type === 'checkbox') {
      const ap = add('<< /Type /XObject /Subtype /Form /BBox [0 0 10 10] /Length 0 >>', Buffer.alloc(0));
      num = widget(rect, ` /AS /${f.checked ? 'Yes' : 'Off'} /AP << /N << /Yes ${ap} 0 R /Off ${ap} 0 R >> >> ${common}`);
    } else num = widget(rect, ` ${common}`);
    if (f.parents?.length) kidsOf(node(f.parents)).push(num); else top.push(num);
  }
  for (const [n, list] of kids) objs[n - 1] = objs[n - 1].replace('/Kids []', `/Kids [${list.map((k) => `${k} 0 R`).join(' ')}]`);
  pageNos.forEach((pn, i) => { objs[pn - 1] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >>${(annots.get(i + 1) ?? []).length ? ` /Annots [${(annots.get(i + 1) as number[]).map((a) => `${a} 0 R`).join(' ')}]` : ''} >>`; });
  objs[1] = `<< /Type /Pages /Count ${pageCount} /Kids [${pageNos.map((n) => `${n} 0 R`).join(' ')}] >>`;
  let xfa = '';
  if (o.xfa) {
    const t = add(`<< /Length ${Buffer.byteLength(o.xfa.template)} >>`, Buffer.from(o.xfa.template));
    const dsb = o.flate ? deflateSync(Buffer.from(o.xfa.datasets)) : Buffer.from(o.xfa.datasets);
    const ds = add(`<< /Length ${dsb.length}${o.flate ? ' /Filter /FlateDecode' : ''} >>`, dsb);
    xfa = ` /XFA [(template) ${t} 0 R (datasets) ${ds} 0 R]`;
  }
  objs[0] = `<< /Type /Catalog /Pages 2 0 R${o.noForm ? '' : ` /AcroForm << /Fields [${top.map((n) => `${n} 0 R`).join(' ')}]${xfa} >>`} >>`;
  objs[2] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  const parts: Buffer[] = [Buffer.from('%PDF-1.7\n', 'latin1')];
  objs.forEach((d, i) => {
    const s = streams.get(i + 1);
    parts.push(Buffer.from(`${i + 1} 0 obj\n${d}\n`, 'latin1'));
    if (s) parts.push(Buffer.from('stream\n', 'latin1'), s, Buffer.from('\nendstream\n', 'latin1'));
    parts.push(Buffer.from('endobj\n', 'latin1'));
  });
  parts.push(Buffer.from(`trailer\n<< /Root 1 0 R /Size ${objs.length + 1} >>\n%%EOF\n`, 'latin1'));
  return Buffer.concat(parts);
}
