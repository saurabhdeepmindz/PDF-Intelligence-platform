/**
 * @file    node-operations.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the operations on the tree: add, remove, restore, move, merge and split keep the links to the source page, renumber the numbered sections and say which sections changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-003
 * @ac       AC-REV-10, AC-REV-11, AC-REV-12, AC-REV-13, AC-REV-14
 * @contract API-REV-04
 * @subtask  ST-REV01-003-BE-05
 */




import type { ReviewNode } from './draft';
import { applyOperation } from './node-operations';

const BOX = (n: number) => ({ page: n, bbox: { x: n, y: n, width: 10, height: 10 } });
let k = 0;
const node = (id: string, parentId: string | null, level: number, number: string | null, title: string, text = `Text of ${title}`): ReviewNode => ({ id, parentId, level, order: ++k, number, title, text, source: BOX(k), confidence: 0.9, needsReview: false, reason: null, original: { number, title, text }, edited: false, removed: false });
const tree = (): ReviewNode[] => { k = 0; return [node('a', null, 1, '1.', 'Fees'), node('a1', 'a', 2, '1.1', 'Late'), node('a2', 'a', 2, '1.2', 'Early'), node('b', null, 1, '2.', 'Terms'), node('c', null, 1, '3.', 'Law')]; };
const list = (nodes: readonly ReviewNode[]) => nodes.map((n) => `${n.removed ? '-' : ''}${n.number ?? '_'} ${n.title}`);
const code = (f: () => unknown): string => { try { f(); return 'OK'; } catch (e) { return (e as Error).message; } };
const op = (o: Record<string, unknown>) => ({ baseRevision: 1, ...o }) as never;

