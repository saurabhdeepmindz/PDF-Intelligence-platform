/**
 * @file    feedback-analytics.service.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The analysis of the feedback received on a document. In plain words: reads the comments sent with the call, gives the mood of each, groups them into themes with a count and a few examples, and ties each comment and theme to the part of the document it refers to.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/services/feedback-analytics.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-009
 * @ac       AC-INS-36, AC-INS-37, AC-INS-38, AC-INS-39, AC-INS-40
 * @contract API-CNT-13
 * @subtask  ST-INS01-009-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { BoundingBox } from '../extraction/content-model';
import { feedbackRequest } from '../insights/feedback-request';
import type { FeedbackModelPort, Mood } from '../insights/feedback-model';
import { tally } from '../insights/grounding';
import type { Grounding } from '../insights/grounding';
import { refusing } from './content-refusal';
import type { LayoutAnalysisService } from './layout-analysis.service';
import type { StructuredOutputService } from './structured-output.service';

const MOODS: Mood[] = ['positive', 'neutral', 'negative'];
export interface Where { page: number | null; sectionId: string | null; blockId: string | null; bbox: BoundingBox | null }
export interface CommentReading extends Where { id: string; mood: Mood; score: number }
export interface Theme { label: string; count: number; moods: Record<Mood, number>; examples: Array<{ id: string; text: string }>; commentIds: string[]; refersTo: Where[] }
export interface FeedbackAnalysis { documentId: string; version: number; total: number; summary: string; sentiment: { counts: Record<Mood, number>; overall: Mood; average: number }; themes: Theme[]; comments: CommentReading[]; note: string | null; grounding: Grounding; generatedBy: 'ai'; model: string; generatedAt: Date }
const zero = (): Record<Mood, number> => ({ positive: 0, neutral: 0, negative: 0 });

/**
 * FeedbackAnalyticsService
 * Holds the business rules of the story.
 * In plain words: summarises and groups the feedback of one document, only the comments sent for that document of the caller's own tenant.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-009; contract API-CNT-13
 * @story    US-INS01-009
 * @contract API-CNT-13
 * @ac       AC-INS-36, AC-INS-37, AC-INS-38, AC-INS-39, AC-INS-40
 * @owasp   A01 AC-SEC-INS-01
 * @owasp   A03 AC-SEC-INS-02
 * @owasp   A09 AC-SEC-INS-04
 */
export class FeedbackAnalyticsService {
  constructor(
    private readonly model: FeedbackModelPort,
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly structure: Pick<StructuredOutputService, 'getContentStructure'>,
    private readonly audit: AuditPort,
  ) {}

  /** @contract API-CNT-13 @ac AC-INS-36, AC-INS-37, AC-INS-38, AC-INS-39, AC-INS-40 */
  async analyseFeedback(caller: Caller, params: unknown, input: unknown): Promise<FeedbackAnalysis> {
    const l = await this.layout.getContentLayout(caller, params, {});   // access, tenant, validation of the path and a readable file are checked here: only the document of the caller's tenant is reached
    return refusing(this.audit, caller, async () => {
      const q = feedbackRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      const doc = (await this.structure.getContentStructure(caller, params, {})).document;
      const blocks = new Map(doc.sections.flatMap((s) => s.blocks.map((b) => [b.blockId, { b, section: s.sectionId }] as const)));
      const unknown = q.comments.findIndex((c) => c.blockId !== null && !blocks.has(c.blockId));
      if (unknown >= 0) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: `comments[${unknown}].block_id`, problem: 'this block is not part of the document' }] });
      const byId = new Map(q.comments.map((c) => [c.id, c]));
      const where = (id: string): Where => {
        const c = byId.get(id)!;
        const w = c.blockId ? blocks.get(c.blockId) : undefined;
        return w ? { page: w.b.page, sectionId: w.section, blockId: w.b.blockId, bbox: w.b.bbox } : { page: c.page, sectionId: null, blockId: null, bbox: null };
      };
      const base = { documentId: l.documentId, version: l.version, generatedBy: 'ai' as const, model: this.model.id, generatedAt: new Date() };
      let result: FeedbackAnalysis;
      try {
        const r = await this.model.analyse({ comments: q.comments.map((c) => ({ id: c.id, text: c.text })), maxThemes: q.themes });
        const mood = new Map(r.moods.filter((m) => byId.has(m.id) && MOODS.includes(m.mood) && Number.isFinite(m.score)).map((m) => [m.id, { mood: m.mood, score: Math.max(-1, Math.min(1, m.score)) }] as const));
        const used = new Set<string>();
        const themes: Theme[] = r.themes.flatMap((t) => {
          const ids = [...new Set(t.commentIds)].filter((id) => byId.has(id) && !used.has(id));
          ids.forEach((id) => used.add(id));
          if (ids.length === 0 || typeof t.label !== 'string' || !t.label.trim()) return [];
          const moods = zero();
          for (const id of ids) moods[mood.get(id)?.mood ?? 'neutral'] += 1;
          const refs = new Map(ids.map((id) => [JSON.stringify(where(id)), where(id)] as const));
          return [{ label: t.label.trim(), count: ids.length, moods, examples: ids.slice(0, q.examples).map((id) => ({ id, text: byId.get(id)!.text })), commentIds: ids, refersTo: [...refs.values()].filter((w) => w.blockId !== null || w.page !== null) }];
        }).sort((a, b) => b.count - a.count).slice(0, q.themes);
        const comments: CommentReading[] = q.comments.map((c) => ({ id: c.id, ...(mood.get(c.id) ?? { mood: 'neutral' as Mood, score: 0 }), ...where(c.id) }));
        const counts = zero();
        for (const c of comments) counts[c.mood] += 1;
        const average = Math.round((comments.reduce((a, c) => a + c.score, 0) / comments.length) * 100) / 100;
        const overall: Mood = average > 0.1 ? 'positive' : average < -0.1 ? 'negative' : 'neutral';
        const main = themes.filter((t) => t.label !== 'other')[0];
        const covered = q.comments.filter((c) => used.has(c.id)).length;
        result = { ...base, total: comments.length, summary: `${comments.length} comments: ${counts.positive} positive, ${counts.neutral} neutral and ${counts.negative} negative${main ? `; the most common theme is "${main.label}" with ${main.count} comments` : ''}`, sentiment: { counts, overall, average }, themes, comments, note: covered < q.comments.length ? 'some comments were not placed in a theme by the model' : null, grounding: tally(r.moods.length + r.themes.reduce((a, t) => a + t.commentIds.length, 0), mood.size + used.size) };
      } catch (e) {
        result = { ...base, total: q.comments.length, summary: 'the feedback could not be analysed', sentiment: { counts: zero(), overall: 'neutral', average: 0 }, themes: [], comments: [], note: `the model could not analyse the feedback: ${(e as Error).message || 'it failed'}`, grounding: { checked: 0, dropped: 0 } };
      }
      await this.audit.write({ actorId: caller.userId, action: 'document.feedback_analysed', tenantId: caller.tenantId, result: 'success', targetId: l.documentId, detail: { operation: 'feedback', model: this.model.id, comments: q.comments.length, themes: result.themes.length, negative: result.sentiment.counts.negative } });
      return result;
    });
  }
}
