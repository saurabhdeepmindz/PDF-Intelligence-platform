"""sh_13.py - WF-13 Pipelines and Profiles, shared by both IAs. make() reads the role from hfx.IA['code'].
PADM: edits the ready-made pipelines (new platform version); sees a tenant's own pipelines read only with the tenant picker (P-D4).
TADM: ready-made pipelines are read only (View, Copy); My pipelines editable; routing rules testable (T-G13)."""
from hfkit import *
from hfx import *
import hfkit

STEPS = [('Validate', 'Checks the file type and size', True), ('Read text', 'Reads the text layer', True), ('Text recognition', 'Reads scanned pages', True),
         ('Structure', 'Finds headings and sections', True), ('AI structuring', 'Adds meaning with an AI model', False), ('Review', 'Low confidence goes to a person', True), ('Publish', 'Makes the document visible', True)]


def steps_table(ids, editable, rows=None, with_opts=True):
    """Static list of steps (read only)."""
    out = []
    for n, (name, what, on) in enumerate(rows or STEPS, 1):
        out.append(['<span class="mono">%d</span>' % n, f'<b>{name}</b><div class="muted">{what}</div>', st('On', 'b-success') if on else st('Off', 'b-neutral'),
                    ''])
    return tbl(['num:No.', 'Step', 'Status', 'act:'], out)


