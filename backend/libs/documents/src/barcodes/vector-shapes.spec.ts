/**
 * @file    vector-shapes.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the drawn code finder. In plain words: which rectangles count (dark fills only, moved and scaled, not rotated, not boxes), and how they are grouped.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/barcodes/vector-shapes.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23
 * @contract API-CNT-04
 * @subtask  ST-RCH01-006-BE-05
 */


import { barsOps } from '../testing/barcode-encoders';
import { darkRects, readDrawn } from './vector-shapes';
import { buildImagePdf } from '../testing/image-pdf-builder';

describe('darkRects (US-RCH01-006)', () => {
  it('takes only dark filled rectangles, follows scaling and moving, and leaves out rotation and big boxes (AC-RCH-23)', () => {
    const r = darkRects('0 g 10 10 2 5 re f 1 g 20 10 2 5 re f 0 0 0 rg 30 10 2 5 re f* q 2 0 0 2 100 100 cm 0 g 1 1 3 3 re f Q 0.7 0.7 -0.7 0.7 0 0 cm 5 5 5 5 re f 0 0 400 20 re f');
    expect(r).toEqual([[10, 10, 12, 15], [30, 10, 32, 15], [102, 102, 108, 108]]);
  });
  it('does not fill a path that is only stroked or cleared, and ignores text that looks like drawing', () => {
    expect(darkRects('0 g 10 10 2 5 re S 10 10 2 5 re n 20 20 2 5 re f (1 1 1 1 re f)')).toEqual([[20, 20, 22, 25]]);
  });
});

describe('readDrawn (US-RCH01-006)', () => {
  it('groups the bars of one code, and leaves a few lone rectangles alone', () => {
    const pdf = buildImagePdf([{ ops: [...barsOps('1010101010101010101010101010101', 72, 500, 1, 30), '0 g 400 700 5 5 re f 420 700 5 5 re f'] }]);
    const d = readDrawn(pdf);
    expect(d).toHaveLength(1);
    expect(d[0]).toMatchObject({ page: 1, bbox: { x: 72, y: 262, width: 31, height: 30 } });
    expect(d[0].raw.width).toBeGreaterThan(31 * 3);
  });
});
