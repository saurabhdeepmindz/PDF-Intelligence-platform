/**
 * @file    tenant-settings-rules.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the settings field rules. In plain words: these tests prove which settings are accepted, that hostile or wrong values are refused with the field named, and that nothing unknown gets in.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-TEN01-006
 * @subtask  ST-TEN01-006-BE-04
@tc       TC-TEN01-006-S01 to S05, J01, P01
 * @ac       AC-TEN-07, AC-SEC-PADM-05-01 to AC-SEC-PADM-05-05
 * @contract API-TEN-04, API-TEN-09, API-TEN-10, API-TEN-18
 */

import { RequestValidator } from '@pdf/security';
import { checkSettingsPatch, PLATFORM_DEFAULTS } from './tenant-settings-rules';

const v = new RequestValidator();
const fieldsOf = (input: unknown, withName = false): string[] => {
  try { checkSettingsPatch(v, input, withName); return []; } catch (e) { return (e as { fields: { field: string }[] }).fields.map((f) => f.field); }
};

describe('checkSettingsPatch', () => {
  it('accepts a full valid change and keeps the values', () => {
    const p = checkSettingsPatch(v, { enabled_modules: ['documents', 'ai'], max_console_users: 20, product_name: "Alpha Hospital's Reader", main_colour: '#112233', time_zone: 'Asia/Kolkata', restore_window_days: 45 }, false);
    expect(p.values).toMatchObject({ enabled_modules: ['documents', 'ai'], max_console_users: 20, main_colour: '#112233', restore_window_days: 45 });
    expect(p.reset).toEqual([]);
  });
  it('accepts a reset list and a name only when the call allows a name', () => {
    expect(checkSettingsPatch(v, { reset: ['product_name'] }, false).reset).toEqual(['product_name']);
    expect(checkSettingsPatch(v, { name: 'Beta Clinic' }, true).name).toBe('Beta Clinic');
    expect(fieldsOf({ name: 'Beta Clinic' }, false)).toEqual(['name']);
  });
  it('refuses an empty change, a body that is not an object and unknown fields', () => {
    expect(fieldsOf({})).toEqual(['(body)']);
    expect(fieldsOf([])).toEqual(['(body)']);
    expect(fieldsOf({ plan_id: 'x', tenant_id: 'y' })).toEqual(expect.arrayContaining(['plan_id', 'tenant_id']));
  });
  it('S03: quotes, comment marks, separators and script are refused, not stored', () => {
    expect(fieldsOf({ product_name: "x'; DROP TABLE tenants;--" })).toEqual(['product_name']);
    // nosemgrep: javascript.lang.security.audit.unknown-value-with-script-tag.unknown-value-with-script-tag -- hostile-input test data, never rendered
    expect(fieldsOf({ product_name: '<script>alert(1)</script>' })).toEqual(['product_name']);
    expect(fieldsOf({ main_colour: 'red; background:url(x)' })).toEqual(['main_colour']);
    expect(fieldsOf({ time_zone: '../../etc/passwd' })).toEqual(['time_zone']);
  });
  it('refuses values outside the allowed range or type, naming every field', () => {
    expect(fieldsOf({ max_console_users: 0, document_retention_years: 11, restore_window_days: 91, audit_retention_years: 1.5 }).sort())
      .toEqual(['audit_retention_years', 'document_retention_years', 'max_console_users', 'restore_window_days']);
    expect(fieldsOf({ max_console_users: '20' })).toEqual(['max_console_users']);
  });
  it('refuses an unknown time zone, an unknown or repeated module and a bad reset list', () => {
    expect(fieldsOf({ time_zone: 'Mars/Olympus' })).toEqual(['time_zone']);
    expect(fieldsOf({ enabled_modules: ['documents', 'telepathy'] })).toEqual(['enabled_modules']);
    expect(fieldsOf({ enabled_modules: ['ai', 'ai'] })).toEqual(['enabled_modules']);
    expect(fieldsOf({ enabled_modules: [] })).toEqual(['enabled_modules']);
    expect(fieldsOf({ reset: ['nothing'] })).toEqual(['reset']);
    expect(fieldsOf({ reset: ['product_name'], product_name: 'Alpha' })).toEqual(['product_name']);
  });
  it('the private models setting is a yes or no value', () => {
    expect(checkSettingsPatch(v, { ai_private_models_only: true }, false).values).toEqual({ ai_private_models_only: true });
    expect(fieldsOf({ ai_private_models_only: 'yes' })).toEqual(['ai_private_models_only']);
  });
  it('the reuse period of AI results is a whole number of hours from 0 to 720', () => {
    expect(checkSettingsPatch(v, { ai_cache_hours: 0 }, false).values).toEqual({ ai_cache_hours: 0 });
    expect(checkSettingsPatch(v, { ai_cache_hours: 720 }, false).values).toEqual({ ai_cache_hours: 720 });
    for (const bad of [-1, 721, 1.5, '5']) expect(fieldsOf({ ai_cache_hours: bad })).toEqual(['ai_cache_hours']);
  });

  it('US-GEN01-005: the setting that allows drafts to be re-assembled is a true or false value, off by default', () => {
    expect(checkSettingsPatch(v, { allow_draft_assembly: true }, false).values).toMatchObject({ allow_draft_assembly: true });
    expect(fieldsOf({ allow_draft_assembly: 'yes' })).toEqual(['allow_draft_assembly']);
    expect(PLATFORM_DEFAULTS.allow_draft_assembly).toBe(false);
    expect(checkSettingsPatch(v, { require_redaction_review: false }, false).values).toMatchObject({ require_redaction_review: false });
    expect(fieldsOf({ require_redaction_review: 'no' })).toEqual(['require_redaction_review']);
    expect(PLATFORM_DEFAULTS.require_redaction_review).toBe(true);
  });
  it('US-PUB01-005: viewer theme fields are checked (colour shape, font list, https logo link)', () => {
    expect(checkSettingsPatch(v, { viewer_text_colour: '#102030', viewer_background_colour: '#FFFFFF', viewer_font: 'serif', viewer_logo_url: 'https://cdn.example.org/logo.png' }, false).values).toMatchObject({ viewer_font: 'serif' });
    expect(fieldsOf({ viewer_text_colour: 'red' })).toEqual(['viewer_text_colour']);
    expect(fieldsOf({ viewer_background_colour: '#FFF' })).toEqual(['viewer_background_colour']);
    expect(fieldsOf({ viewer_font: 'comic' })).toEqual(['viewer_font']);
    for (const bad of ['http://a.example.org/l.png', 'javascript:alert(1)', 'https://a.example.org/"onload=x', 'https://a b.example.org/l.png', 'https://' + 'a'.repeat(500)]) expect(fieldsOf({ viewer_logo_url: bad })).toEqual(['viewer_logo_url']);
  });
});
