/**
 * @file    zip-builder.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Builds a ZIP file in memory for the unit tests.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-002
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @subtask  ST-ING01-002-BE-01
 */


import { deflateRawSync } from 'node:zlib';

export interface Item { name: string; data: Buffer; method?: 0 | 8; flags?: number; lie?: number }
/** Builds a ZIP in memory (test helper). `lie` makes the declared size smaller than the real one. */
export function zipOf(items: Item[]): Buffer {
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const it of items) {
    const method = it.method ?? 8;
    const body = method === 8 ? deflateRawSync(it.data) : it.data;
    const name = Buffer.from(it.name);
    const usize = it.lie ?? it.data.length;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(it.flags ?? 0, 6); local.writeUInt16LE(method, 8);
    local.writeUInt32LE(body.length, 18); local.writeUInt32LE(usize, 22); local.writeUInt16LE(name.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(it.flags ?? 0, 8); central.writeUInt16LE(method, 10);
    central.writeUInt32LE(body.length, 20); central.writeUInt32LE(usize, 24); central.writeUInt16LE(name.length, 28); central.writeUInt32LE(offset, 42);
    locals.push(local, name, body);
    centrals.push(central, name);
    offset += 30 + name.length + body.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(items.length, 8); end.writeUInt16LE(items.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}
