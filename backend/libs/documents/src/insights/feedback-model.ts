/**
 * @file    feedback-model.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The model of the feedback analysis. In plain words: the port a model stands behind, and a stand-in that reads the mood of a comment from a word list and groups comments by the word they share most.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/feedback-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-009
 * @ac       AC-INS-37, AC-INS-38
 * @contract API-CNT-13
 * @subtask  ST-INS01-009-BE-03
 */


export type Mood = 'positive' | 'neutral' | 'negative';
export interface FeedbackInput { comments: ReadonlyArray<{ id: string; text: string }>; maxThemes: number }
export interface FeedbackReading { moods: Array<{ id: string; mood: Mood; score: number }>; themes: Array<{ label: string; commentIds: string[] }> }
/** The model behind the gateway. Anything that reads the mood and the themes of comments can stand in. Score is from -1 (negative) to 1 (positive). */
export interface FeedbackModelPort { readonly id: string; analyse(input: FeedbackInput): Promise<FeedbackReading> }

const GOOD = new Set('good great excellent clear helpful useful easy fast quick accurate thorough complete clean happy love like liked well best better perfect simple smooth readable'.split(' '));
const BAD = new Set('bad poor wrong unclear confusing confused slow late missing error errors broken hard difficult unhappy hate dislike worst worse incomplete vague misleading ambiguous inconsistent outdated lacking problem problems issue issues'.split(' '));
const NEGATE = new Set(['not', 'no', 'never', 'hardly', "isn't", "wasn't", "don't", "doesn't", "didn't", 'without']);
const STOP = new Set('the and for that this with from have has had was were are been will would could should about into than then they them their there its it is of to in on at by an as be or but also very more most some any can not no document section page text'.split(' '));
const tokens = (t: string): string[] => t.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];
const stem = (w: string): string => (w.length > 4 && w.endsWith('es') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);
const topics = (t: string): string[] => [...new Set(tokens(t).filter((w) => w.length >= 4 && !STOP.has(w) && !GOOD.has(w) && !BAD.has(w) && !NEGATE.has(w)).map(stem))];

function mood(text: string): { mood: Mood; score: number } {
  const ts = tokens(text);
  let s = 0;
  ts.forEach((w, i) => {
    const v = GOOD.has(w) ? 1 : BAD.has(w) ? -1 : 0;
    if (v !== 0) s += NEGATE.has(ts[i - 1] ?? '') || NEGATE.has(ts[i - 2] ?? '') ? -v : v;
  });
  const score = Math.round(Math.max(-1, Math.min(1, s / 2)) * 100) / 100;
  return { mood: score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral', score };
}

/** A stand-in for the model of the gateway: the mood comes from a short word list (with a not before the word turning it round) and a theme is a word that at least two comments share, the word most of the remaining comments share making each next theme. Comments with no shared word go to the theme other. */
export class StandInFeedbackModel implements FeedbackModelPort {
  readonly id = 'stand-in-feedback-1';
  async analyse(input: FeedbackInput): Promise<FeedbackReading> {
    const per = input.comments.map((c) => ({ id: c.id, topics: topics(c.text) }));
    const groups = new Map<string, string[]>();
    let left = per;
    while (groups.size < input.maxThemes) {   // the word most comments of those left share makes the next theme
      const df = new Map<string, number>();
      for (const p of left) for (const t of p.topics) df.set(t, (df.get(t) ?? 0) + 1);
      const top = [...df.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
      if (!top) break;
      groups.set(top[0], left.filter((p) => p.topics.includes(top[0])).map((p) => p.id));
      left = left.filter((p) => !p.topics.includes(top[0]));
    }
    if (left.length > 0) groups.set('other', left.map((p) => p.id));
    const order = [...groups.keys()];
    return { moods: input.comments.map((c) => ({ id: c.id, ...mood(c.text) })), themes: order.map((t) => ({ label: t, commentIds: groups.get(t)! })) };
  }
}
