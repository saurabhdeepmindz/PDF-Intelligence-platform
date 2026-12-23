/**
 * @file    extraction-correction-request.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the body of a correction of a table, a form field or a pair.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-008
 * @ac       AC-REV-34, AC-REV-35, AC-REV-36, AC-SEC-REV-02
 * @contract API-REV-05
 * @subtask  ST-REV01-008-BE-05
 */



import { correctionRequest } from './extraction-correction-request';

describe('correctionRequest', () => {
  it('reads the changes of a table: cells, rows and columns, sorted and without repeats', () => {
    expect(correctionRequest({ base_revision: 2, cells: [{ row: 2, column: 1, text: 'Plums' }], delete_rows: [3, 1, 3], delete_columns: [2] }, 'table')).toEqual({ baseRevision: 2, cells: [{ row: 2, column: 1, text: 'Plums' }], deleteRows: [1, 3], deleteColumns: [2] });
  });
  it('reads the label and the value of a field and of a pair', () => {
    expect(correctionRequest({ base_revision: 1, label: ' Name ', value: null }, 'field')).toEqual({ baseRevision: 1, label: 'Name', value: null });
    expect(correctionRequest({ base_revision: 1, value: '' }, 'pair')).toEqual({ baseRevision: 1, value: '' });
  });
  it.each([
    [undefined, 'table', 'body'], [{}, 'table', 'base_revision'], [{ base_revision: 1 }, 'table', 'body'], [{ base_revision: 1, label: 'x' }, 'table', 'label'], [{ base_revision: 1, cells: [{ row: 1, column: 1, text: 'x' }], tenant_id: 'x' }, 'table', 'tenant_id'],
    [{ base_revision: 1, cells: [] }, 'table', 'cells'], [{ base_revision: 1, cells: [{ row: 0, column: 1, text: 'x' }] }, 'table', 'cells'], [{ base_revision: 1, cells: [{ row: 1, column: 1 }] }, 'table', 'cells'], [{ base_revision: 1, cells: [{ row: 1, column: 1, text: 'x', extra: 1 }] }, 'table', 'cells'],
    [{ base_revision: 1, cells: [{ row: 1, column: 1, text: 'a\u0000' }] }, 'table', 'cells'], [{ base_revision: 1, cells: Array.from({ length: 501 }, () => ({ row: 1, column: 1, text: 'x' })) }, 'table', 'cells'],
    [{ base_revision: 1, delete_rows: [] }, 'table', 'delete_rows'], [{ base_revision: 1, delete_rows: [0] }, 'table', 'delete_rows'], [{ base_revision: 1, delete_columns: ['a'] }, 'table', 'delete_columns'], [{ base_revision: 1, delete_rows: Array.from({ length: 101 }, (_, i) => i + 1) }, 'table', 'delete_rows'],
    [{ base_revision: 1, cells: [{ row: 1, column: 1, text: 'x' }] }, 'field', 'cells'], [{ base_revision: 1, label: '' }, 'field', 'label'], [{ base_revision: 1, label: 'x'.repeat(201) }, 'pair', 'label'], [{ base_revision: 1, value: 5 }, 'field', 'value'], [{ base_revision: 1, value: 'x'.repeat(10001) }, 'field', 'value'], [{ base_revision: 1, value: null }, 'pair', 'value'],
  ])('refuses %j for a %s', (body, kind, field) => { expect(correctionRequest(body, kind as 'table' | 'field' | 'pair')).toEqual([{ field, problem: expect.any(String) }]); });
});