def make():
    code = hfkit.IA['code']
    P = code == 'PADM'
    ready_rows = [
        ('Extract only', 'Validate, Read text, Text recognition, Publish', '4', 'v3' if P else 'v3 (platform)', 'Reads the text of a file and publishes it'),
        ('Extract and AI structure', 'Validate, Read text, Text recognition, Structure, AI structuring, Publish', '6', 'v2' if P else 'v2 (platform)', 'Adds structure and meaning with an AI model'),
        ('Scan to published', 'Validate, Read text, Text recognition, Structure, Review, Publish', '6', 'v4' if P else 'v4 (platform)', 'For scanned paper: reads, structures, reviews, publishes')]
    rr = []
    for n, s, c, v, w in ready_rows:
        if P:
            act = go('Edit', 'edit-ready', 'btn-neutral', 'edit') + opn('Versions', 'vrD', 'btn-neutral', 'clock')
        else:
            act = go('View', 'view-ready', 'btn-neutral', 'eye') + opn('Copy', 'cpM', 'btn-neutral', 'file')
        rr.append(['<b>%s</b><div class="muted">%s</div>' % (n, w), s, 'num:' + c, v, act])
    rr = [[r[0], r[1], r[2].replace('num:', ''), r[3], r[4]] for r in rr]
    ready_note = (ro('a tenant cannot change a ready-made pipeline; it works on a copy') if not P else
                  '<div class="note-box" style="margin-bottom:16px"><b>Platform version</b>Each change to a ready-made pipeline becomes a new platform version. Tenants copy the version current at the time and keep their copy.</div>')
    ready = (ready_note if not P else ready_note) + card('Ready-made pipelines', tbl(['Pipeline', 'Steps', 'num:Steps', 'Version', 'act:Actions'], rr),
        'The three pipelines every tenant can start from' + ('' if P else '. Read only for the tenant administrator'), pad=False) + \
        assume('Ready-made pipelines at the start: Extract only, Extract and AI structure, Scan to published.', ['P-D16', 'CQ-08'])

    # ---- editor (tenant: editable; platform: read only for the picked tenant)
    if P:
        picker_html = picker(['KCHSL (first tenant)', 'Deepmindz Demo', 'Riverside Societies Federation', 'Hillview Co-operative'], 'tp', 'KCHSL (first tenant)', 'Viewing tenant',
                             'One tenant at a time. ' + dec('P-D4'))
        editor_top = picker_html + ro("a tenant's own pipelines are changed by the tenant administrator") + '<div style="height:12px"></div>'
        actions_ed = ''
    else:
        editor_top = ''
    ed_head = ('<div class="row-flex" style="justify-content:space-between;gap:12px;margin-bottom:12px"><div><b id="pnm">KCHSL scan intake</b> <span class="badge b-neutral" id="pver">Version 3</span> '
               '<span class="badge b-warning" id="unsaved" hidden>Unsaved changes</span></div>')
    if not P:
        ed_head += ('<div class="row-flex">' + opn('Versions', 'vrD', 'btn-neutral', 'clock') + opn('New pipeline', 'npM', 'btn-neutral', 'plus') +
                    '<button class="btn btn-neutral sm" type="button" id="addStep">' + ic('plus') + 'Add a step</button></div>')
    ed_head += '</div>'
    ed_table = ('<div id="invBox" hidden class="rb">' + alert('danger', 'This pipeline cannot be saved', 'Publish must be the last step. Steps that cannot work together are refused with the reason, so a document is never published before it was reviewed. Move Publish below Review and save again.', 'alertC') + '</div>'
                + '<div class="table-wrap"><table class="tbl"><thead><tr><th class="num">No.</th><th>Step</th><th>Status</th><th class="act">' + ('' if P else 'Actions') + '</th></tr></thead><tbody id="stp"></tbody></table></div>')
    ed_foot = '' if P else ('<div class="tbl-foot"><span>Changes are saved as a new version (FR-136.4).</span><span class="row-flex">' +
                            '<button class="btn btn-neutral sm" type="button" id="discard">Discard changes</button><button class="btn btn-primary sm" type="button" id="saveV">Save as new version</button></span></div>')
    editor = \
        editor_top + card('My pipelines' if not P else 'Pipelines of the tenant', ed_head + ed_table + ed_foot, 'Switch steps on or off, reorder them and set their options')
    editor += assume('Tenants copy a ready-made pipeline and change the copy; a pipeline whose steps cannot work together is refused with the reason (W19).', ['P-D16']) if not P else \
        assume('The platform administrator sees one tenant at a time with the tenant picker and cannot change the tenant\'s own pipelines.', ['P-D4'])

    # ---- routing rules
    rules = [('Confidence below 80%', 'Send to review', 'On'), ('Document type is Invoice', 'Use Extract and AI structure', 'On'), ('Pages more than 200', 'Run at night (off-peak)', 'Off')]
    rrows = [[f'<b>{c}</b>', a, st(s, 'b-success' if s == 'On' else 'b-neutral'),
              ('' if P else opn('Test', 'rtM', 'btn-neutral', 'checkC') + opn('Edit', 'ruM', 'btn-neutral', 'edit'))] for c, a, s in rules]
    routing = (picker(['KCHSL (first tenant)', 'Deepmindz Demo', 'Riverside Societies Federation', 'Hillview Co-operative'], 'tp2', 'KCHSL (first tenant)', 'Viewing tenant', 'One tenant at a time. ' + dec('P-D4')) + ro("routing rules are set by the tenant administrator") + '<div style="height:12px"></div>' if P else '') + \
        card('Routing rules', tbl(['When', 'Then', 'Status', 'act:' + ('' if P else 'Actions')], rrows), 'A condition and an action. Low confidence goes to review (FR-141.2)' + ('' if P else '. Test a rule before you use it'),
             right=('' if P else opn('New rule', 'ruM', 'btn-primary', 'plus')), pad=False)

    # ---- empty
    empty_v = empty('No pipelines of your own yet', 'Copy a ready-made pipeline or start a new one. Documents use the Scan to published pipeline until you choose another.', 'swap',
                    (go('See the ready-made pipelines', 'ready', 'btn-neutral') + (opn('New pipeline', 'npM', 'btn-primary', 'plus') if not P else ''))) if not P else \
        picker(['Riverside Societies Federation', 'KCHSL (first tenant)'], 'tp3', 'Riverside Societies Federation', 'Viewing tenant', '') + empty('This tenant has no pipelines of its own', 'It uses the ready-made pipelines until it makes a copy.', 'swap')
    empty_v = card('', empty_v)

    # ---- platform edit of a ready-made pipeline / tenant read-only view
    if P:
        edit_ready = card('Edit: Scan to published', '<div class="row-flex" style="justify-content:space-between;margin-bottom:12px"><div><b>Scan to published</b> <span class="badge b-neutral">Platform version 4</span> <span class="badge b-warning" id="eun" hidden>Unsaved changes</span></div>' +
                          '<div class="row-flex">' + go('Back to the list', 'ready', 'btn-neutral') + '</div></div>' + '<div id="invBoxE" hidden class="rb">' + alert('danger', 'This pipeline cannot be saved', 'Publish must be the last step. Move Publish below Review and save again.', 'alertC') + '</div>' + '<div class="table-wrap"><table class="tbl"><thead><tr><th class="num">No.</th><th>Step</th><th>Status</th><th class="act">Actions</th></tr></thead><tbody id="stpE"></tbody></table></div>' +
                          '<div class="tbl-foot"><span>Saving makes platform version 5. Tenants keep the copy they made.</span><span class="row-flex"><button class="btn btn-neutral sm" type="button" id="dE">Discard changes</button><button class="btn btn-primary sm" type="button" id="sE">Save as new platform version</button></span></div>',
                          'Platform administrator only')
    else:
        edit_ready = card('Scan to published', '<div class="row-flex" style="justify-content:space-between;margin-bottom:12px"><div><b>Scan to published</b> <span class="badge b-neutral">Platform version 4</span></div><div class="row-flex">' +
                          go('Back to the list', 'ready', 'btn-neutral') + opn('Copy', 'cpM', 'btn-primary', 'file') + '</div></div>' + ro('ready-made pipelines are platform owned') +
                          steps_table('v', False, [s for s in STEPS if s[0] != 'AI structuring']), 'Read only for the tenant administrator')

    # ---- views
    vs = dict(ready=ready, editor=editor, routing=routing, empty=empty_v)
    vs['edit' if P else 'view'] = edit_ready
    susp = '' if P else suspended_banner()
    main = crumbs('Processing', 'Pipelines and Profiles') + head('Pipelines and Profiles', 'Choose a ready-made pipeline, copy and edit it, and set the rules that route documents. Each change becomes a new version.',
        '') + susp + subtabs(('ready', 'Ready-made'), ('editor', 'My pipelines' if not P else 'My pipelines (per tenant)'), ('routing', 'Routing rules')) + views(**vs)

    # ---- dialogs
    modals = drawer('vrD', 'Versions of the pipeline', '<p class="muted" style="margin:0 0 12px">Each change makes a new version. ' + ('The current version is marked.' if not P else 'Platform versions of Scan to published.') + '</p>' +
        stepper([('cur', 'Version 4 (current)', '03 Dec 2026, ' + ('Anil Kapoor' if P else 'Meera Shah') + ': Review step added'), ('done', 'Version 3', '14 Nov 2026: Text recognition set to the offline engine'),
                 ('done', 'Version 2', '02 Nov 2026: Structure step options changed'), ('done', 'Version 1', '20 Oct 2026: first version')]),
        '<button class="btn btn-primary" type="button" data-close="vrD">Close</button>')
    modals += modal('soM', 'Options of the step: Text recognition', '<form id="fSo" novalidate class="stack">' + fld('so1', 'Engine', 'Offline engine', False, 'One cloud engine only where the tenant allows it (P-D26)', 'select', ['Offline engine', 'Cloud engine (where allowed)']) +
        fld('so2', 'Languages', 'English', True, '', 'input') + fld('so3', 'Minimum confidence (%)', '80', True, 'Below this a document goes to review', 'input') + '</form>',
        '<button class="btn btn-neutral" type="button" data-close="soM">Cancel</button><button class="btn btn-primary" type="button" id="soGo">Keep options</button>')
    if not P:
        modals += modal('cpM', 'Copy a ready-made pipeline', '<form id="fCp" novalidate class="stack">' + fld('cpn', 'Name of your copy', 'Scan to published (copy)', True, 'Required and unique among your pipelines', 'input') +
                        '<p class="muted" style="margin:0">The copy starts as platform version 4 of Scan to published and opens under My pipelines.</p></form>',
                        '<button class="btn btn-neutral" type="button" data-close="cpM">Cancel</button><button class="btn btn-primary" type="button" id="cpGo">Copy and open</button>')
        modals += modal('npM', 'New pipeline', '<form id="fNp" novalidate class="stack">' + fld('npn', 'Name', '', True, 'Required and unique', 'input') +
                        fld('nps', 'Start from', 'Blank', False, '', 'select', ['Blank', 'Extract only', 'Extract and AI structure', 'Scan to published']) + '</form>',
                        '<button class="btn btn-neutral" type="button" data-close="npM">Cancel</button><button class="btn btn-primary" type="button" id="npGo">Create</button>')
        modals += modal('ruM', 'Routing rule', '<form id="fRu" novalidate class="stack">' + fld('ruc', 'When', 'Confidence below 80%', True, '', 'input') + fld('rua', 'Then', 'Send to review', False, '', 'select', ['Send to review', 'Use another pipeline', 'Run at night (off-peak)']) + '</form>',
                        '<button class="btn btn-neutral" type="button" data-close="ruM">Cancel</button><button class="btn btn-primary" type="button" id="ruGo">Save rule</button>')
        modals += modal('rtM', 'Test a rule', '<p class="muted" style="margin:0 0 8px">Rule: Confidence below 80% then Send to review.</p>' + '<form id="fRt" novalidate>' + fld('rtv', 'Sample confidence (%)', '72', True, 'A number from 0 to 100', 'input') + '</form>' +
                        '<div id="rtR" class="note-box" hidden></div>',
                        '<button class="btn btn-neutral" type="button" data-close="rtM">Close</button><button class="btn btn-primary" type="button" id="rtGo">Test</button>')

    # ---- script
    js = PTABS_JS + r"""
var P = %s, ORDER = %s;
function renderSteps(tb, ed) {
  var el = $(tb); if (!el) return;
  el.innerHTML = ORDER.map(function (s, i) {
    var cell = '';
    if (ed) cell = '<button type="button" class="btn btn-neutral sm" data-up="' + i + '" aria-label="Move up">' + HF.icon('chevL', 'sm') + '</button> <button type="button" class="btn btn-neutral sm" data-down="' + i + '" aria-label="Move down">' + HF.icon('chevR', 'sm') + '</button> '
      + '<button type="button" class="btn btn-neutral sm" data-opt="' + i + '">Options</button>';
    var sw = ed ? '<label class="switch"><input type="checkbox" data-tg="' + i + '"' + (s.on ? ' checked' : '') + ' aria-label="' + s.n + ' on"><span class="track"></span></label>' : (s.on ? '<span class="badge b-success">On</span>' : '<span class="badge b-neutral">Off</span>');
    return '<tr><td class="num"><span class="mono">' + (i + 1) + '</span></td><td><b>' + s.n + '</b><div class="muted">' + s.w + '</div></td><td>' + sw + '</td><td class="act">' + cell + '</td></tr>';
  }).join('');
}
function mark(tb, id) { var u = $(id); if (u) u.hidden = false; }
function bind(tb, ed, un) {
  var el = $(tb); if (!el || !ed) return;
  el.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var u = b.getAttribute('data-up'), d = b.getAttribute('data-down'), o = b.getAttribute('data-opt');
    if (u !== null && +u > 0) { var i = +u, t = ORDER[i]; ORDER[i] = ORDER[i - 1]; ORDER[i - 1] = t; mark(tb, un); renderAll(); }
    else if (d !== null && +d < ORDER.length - 1) { var j = +d, t2 = ORDER[j]; ORDER[j] = ORDER[j + 1]; ORDER[j + 1] = t2; mark(tb, un); renderAll(); }
    else if (o !== null) A.open('soM');
  });
  el.addEventListener('change', function (e) { var t = e.target.getAttribute('data-tg'); if (t !== null) { ORDER[+t].on = e.target.checked; mark(tb, un); } });
}
var BASE = JSON.stringify(ORDER);
function renderAll() { renderSteps('stp', !P); renderSteps('stpE', P); }
function checkOrder() { var on = ORDER.filter(function (s) { return s.on; }); return on[on.length - 1].n === 'Publish'; }
function setInvalid(v) { ['invBox', 'invBoxE'].forEach(function (i) { var b = $(i); if (b) b.hidden = !v; }); }
function reset() { ORDER = JSON.parse(BASE); renderAll(); var u = $('unsaved'); if (u) u.hidden = true; var e = $('eun'); if (e) e.hidden = true; setInvalid(false); }
bind('stp', !P, 'unsaved'); bind('stpE', P, 'eun'); renderAll();
if ($('addStep')) $('addStep').onclick = function () { A.toast('info', 'Add a step', 'A platform step or a custom step registered through the published contract.'); mark('stp', 'unsaved'); };
if ($('discard')) $('discard').onclick = function () { reset(); A.toast('info', 'Changes discarded', 'The pipeline is back to version 3.'); };
if ($('saveV')) $('saveV').onclick = function () { if (!checkOrder()) { setInvalid(true); return; } setInvalid(false); $('unsaved').hidden = true; $('pver').textContent = 'Version 4'; A.toast('success', 'Saved as version 4', 'New documents use it from now on.'); };
if ($('dE')) $('dE').onclick = function () { reset(); };
if ($('sE')) $('sE').onclick = function () { if (!checkOrder()) { setInvalid(true); return; } setInvalid(false); $('eun').hidden = true; A.toast('success', 'Saved as platform version 5', 'The change is recorded in the audit trail.'); };
if ($('soGo')) $('soGo').onclick = function () { if (!A.validate($('fSo'))) return; A.close('soM'); A.toast('info', 'Options kept', 'Save as a new version to apply them.'); var u = $('unsaved') || $('eun'); if (u) u.hidden = false; };
if ($('cpGo')) $('cpGo').onclick = function () { if (!A.validate($('fCp'))) return; A.close('cpM'); A.toast('success', 'Copied as ' + $('cpn').value, 'It is open under My pipelines.'); HF.state('editor'); };
if ($('npGo')) $('npGo').onclick = function () { if (!A.validate($('fNp'))) return; A.close('npM'); A.toast('success', 'Pipeline ' + $('npn').value + ' created', 'Add steps and save it as version 1.'); };
if ($('ruGo')) $('ruGo').onclick = function () { if (!A.validate($('fRu'))) return; A.close('ruM'); A.toast('success', 'Rule saved', 'Test it before you use it.'); };
if ($('rtGo')) $('rtGo').onclick = function () { if (!A.validate($('fRt'))) return; var v = parseFloat($('rtv').value), r = $('rtR'); r.hidden = false; r.innerHTML = isNaN(v) ? '<b>Enter a number.</b>' : (v < 80 ? '<b>The rule matches.</b> A document at ' + v + '%% confidence goes to review.' : '<b>The rule does not match.</b> A document at ' + v + '%% confidence carries on to the next step.'); };
window.onState = function (s, v) {
  if (s === 'invalid') { reset(); var i = ORDER.findIndex(function (x) { return x.n === 'Publish'; }), p = ORDER.splice(i, 1)[0]; ORDER.splice(ORDER.length - 2, 0, p); renderAll(); setInvalid(true); var u = $('unsaved'); if (u) u.hidden = false; }
  else if (s === 'editor' || s === 'step-options') { setInvalid(false); }
  var sb = $('suBan'); if (sb) sb.hidden = s !== 'suspended';
};
""" % ('true' if P else 'false', '[' + ','.join("{n:'%s',w:'%s',on:%s}" % (n, w, 'true' if on else 'false') for n, w, on in STEPS) + ']')
    if P:
        st_ = states(('ready', 'Ready-made'), ('edit-ready', 'Edit a ready-made pipeline', 'edit'), ('editor', 'My pipeline (tenant, read only)'), ('invalid', 'Invalid pipeline', 'edit'),
                     ('routing', 'Routing rules'), ('step-options', 'Step options', 'edit', 'soM'), ('versions', 'Version history', 'ready', 'vrD'), ('empty', 'No pipelines yet', 'empty'))
    else:
        st_ = states(('ready', 'Ready-made'), ('view-ready', 'View a ready-made pipeline', 'view'), ('copy', 'Copy a ready-made pipeline', 'ready', 'cpM'), ('editor', 'My pipeline'), ('invalid', 'Invalid pipeline', 'editor'),
                     ('routing', 'Routing rules'), ('rule-test', 'Test a routing rule', 'routing', 'rtM'), ('step-options', 'Step options', 'editor', 'soM'), ('versions', 'Version history', 'editor', 'vrD'),
                     ('empty', 'No pipelines yet', 'empty'), ('suspended', 'Tenant suspended', 'ready'))
    css = '.stepper{margin:0} .badge[hidden]{display:none}'
    page(f'HF-{code}-13-pipelines-and-profiles.html', 'Pipelines and Profiles', 'wf-13', sid('13'), 'wf-13-pipelines-and-profiles.html', st_, main, modals, js, css=css,
         desc='Choose a ready-made pipeline, copy and edit it, and set the rules that route documents.')
