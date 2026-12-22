/**
 * @file    embedding.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The meaning model of the search. In plain words: the port a model stands behind to turn text into numbers that are close when the meaning is close, and a stand-in that groups words of the same meaning.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/documents/src/search/embedding.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-002
 * @ac       AC-SRC-06, AC-SRC-08
 * @contract API-SRC-01
 * @subtask  ST-SRC01-002-BE-01
 */


import { words } from './fulltext';

/** The model behind the gateway that turns a text into a list of numbers; texts of the same meaning give lists that point the same way. Anything that does this, including a model that runs offline in the customer's own environment, can stand in. */
export interface EmbeddingModelPort { readonly id: string; embed(texts: readonly string[]): Promise<number[][]> }

const DIMENSIONS = 1024;
const CONCEPTS: Record<string, string[]> = {
  pay: ['pay', 'payment', 'paid', 'fee', 'remuneration', 'salary', 'wage', 'compensation', 'price', 'cost', 'charge', 'invoice', 'reimburse', 'remit'],
  end: ['terminate', 'termination', 'cancel', 'cancellation', 'end', 'expire', 'expiry', 'dissolve', 'discontinue'],
  agreement: ['agreement', 'contract', 'deal', 'accord', 'covenant', 'arrangement'],
  deliver: ['deliver', 'delivery', 'supply', 'ship', 'shipment', 'dispatch', 'transport'],
  notice: ['notice', 'notification', 'inform', 'announce', 'notify', 'communicate'],
  breach: ['breach', 'violation', 'default', 'infringe', 'infringement', 'violate'],
  secret: ['confidential', 'secret', 'private', 'nondisclosure', 'nda', 'undisclosed'],
  penalty: ['penalty', 'fine', 'interest', 'surcharge', 'forfeit', 'sanction'],
  liable: ['liability', 'liable', 'responsible', 'responsibility', 'accountable', 'accountability'],
  warranty: ['warranty', 'guarantee', 'assurance', 'warrant'],
  late: ['late', 'overdue', 'delay', 'delayed', 'tardy', 'postpone'],
  worker: ['employee', 'worker', 'staff', 'personnel', 'employ', 'hire'],
};
const OF = new Map(Object.entries(CONCEPTS).flatMap(([c, ws]) => ws.flatMap((w) => words(w).map((x) => [x.term, c] as const))));
const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % DIMENSIONS; };

/** A stand-in for the model of the gateway: every word counts as itself (lightly) and as the group of words of the same meaning (strongly), and the counts are spread over 1024 numbers and brought to length 1. It knows a short list of groups; a real model replaces it through the gateway without a change of the contract. */
export class StandInEmbeddingModel implements EmbeddingModelPort {
  readonly id = 'stand-in-embedding-1';
  async embed(texts: readonly string[]): Promise<number[][]> {
    return texts.map((t) => {
      const v = new Array<number>(DIMENSIONS).fill(0);
      for (const w of words(t)) { v[hash(`w:${w.term}`)] += 0.5; const c = OF.get(w.term); if (c) v[hash(`c:${c}`)] += 1; }
      const n = Math.sqrt(v.reduce((a, x) => a + x * x, 0));
      return n === 0 ? v : v.map((x) => x / n);
    });
  }
}

/** How close two lists of numbers point (from 0 to 1 for the lists of this model). */
export const similarity = (a: readonly number[], b: readonly number[]): number => a.reduce((s, x, i) => s + x * (b[i] ?? 0), 0);
