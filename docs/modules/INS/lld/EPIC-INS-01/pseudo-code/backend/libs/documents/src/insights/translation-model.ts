/**
 * @file    translation-model.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The model of the translation. In plain words: the question put to the model (the pieces of text and the language wanted) and a stand-in that swaps the common words of three languages; the real model of the gateway replaces it without a change elsewhere.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/translation-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-006
 * @ac       AC-INS-24, AC-INS-25, AC-INS-26
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-006-BE-03
 */


/** One piece of text to translate: a title or a block, with the identifier to find it again. */
export interface TranslationUnit { id: string; text: string }
export interface TranslationInput { target: string; units: readonly TranslationUnit[] }
export interface TranslationReading { units: TranslationUnit[]; confidence: number }
/** The model behind the gateway. `languages` are the languages it translates into. Anything that answers this question can stand in, including a model installed offline. */
export interface TranslationModelPort { readonly id: string; readonly languages: readonly string[]; translate(input: TranslationInput): Promise<TranslationReading> }

const GLOSSARY: Record<string, Record<string, string>> = {
  es: { the: 'el', and: 'y', of: 'de', to: 'a', in: 'en', shall: 'deberá', agreement: 'acuerdo', party: 'parte', parties: 'partes', payment: 'pago', invoice: 'factura', date: 'fecha', days: 'días', notice: 'aviso', goods: 'bienes', supplier: 'proveedor', buyer: 'comprador', total: 'total', amount: 'importe', paid: 'pagado', order: 'pedido', delivery: 'entrega', terms: 'términos', conditions: 'condiciones', contract: 'contrato', written: 'escrito', either: 'cualquiera', may: 'puede', terminate: 'terminar', with: 'con', within: 'dentro', is: 'es', due: 'vencido', customer: 'cliente' },
  fr: { the: 'le', and: 'et', of: 'de', to: 'à', in: 'dans', shall: 'doit', agreement: 'accord', party: 'partie', parties: 'parties', payment: 'paiement', invoice: 'facture', date: 'date', days: 'jours', notice: 'préavis', goods: 'marchandises', supplier: 'fournisseur', buyer: 'acheteur', total: 'total', amount: 'montant', paid: 'payé', order: 'commande', delivery: 'livraison', terms: 'conditions', conditions: 'conditions', contract: 'contrat', written: 'écrit', either: 'chaque', may: 'peut', terminate: 'résilier', with: 'avec', within: 'dans un délai de', is: 'est', due: 'dû', customer: 'client' },
  de: { the: 'die', and: 'und', of: 'von', to: 'zu', in: 'in', shall: 'muss', agreement: 'Vereinbarung', party: 'Partei', parties: 'Parteien', payment: 'Zahlung', invoice: 'Rechnung', date: 'Datum', days: 'Tage', notice: 'Kündigung', goods: 'Waren', supplier: 'Lieferant', buyer: 'Käufer', total: 'Summe', amount: 'Betrag', paid: 'bezahlt', order: 'Bestellung', delivery: 'Lieferung', terms: 'Bedingungen', conditions: 'Bedingungen', contract: 'Vertrag', written: 'schriftlich', either: 'jede', may: 'kann', terminate: 'kündigen', with: 'mit', within: 'innerhalb', is: 'ist', due: 'fällig', customer: 'Kunde' },
};

const swap = (text: string, g: Record<string, string>): { text: string; words: number; known: number } => {
  let words = 0, known = 0;
  const out = text.replace(/\p{L}+/gu, (w) => {
    words += 1;
    const t = g[w.toLowerCase()];
    if (!t) return w;
    known += 1;
    return w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase() ? t[0].toUpperCase() + t.slice(1) : t;
  });
  return { text: out, words, known };
};

/** A stand-in for the model of the gateway: it swaps the common words of Spanish, French and German and keeps every other word, number and sign as written. Its confidence is low by design. */
export class StandInTranslator implements TranslationModelPort {
  readonly id = 'stand-in-translator-1';
  readonly languages = Object.keys(GLOSSARY);
  async translate(input: TranslationInput): Promise<TranslationReading> {
    const g = GLOSSARY[input.target.split('-')[0]];
    if (!g) throw new Error(`no translation into ${input.target}`);
    let words = 0, known = 0;
    const units = input.units.map((u) => { const r = swap(u.text, g); words += r.words; known += r.known; return { id: u.id, text: r.text }; });
    return { units, confidence: Math.round((words === 0 ? 0 : 0.2 + 0.5 * (known / words)) * 100) / 100 };
  }
}
