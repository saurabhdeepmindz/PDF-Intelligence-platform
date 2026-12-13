/**
 * @file    file-inspector.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security tests of the file inspector. In plain words: an uploaded file is judged by its content, a stored file that changed is refused, a changed audit entry is detected, input is read only as plain data, and a call from outside must carry a good, fresh, unrepeated signature.
 *
 * @tc       TC-PLT00-002-S04, TC-PLT00-005-S13, S14, S15, S16
 * @story    US-PLT00-005
 * @ac       AC-SEC-PLT-16, 44, 45, 46, 47
 * @contract none
 * @subtask  ST-PLT00-005-BE-05
 */
import { createHash, createHmac } from 'node:crypto';
import { FileInspector } from './file-inspector';

const PDF = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n');
const RULES = { maxBytes: 1_000, allowed: ['pdf'] as const };

describe('FileInspector', () => {
  const f = new FileInspector();

  // In plain words: a file with the wrong content, too big, an unsafe name or damaged is refused; a good one gets a safe name and a checksum.
  it('TC-PLT00-002-S04 accepts a good PDF by its content and gives a safe stored name and a checksum', () => {
    const r = f.inspect({ name: 'Invoice 2026.pdf', bytes: PDF }, RULES);
    expect(r).toMatchObject({ type: 'pdf', sha256: createHash('sha256').update(PDF).digest('hex') });
    expect(r.safeName).toMatch(/^[a-z0-9-]+\.pdf$/);
  });
  it('TC-PLT00-002-S04 refuses wrong content under a PDF name, a big file, an unsafe name, and a damaged file', () => {
    expect(() => f.inspect({ name: 'a.pdf', bytes: Buffer.from('MZ\x90\x00 not a pdf') }, RULES)).toThrow('FILE_REFUSED: WRONG_TYPE');
    expect(() => f.inspect({ name: 'a.pdf', bytes: Buffer.concat([PDF, Buffer.alloc(2_000)]) }, RULES)).toThrow('FILE_REFUSED: TOO_LARGE');
    expect(() => f.inspect({ name: '../../etc/passwd.pdf', bytes: PDF }, RULES)).toThrow('FILE_REFUSED: UNSAFE_NAME');
    expect(() => f.inspect({ name: 'a\0.pdf', bytes: PDF }, RULES)).toThrow('FILE_REFUSED: UNSAFE_NAME');
    expect(() => f.inspect({ name: 'a.pdf', bytes: Buffer.from('%PDF-1.7\n1 0 obj\n') }, RULES)).toThrow('FILE_REFUSED: DAMAGED');
    expect(() => f.inspect({ name: 'a.pdf', bytes: Buffer.alloc(0) }, RULES)).toThrow('FILE_REFUSED: WRONG_TYPE');
  });
  it('TC-PLT00-002-S04 stores outside the web path, under the tenant, with no input in the folder part', () => {
    expect(f.storagePath('/var/data/files', 't1', 'abc-123.pdf')).toBe('/var/data/files/t1/abc-123.pdf');
    expect(() => f.storagePath('/var/data/files', '../t2', 'a.pdf')).toThrow('STORAGE_PATH_REFUSED');
    expect(() => f.storagePath('/var/data/files', 't1', '../a.pdf')).toThrow('STORAGE_PATH_REFUSED');
    expect(() => f.storagePath('/srv/app/public/files', 't1', 'a.pdf')).toThrow('STORAGE_PATH_REFUSED');
  });

  // In plain words: a stored file is checked against its checksum on every read; a changed file is refused.
  it('TC-PLT00-005-S13 refuses a stored file whose checksum no longer matches', () => {
    const sum = f.checksum(PDF);
    expect(() => f.verifyChecksum(PDF, sum)).not.toThrow();
    const changed = Buffer.from(PDF); changed[10] ^= 1;
    expect(() => f.verifyChecksum(changed, sum)).toThrow('CHECKSUM_MISMATCH');
  });

  // In plain words: a past audit entry that is changed or removed is detected by the chain.
  it('TC-PLT00-005-S14 detects a changed, a removed and a reordered audit entry', () => {
    const rows: Array<Record<string, unknown>> = [];
    let prev = 'genesis';
    for (let i = 0; i < 4; i += 1) {
      const entry = { actorId: 'u1', action: `a${i}`, tenantId: 't1', result: 'success', at: i };
      const hash = createHash('sha256').update(prev).update(f.canonicalJson(entry)).digest('hex');
      rows.push({ ...entry, prevHash: prev, hash });
      prev = hash;
    }
    expect(f.verifyChain(rows as never)).toBe(-1);
    const changed = rows.map((r) => ({ ...r })); changed[1].result = 'failure';
    expect(f.verifyChain(changed as never)).toBe(1);
    expect(f.verifyChain([rows[0], rows[2], rows[3]] as never)).toBe(1);
    expect(f.verifyChain([rows[1], rows[0], rows[2], rows[3]] as never)).toBe(0);
  });

  // In plain words: input read back into objects is plain data only, with a schema; no code or type comes from the input.
  it('TC-PLT00-005-S15 reads only plain JSON that matches its schema and refuses prototype tricks', () => {
    const schema = { id: 'string', count: 'number', live: 'boolean' } as const;
    expect(f.parsePlain('{"id":"a","count":2,"live":true}', schema)).toEqual({ id: 'a', count: 2, live: true });
    expect(() => f.parsePlain('{"id":"a","count":"2","live":true}', schema)).toThrow('PLAIN_DATA_REFUSED');
    expect(() => f.parsePlain('{"id":"a","count":2,"live":true,"extra":1}', schema)).toThrow('PLAIN_DATA_REFUSED');
    expect(() => f.parsePlain('{"id":"a","__proto__":{"x":1},"count":2,"live":true}', schema)).toThrow('PLAIN_DATA_REFUSED');
    expect(() => f.parsePlain('!!python/object:os.system', schema)).toThrow('PLAIN_DATA_REFUSED');
    expect(() => f.parsePlain('[1,2]', schema)).toThrow('PLAIN_DATA_REFUSED');
  });

  // In plain words: a call from outside must have a good signature, be fresh, and not be a repeat.
  it('TC-PLT00-005-S16 accepts a signed fresh call once and refuses a bad signature, an old call and a repeat', async () => {
    const seen = new Set<string>();
    const store = { firstSeen: async (n: string) => (seen.has(n) ? false : (seen.add(n), true)) };
    const now = 1_000_000;
    const sign = (ts: number, body: string) => createHmac('sha256', 'whsec-test').update(`${ts}.${body}`).digest('hex');
    const call = (over: Partial<{ ts: number; body: string; sig: string; nonce: string }> = {}) => {
      const ts = over.ts ?? now; const body = over.body ?? '{"e":1}';
      return f.verifyInbound({ body, timestamp: ts, signature: over.sig ?? sign(ts, body), nonce: over.nonce ?? 'n1' }, { secret: 'whsec-test', toleranceSeconds: 300, now: () => now * 1000 }, store);
    };
    await expect(call()).resolves.toBeUndefined();
    await expect(call()).rejects.toThrow('INBOUND_REPEAT');
    await expect(call({ nonce: 'n2', sig: 'deadbeef' })).rejects.toThrow('INBOUND_SIGNATURE_BAD');
    await expect(call({ nonce: 'n3', body: '{"e":2}', sig: sign(now, '{"e":1}') })).rejects.toThrow('INBOUND_SIGNATURE_BAD');
    await expect(call({ nonce: 'n4', ts: now - 301, sig: sign(now - 301, '{"e":1}') })).rejects.toThrow('INBOUND_STALE');
  });
});
