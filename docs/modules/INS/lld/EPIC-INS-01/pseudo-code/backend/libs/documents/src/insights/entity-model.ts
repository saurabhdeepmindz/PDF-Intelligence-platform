/**
 * @file    entity-model.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Entities. In plain words: the kinds of entity, the port of the model that finds them, and a stand-in that finds them with rules (dates, amounts, identifiers, names, organisations, addresses and clauses) until a real model is connected through the gateway.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/entity-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-003
 * @ac       AC-INS-10, AC-INS-11, AC-INS-12, AC-INS-13
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-003-BE-02
 */


export const ENTITY_KINDS = ['person', 'organisation', 'date', 'amount', 'address', 'identifier', 'clause'] as const;
export type EntityKind = (typeof ENTITY_KINDS)[number];
/** A piece of the document the model reads: one block with its page. */
export interface EntityPassage { id: string; page: number; text: string }
export interface EntityInput { passages: readonly EntityPassage[]; kinds: readonly EntityKind[] }
/** One entity found: its kind, its text as written, where it stands in the block (start and end of the characters), a normal form (an ISO date, an amount with its currency, a name without its title) and a confidence from 0 to 1. */
export interface FoundEntity { kind: EntityKind; text: string; passageId: string; start: number; end: number; normalized: string; confidence: number }
export interface EntityReading { entities: FoundEntity[] }
/** The model behind the gateway. Anything that answers this question can stand in, including a model installed offline. */
export interface EntityModelPort { readonly id: string; extract(input: EntityInput): Promise<EntityReading> }

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MON = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const CUR = '(?:₹|Rs\\.?|INR|\\$|USD|EUR|€|£|GBP)';
const ORG_END = '(?:Ltd\\.?|Limited|Pvt\\.?(?:\\s+Ltd\\.?)?|Private Limited|Inc\\.?|LLP|LLC|Corp\\.?|Corporation|Company|Co\\.|Bank|University|Trust|Foundation|Association|Society|Institute|Technologies|Solutions|Services)';
const STREET = '(?:Road|Rd|Street|St|Lane|Avenue|Ave|Nagar|Marg|Colony|Sector|Floor|Block)';
const LEGAL = /\b(shall|must|agrees?|hereby|indemnif\w*|terminat\w*|liabilit\w*|governing law|confidential\w*|warrant\w*)\b/gi;
interface Rule { kind: EntityKind; re: RegExp; take?: number; confidence: number; normal: (m: RegExpExecArray) => string | null }
export const iso = (y: number, m: number, d: number): string | null => { const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` : null; };
export const year = (y: string): number => (y.length === 2 ? 2000 + Number(y) : Number(y));
export const monthOf = (s: string): number => MONTHS.indexOf(s.slice(0, 3).toLowerCase()) + 1;
const money = (m: RegExpExecArray): string => { const cur = /₹|rs|inr|rupee/i.test(m[0]) ? 'INR' : /\$|usd|dollar/i.test(m[0]) ? 'USD' : /€|eur/i.test(m[0]) ? 'EUR' : /£|gbp/i.test(m[0]) ? 'GBP' : ''; const n = (/\d[\d,]*(?:\.\d+)?/.exec(m[0]) as RegExpExecArray)[0].replace(/,/g, ''); const k = /crore/i.test(m[0]) ? 1e7 : /lakh/i.test(m[0]) ? 1e5 : /billion|bn/i.test(m[0]) ? 1e9 : /million/i.test(m[0]) ? 1e6 : /thousand/i.test(m[0]) ? 1e3 : 1; return `${cur} ${Number(n) * k}`.trim(); };

const RULES: Rule[] = [
  { kind: 'identifier', re: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, confidence: 0.95, normal: (m) => m[0].toLowerCase() },
  { kind: 'identifier', re: /\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/g, confidence: 0.9, normal: (m) => m[0] },
  { kind: 'identifier', re: /\b[A-Z]{5}\d{4}[A-Z]\b/g, confidence: 0.9, normal: (m) => m[0] },
  { kind: 'identifier', re: /\b(?:invoice|reference|ref|order|account|policy|contract|customer|employee)\s*(?:no\.?|number|id|#)?\s*[:#-]?\s*([A-Z0-9][A-Z0-9\-/]*\d[A-Z0-9\-/]*)/gi, take: 1, confidence: 0.75, normal: (m) => m[1].toUpperCase() },
  { kind: 'date', re: /\b(\d{4})-(\d{2})-(\d{2})\b/g, confidence: 0.95, normal: (m) => iso(+m[1], +m[2], +m[3]) },
  { kind: 'date', re: /\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})\b/g, confidence: 0.7, normal: (m) => iso(year(m[3]), +m[2], +m[1]) },
  { kind: 'date', re: new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+${MON}\\.?,?\\s+(\\d{4})\\b`, 'gi'), confidence: 0.9, normal: (m) => iso(+m[3], monthOf(m[2]), +m[1]) },
  { kind: 'date', re: new RegExp(`\\b${MON}\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b`, 'gi'), confidence: 0.9, normal: (m) => iso(+m[3], monthOf(m[1]), +m[2]) },
  { kind: 'amount', re: new RegExp(`${CUR}\\s?\\d[\\d,]*(?:\\.\\d+)?(?:\\s?(?:crore|lakh|million|billion|thousand)\\b)?`, 'gi'), confidence: 0.9, normal: (m) => money(m) },
  { kind: 'amount', re: /\b\d[\d,]*(?:\.\d+)?\s?(?:rupees|dollars|euros|USD|INR|EUR)\b/gi, confidence: 0.85, normal: (m) => money(m) },
  { kind: 'address', re: new RegExp(`(?:\\b\\d{1,4}[A-Za-z]?[,\\s]+)?[A-Z][\\w.'-]*(?:\\s+[A-Z][\\w.'-]*){0,4}\\s+${STREET}\\b(?:[,\\s]+[A-Z][\\w.'-]*){0,4}(?:[,\\s-]+\\d{6}\\b)?`, 'g'), confidence: 0.7, normal: (m) => m[0].toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() },
  { kind: 'organisation', re: new RegExp(`\\b(?:[A-Z][\\w&.'-]*\\s+){1,4}${ORG_END}(?!\\w)`, 'g'), confidence: 0.8, normal: (m) => m[0].trim().replace(/\.$/, '') },
  { kind: 'person', re: /\b(?:Mr|Mrs|Ms|Miss|Dr|Prof|Shri|Smt|Sri)\.?\s+([A-Z][a-z]+(?:\s+[A-Z]\.)?(?:\s+[A-Z][a-z]+){0,2})/g, take: 1, confidence: 0.85, normal: (m) => m[1] },
  { kind: 'person', re: /\b(?:[Ss]igned by|[Pp]repared by|[Aa]pproved by|countersigned by)\s+((?:[A-Z]\.\s*)?[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/g, take: 1, confidence: 0.7, normal: (m) => m[1] },
  { kind: 'person', re: /\b(?:Bill to|Name|Customer|Signed by|Prepared by|Approved by|Author|Attention|Attn|Contact|Applicant|Employee|Tenant|Landlord|Buyer|Seller)\s*[:-]\s*([A-Z][a-z]+(?:\s+[A-Z]\.|\s+[A-Z][a-z]+){1,3})/g, take: 1, confidence: 0.7, normal: (m) => m[1] },
];
const RANK: Record<string, number> = { identifier: 0, date: 1, amount: 2, address: 3, organisation: 4, person: 5 };
const overlaps = (a: FoundEntity, b: FoundEntity): boolean => a.passageId === b.passageId && a.start < b.end && b.start < a.end;

/** A stand-in for the model of the gateway: patterns for each kind, a clause being a block with the words of a legal obligation. Its confidence is lower than a model's by design. */
export class StandInEntityExtractor implements EntityModelPort {
  readonly id = 'stand-in-entities-1';
  async extract(input: EntityInput): Promise<EntityReading> {
    const want = new Set<EntityKind>(input.kinds), found: FoundEntity[] = [];
    for (const p of input.passages) {
      const mine: FoundEntity[] = [];
      for (const r of RULES.filter((x) => want.has(x.kind))) {
        for (const m of p.text.matchAll(new RegExp(r.re.source, r.re.flags))) {
          const text = (r.take ? m[r.take] : m[0]).replace(r.kind === 'organisation' ? /\.$/ : /$^/, ''), normalized = r.normal(m as RegExpExecArray);
          if (!text || normalized === null) continue;
          const start = (m.index ?? 0) + (r.take ? m[0].indexOf(text) : 0);
          mine.push({ kind: r.kind, text, passageId: p.id, start, end: start + text.length, normalized, confidence: r.confidence });
        }
      }
      mine.sort((a, b) => RANK[a.kind] - RANK[b.kind] || b.confidence - a.confidence || a.start - b.start);
      const kept: FoundEntity[] = [];
      for (const e of mine) if (!kept.some((k) => overlaps(k, e))) kept.push(e);
      found.push(...kept.sort((a, b) => a.start - b.start));
      const legal = (p.text.match(LEGAL) ?? []).length;
      if (want.has('clause') && legal > 0 && (legal >= 2 || /^(?:clause\s+)?\d+(?:\.\d+)*[.)]?\s+\S/i.test(p.text))) found.push({ kind: 'clause', text: p.text.slice(0, 400), passageId: p.id, start: 0, end: Math.min(p.text.length, 400), normalized: p.text.toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 400), confidence: /^(?:clause\s+)?\d/i.test(p.text) ? 0.75 : 0.6 });
    }
    return { entities: found };
  }
}