describe('applyOperation (US-REV01-003)', () => {
  it('adds a section in the place asked for, numbers a numbered one and leaves an unnumbered one unnumbered (AC-REV-10, AC-REV-13)', () => {
    const r = applyOperation(tree(), op({ operation: 'add', title: 'Payment', parentId: null, afterId: 'a' }));
    expect(list(r.nodes)).toEqual(['1. Fees', '1.1 Late', '1.2 Early', '_ Payment', '2. Terms', '3. Law']);
    expect(r.nodes.map((n) => n.order)).toEqual([1, 2, 3, 4, 5, 6]);
    const added = r.nodes.find((n) => n.id === 'n1')!;
    expect(added).toMatchObject({ added: true, edited: true, source: null, parentId: null, level: 1, original: { title: null, text: '' } });
    expect(r.primary).toBe('n1');
    expect(r.changed.sort()).toEqual(['b', 'c', 'n1']);
  });
  it('adds as the first or last child and numbers a numbered new section', () => {
    expect(list(applyOperation(tree(), op({ operation: 'add', title: 'Intro', parentId: 'a', afterId: null, number: '1.9' })).nodes)).toEqual(['1. Fees', '1.1 Intro', '1.2 Late', '1.3 Early', '2. Terms', '3. Law']);
    expect(list(applyOperation(tree(), op({ operation: 'add', title: 'End', parentId: 'a' })).nodes).slice(0, 4)).toEqual(['1. Fees', '1.1 Late', '1.2 Early', '_ End']);
  });
  it('removes a section with everything under it and renumbers the rest (AC-REV-10, AC-REV-13)', () => {
    const r = applyOperation(tree(), op({ operation: 'remove', nodeId: 'a' }));
    expect(list(r.nodes)).toEqual(['-1. Fees', '-1.1 Late', '-1.2 Early', '1. Terms', '2. Law']);
    expect(r.nodes.filter((n) => n.removed).every((n) => n.removedWith === 'a')).toBe(true);
    expect(code(() => applyOperation(r.nodes, op({ operation: 'remove', nodeId: 'a1' })))).toBe('VALIDATION_FAILED');
  });
  it('restores a removed section until it is approved, with what went with it (AC-REV-12)', () => {
    const removed = applyOperation(tree(), op({ operation: 'remove', nodeId: 'a' })).nodes;
    const back = applyOperation(removed, op({ operation: 'restore', nodeId: 'a' }));
    expect(list(back.nodes)).toEqual(['1. Fees', '1.1 Late', '1.2 Early', '2. Terms', '3. Law']);
    expect(back.nodes.every((n) => !n.removed && !n.removedWith)).toBe(true);
    expect(code(() => applyOperation(removed, op({ operation: 'restore', nodeId: 'a1' })))).toBe('VALIDATION_FAILED');
    expect(code(() => applyOperation(tree(), op({ operation: 'restore', nodeId: 'a' })))).toBe('VALIDATION_FAILED');
  });
  it('moves a section with its children to another place and renumbers (AC-REV-10, AC-REV-13)', () => {
    const r = applyOperation(tree(), op({ operation: 'move', nodeId: 'a', afterId: 'b' }));
    expect(list(r.nodes)).toEqual(['1. Terms', '2. Fees', '2.1 Late', '2.2 Early', '3. Law']);
    const under = applyOperation(tree(), op({ operation: 'move', nodeId: 'c', parentId: 'a', afterId: null }));
    expect(list(under.nodes)).toEqual(['1. Fees', '1.1 Law', '1.2 Late', '1.3 Early', '2. Terms']);
    expect(under.nodes.find((n) => n.id === 'c')).toMatchObject({ level: 2, parentId: 'a' });
  });
  it('refuses a move under itself, under a removed section or after a section of another parent', () => {
    expect(code(() => applyOperation(tree(), op({ operation: 'move', nodeId: 'a', parentId: 'a1' })))).toBe('VALIDATION_FAILED');
    expect(code(() => applyOperation(tree(), op({ operation: 'move', nodeId: 'c', parentId: 'a', afterId: 'b' })))).toBe('VALIDATION_FAILED');
    const removed = applyOperation(tree(), op({ operation: 'remove', nodeId: 'b' })).nodes;
    expect(code(() => applyOperation(removed, op({ operation: 'move', nodeId: 'c', parentId: 'b' })))).toBe('VALIDATION_FAILED');
    expect(code(() => applyOperation(tree(), op({ operation: 'move', nodeId: 'zz' })))).toBe('NODE_NOT_FOUND');
  });
  it('merges two sections of the same parent and keeps the link to both source pages (AC-REV-11, AC-REV-14)', () => {
    const before = tree();
    const r = applyOperation(before, op({ operation: 'merge', nodeId: 'a2', intoId: 'a1' }));
    const into = r.nodes.find((n) => n.id === 'a1')!;
    expect(into.text).toBe('Text of Late\nText of Early');
    expect(into.source).toEqual(before[1].source);
    expect(into.extraSources).toEqual([before[2].source]);
    expect(into.edited).toBe(true);
    expect(r.nodes.find((n) => n.id === 'a2')).toMatchObject({ removed: true, removedWith: 'merge:a1' });
    expect(list(r.nodes)).toEqual(['1. Fees', '1.1 Late', '-1.2 Early', '2. Terms', '3. Law']);
    expect(r.primary).toBe('a1');
  });
  it('moves the children of a merged section to the section it joined, and refuses a merge across parents (AC-REV-11)', () => {
    const r = applyOperation(tree(), op({ operation: 'merge', nodeId: 'a', intoId: 'b' }));
    expect(r.nodes.filter((n) => n.parentId === 'b').map((n) => n.id)).toEqual(['a1', 'a2']);
    expect(list(r.nodes)).toEqual(['-1. Fees', '1. Terms', '1.1 Late', '1.2 Early', '2. Law']);
    expect(code(() => applyOperation(tree(), op({ operation: 'merge', nodeId: 'a1', intoId: 'b' })))).toBe('VALIDATION_FAILED');
    expect(code(() => applyOperation(tree(), op({ operation: 'merge', nodeId: 'a', intoId: 'a' })))).toBe('VALIDATION_FAILED');
  });
  it('splits a section in two at a place in its text and keeps the link to the source page (AC-REV-11, AC-REV-14)', () => {
    const before = tree();
    const r = applyOperation(before, op({ operation: 'split', nodeId: 'a1', at: 7, title: 'Second half' }));
    expect(r.nodes.find((n) => n.id === 'a1')).toMatchObject({ text: 'Text of', edited: true, source: before[1].source });
    const part = r.nodes.find((n) => n.id === 'n1')!;
    expect(part).toMatchObject({ title: 'Second half', text: 'Late', parentId: 'a', added: true, source: before[1].source, number: null });
    expect(list(r.nodes)).toEqual(['1. Fees', '1.1 Late', '_ Second half', '1.2 Early', '2. Terms', '3. Law']);
  });
  it('refuses a split outside the text and a split of a removed section', () => {
    expect(code(() => applyOperation(tree(), op({ operation: 'split', nodeId: 'a1', at: 500, title: 'x' })))).toBe('VALIDATION_FAILED');
    expect(code(() => applyOperation(tree(), op({ operation: 'split', nodeId: 'a1', at: 12, title: 'x' })))).toBe('VALIDATION_FAILED');
    const removed = applyOperation(tree(), op({ operation: 'remove', nodeId: 'a1' })).nodes;
    expect(code(() => applyOperation(removed, op({ operation: 'split', nodeId: 'a1', at: 3, title: 'x' })))).toBe('VALIDATION_FAILED');
  });
  it('leaves unnumbered sections alone and counts only numbered ones in a mixed list', () => {
    k = 0;
    const mixed = [node('x', null, 1, null, 'Preface'), node('y', null, 1, '1', 'One'), node('z', null, 1, '2', 'Two')];
    const r = applyOperation(mixed, op({ operation: 'remove', nodeId: 'y' }));
    expect(list(r.nodes)).toEqual(['_ Preface', '-1 One', '1 Two']);
  });
  it('does not change the nodes it was given', () => {
    const before = tree();
    const snapshot = JSON.stringify(before);
    applyOperation(before, op({ operation: 'merge', nodeId: 'a2', intoId: 'a1' }));
    applyOperation(before, op({ operation: 'add', title: 'x' }));
    expect(JSON.stringify(before)).toBe(snapshot);
  });
});
