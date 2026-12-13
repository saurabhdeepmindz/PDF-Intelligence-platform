from hfkit import *
from hfx import *

# WF-24 Documents with the Document Details side panel (WF-28 content as a panel: T-D3; no Access tab: T-D5; lifecycle read only: T-D4)
LIFE = {'Draft': 'b-neutral', 'In Review': 'b-warning', 'Approved': 'b-primary', 'Published': 'b-success', 'Archived': 'b-neutral', 'Deleted': 'b-danger'}


def life(x):
    return badge(x, LIFE[x])


# ---------------- list
def drow(num, title, typ, status, step, who, date, lc, extra='', variant='doc-details', actions=''):
    cls = 'dr st-' + status.lower()
    t = f'<b>{title}</b>' + extra
    stc = st(status) + f'<small class="lc">Lifecycle: {lc}</small>'
    return (cls, [f'<span class="mono">{num}</span>', t, typ, stc, step, who, date, go('Open', variant) + actions])


def rr(num, jid):
    return btn('Re-run', 'btn-neutral', 'refresh', f'data-rr="{num}" data-job="{jid}"')


hold_b = lambda: opn('Hold', 'cfH')
bin_b = lambda: opn('Bin', 'cfD')

rows = [
    drow('D-4452', 'Society rules.pdf', 'Rules', 'Waiting', 'Queued', 'Meera Shah', '10 Dec 2026', 'Draft', variant='doc-processing', actions=hold_b() + bin_b()),
    drow('D-4451', 'Bye-laws 2026.pdf', 'Bye-laws', 'Processing', 'Structure', 'Meera Shah', '10 Dec 2026', 'Draft', variant='doc-processing', actions=hold_b() + bin_b()),
    drow('D-4447', 'Accounts FY25.pdf', 'Accounts', 'Failed', 'Validate: the file is password protected', 'Meera Shah', '9 Dec 2026', 'Draft', variant='doc-failed', actions=rr('D-4447', 'J-20931') + hold_b() + bin_b()),
    drow('D-4446', 'Scan 441.pdf', 'Scan', 'Failed', 'Text recognition: the page quality was too low', 'Imran Qureshi', '9 Dec 2026', 'Draft', variant='doc-rerun-limit', actions=rerun_off('Limit reached') + hold_b() + bin_b()),
    drow('D-4440', 'Minutes Nov.pdf', 'Minutes', 'Completed', 'Publish', 'Imran Qureshi', '8 Dec 2026', 'Published', actions=hold_b() + bin_b()),
    drow('D-4433', 'Circular 12.pdf', 'Circular', 'Failed', 'Read text: the file is password protected', 'Sunita Rao', '7 Dec 2026', 'Draft', variant='doc-failed', actions=rr('D-4433', 'J-20918') + hold_b() + bin_b()),
    drow('D-4421', 'Water bill Oct.pdf', 'Invoice', 'Completed', 'Publish', 'Sunita Rao', '5 Dec 2026', 'Archived', actions=hold_b() + bin_b()),
    drow('D-4402', 'Audit report FY25.pdf', 'Report', 'Completed', 'Publish', 'Meera Shah', '28 Nov 2026', 'Published', ' ' + badge('Legal hold', 'b-warning'), 'doc-on-hold', opn('Bin', 'hrM')),
]
filters = toolbar(search('Search by number, title, type, status, step, uploader or date', 'q'), select('Status', ['All', 'Waiting', 'Processing', 'Completed', 'Failed'], 'fs'),
                  select('Type', ['All types', 'Rules', 'Bye-laws', 'Accounts', 'Scan', 'Minutes', 'Circular', 'Invoice', 'Report'], 'ft'), select('Date', ['Any date', 'Last 7 days', 'Last 30 days'], 'fd'))
count = tiles(kpi('Waiting', '31', 'documents', 'clock', href='#list'), kpi('In progress', '12', 'documents', 'activity', href='#list'),
              kpi('Completed', '236', 'documents', 'checkC', 'ok', href='#list'), kpi('Failed', '3', 'documents', 'alert', 'err', href='#failed'))
susp = suspended_banner('suBan', 'Upload and re-run are off. You can still view, restore, remove and read the audit trail.')
limit = '<div id="limitNote" hidden class="rb">' + alert('warning', 'The re-run limit was reached for Scan 441.pdf (job J-20927)',
        'It was already re-run 3 times, which is the most you can do. Contact the platform administrator; that re-run is recorded in the audit trail.' +
        '<div style="margin-top:6px">' + dec('P-D17') + ' ' + dec('T-D12') + '</div>', 'alert') + '</div>'
lst = count + susp + limit + card('', filters + '<div id="docTbl">' + tbl(['Number', 'Title', 'Type', 'Status', 'Where it is', 'Uploader', 'num:Date', 'act:Actions'], rows) + '</div>' + pager(2418, 8, 1, 302, 'documents'), pad=False) + \
    assume('The list shows number, title, type, status, step, uploader and date, and searches on the same. A tenant\'s own fields (Q-022) appear as extra columns when set. Actions are re-run, legal hold and move to the recycle bin.', ['T-D2']) + \
    assume('The lifecycle state (Draft, In Review, Approved, Published, Archived, Deleted) is shown and cannot be changed here; moving between states is done in the later reviewer and publisher screens (Q-012).', ['T-D4']) + \
    '<div class="note-box"><b>Where Open leads</b>Open shows the document in a side panel on this screen. Opening the document itself in the viewer comes with the client-side screens (a later stream).</div>'
emp = card('', empty('No documents yet', 'Documents sent to the platform appear here. Upload a first document, or ask your developer to send one through the application key.', 'file', opn('Upload a document', 'upD', 'btn-primary', 'upload', False)))
ldg = card('', loading(6))


# ---------------- side panel
def steps_done(extra=''):
    return stepper([('done', 'Validate', '10:01:02 to 10:01:04 · Passed'), ('done', 'Read text', '10:01:04 to 10:01:19 · Passed'),
                    ('done', 'Text recognition', '10:01:19 to 10:02:09 · Passed'), ('done', 'Structure', '10:02:09 to 10:03:40 · Passed'), ('done', 'Publish', '10:03:40 to 10:03:48 · Passed')])


def versions(cur=3):
    return ('<p class="muted" style="margin:0 0 8px">Each change is a new version. The current version is marked. Versions are read only (FR-019.4).</p>' +
            tbl(['Version', 'Date', 'By', 'What changed'], [
                [f'<b>v3</b> ' + badge('Current', 'b-success'), '8 Dec 2026', 'Imran Qureshi', 'Corrected the page order'],
                ['<b>v2</b>', '3 Dec 2026', 'Meera Shah', 'Added the annexure'],
                ['<b>v1</b>', '1 Dec 2026', 'Meera Shah', 'First upload']]))


def head_block(num, title, status, lc, extra=''):
    return f'<div class="stack"><div class="row-flex"><span class="mono">{num}</span> {st(status)} {life(lc)}{extra}</div><h3 style="margin:0">{title}</h3></div>'


def overview(num, title, typ, status, lc, who, date, hold='No', job='', reason=''):
    pairs = [('Number', f'<span class="mono">{num}</span>'), ('Title', title), ('Type', typ), ('Status', st(status)), ('Lifecycle state', life(lc) + ' ' + ro('set in the reviewer and publisher screens')),
             ('Uploader', who), ('Uploaded', date), ('Legal hold', hold)]
    if job:
        pairs.append(('Job', f'<span class="mono">{job}</span>'))
    out = dlist(*pairs)
    if reason:
        out = alert('danger', 'Why it failed', reason, 'alert') + out
    return out


def actions_tab(rerun='none', hold=False, binned=False):
    parts = []
    if rerun == 'ok':
        parts.append('<div class="row-flex">' + opn('Re-run', 'cfR2', 'btn-neutral', 'refresh', False) + '<span class="muted">Attempt 1 of 3. Every re-run is recorded.</span></div>')
    elif rerun == 'limit':
        parts.append(rerun_off() + alert('warning', 'The re-run limit was reached', 'It was already re-run 3 times. Contact the platform administrator; that re-run is recorded in the audit trail. ' + dec('P-D17') + ' ' + dec('T-D12'), 'alert'))
    else:
        parts.append('<div class="row-flex">' + btn('Re-run', 'btn-neutral', 'refresh', 'aria-disabled="true"', False) + '<span class="muted">Only a failed document can be run again.</span></div>')
    if binned:
        return '<div class="stack">' + ro('a deleted document cannot be changed here') + '<p class="muted" style="margin:0">Restore it, or remove it for good, in Retention and Recycle Bin.</p></div>'
    if hold:
        parts.append('<div class="row-flex">' + btn('Move to the recycle bin', 'btn-neutral', '', 'data-open="hrM"', False) + '</div>' +
                     alert('warning', 'This document is on legal hold', 'It cannot be moved to the recycle bin or removed while the hold is on (FR-022.3).', 'alert'))
    else:
        parts.append('<div class="row-flex">' + opn('Put on legal hold', 'cfH2', 'btn-neutral', 'lock', False) + opn('Move to the recycle bin', 'cfD2', 'btn-neutral', '', False) + '</div>')
    return '<div class="stack">' + ''.join(parts) + '</div>'


def panel(name, num, title, status, lc, who, date, steps, actions, first='ov', hold='No', job='', reason='', vers=True, banner_html=''):
    pre = 'pv' + name
    items = [('ov', 'Overview'), ('st', 'Steps'), ('ve', 'Versions'), ('ac', 'Actions')]
    tabs = f'<div class="ptabs" role="tablist" data-pt="{pre}">' + ''.join(
        f'<button type="button" role="tab" data-pt-go="{pre}:{i}" aria-selected="{"true" if i == first else "false"}">{t}</button>' for i, t in items) + '</div>'
    body = ''.join([ptab_view(pre, 'ov', overview(num, title, DOCTYPE[num], status, lc, who, date, hold, job, reason), first == 'ov'),
                    ptab_view(pre, 'st', steps, first == 'st'), ptab_view(pre, 've', versions() if vers else '<p class="muted">Nothing to show yet.</p>', first == 've'),
                    ptab_view(pre, 'ac', actions, first == 'ac')])
    return f'<section class="pvw" id="pv-{name}" hidden>{head_block(num, title, status, lc)}{banner_html}<div style="margin-top:14px">{tabs}{body}</div></section>'


DOCTYPE = {'D-4440': 'Minutes', 'D-4451': 'Bye-laws', 'D-4447': 'Accounts', 'D-4446': 'Scan', 'D-4402': 'Report', 'D-4390': 'Notice'}
viewer = '<div class="note-box" style="margin-top:14px"><b>Where the document opens</b>Opens in the viewer with the client-side screens (a later stream). Not drawn here.</div>'

pv = ''
pv += panel('details', 'D-4440', 'Minutes Nov.pdf', 'Completed', 'Published', 'Imran Qureshi', '8 Dec 2026', steps_done(), actions_tab())
pv += panel('versions', 'D-4440', 'Minutes Nov.pdf', 'Completed', 'Published', 'Imran Qureshi', '8 Dec 2026', steps_done(), actions_tab(), first='ve')
pv += panel('processing', 'D-4451', 'Bye-laws 2026.pdf', 'Processing', 'Draft', 'Meera Shah', '10 Dec 2026',
            stepper([('done', 'Validate', '10:41:02 to 10:41:03 · Passed'), ('done', 'Read text', '10:41:03 to 10:41:20 · Passed'), ('done', 'Text recognition', '10:41:20 to 10:42:31 · Passed'),
                     ('cur', 'Structure', 'Started 10:42:31 · 62% done'), ('todo', 'Publish', 'Waiting for the step before')]), actions_tab(), vers=False, job='J-20936')
pv += panel('failed', 'D-4447', 'Accounts FY25.pdf', 'Failed', 'Draft', 'Meera Shah', '9 Dec 2026',
            stepper([('done', 'Receive', '09:12:40 · Received'), ('err', 'Validate', '09:12:41 to 09:12:43 · Failed: the file is password protected'), ('todo', 'Read text', 'Not started'), ('todo', 'Publish', 'Not started')]),
            actions_tab('ok'), job='J-20931', reason='The file is password protected. Remove the password and upload it again, or re-run if the password was removed.', vers=False)
pv += panel('rerun-limit', 'D-4446', 'Scan 441.pdf', 'Failed', 'Draft', 'Imran Qureshi', '9 Dec 2026',
            stepper([('done', 'Validate', '10:01:02 to 10:01:04 · Passed'), ('done', 'Read text', '10:01:04 to 10:01:19 · Passed'), ('err', 'Text recognition', '10:01:19 to 10:02:44 · Failed: page 7 quality too low (attempt 3 of 3)'), ('todo', 'Publish', 'Not started')]),
            actions_tab('limit'), job='J-20927', reason='The page quality was too low. The re-run limit was reached.', vers=False)
pv += panel('on-hold', 'D-4402', 'Audit report FY25.pdf', 'Completed', 'Published', 'Meera Shah', '28 Nov 2026', steps_done(), actions_tab(hold=True), first='ac', hold='Yes')
pv += panel('in-bin', 'D-4390', 'Old notice.pdf', 'Completed', 'Deleted', 'Sunita Rao', '14 Oct 2026', steps_done(), actions_tab(binned=True),
            banner_html='<div style="margin-top:12px">' + alert('info', 'This document is in the recycle bin', 'It is read only. ' + '<a href="' + href('WF-27') + '">Open Retention and Recycle Bin</a> to restore it or remove it for good.', 'info') + '</div>')
pv += ('<section class="pvw" id="pv-not-found" hidden>' + empty('Document not found', 'This document does not exist in your organisation, or it was removed. Documents of another organisation are never shown (FR-018.4).', 'search') + '</section>')

drawer_body = pv + viewer + assume('Document Details is a side panel on Documents (no separate page), with Overview, Steps, Versions and Actions. Who can reach the item is not part of Phase 1, so there is no Access tab.', ['T-D3', 'T-D5'])
panel_d = drawer('docD', 'Document details', drawer_body)
panel_d = panel_d.replace('class="drawer"', 'class="drawer wide"')

upload_d = drawer('upD', 'Upload a document', '<form id="fUp" novalidate class="stack">' + dropzone('upf', 'Drop a PDF here or choose a file', 'One file at a time. PDF only. Several files at once come later.') +
                  fld('upt', 'Title', '', True, 'The title is required. It is shown in the list.', 'input') + fld('upy', 'Type', 'Rules', False, '', 'select', ['Rules', 'Bye-laws', 'Accounts', 'Minutes', 'Circular', 'Invoice', 'Report']) +
                  '<p class="muted" style="margin:0">' + dec('T-D6') + '</p></form>',
                  '<button class="btn btn-neutral" type="button" data-close="upD">Cancel</button><button class="btn btn-primary" type="button" id="upGo">Upload</button>')


def conf(id, title, body, go_label, go_id):
    return modal(id, title, body, f'<button class="btn btn-neutral" type="button" data-close="{id}">Cancel</button><button class="btn btn-primary" type="button" id="{go_id}">{go_label}</button>')


del_body = lambda name: ('<p style="margin:0 0 8px">' + name + ' leaves the list and waits in the recycle bin for 30 days. You can restore it from Retention and Recycle Bin until then; after that it is removed for good.</p>' +
                         '<p style="margin:0">' + dec('T-D10') + '</p>')
hold_body = lambda name: '<p style="margin:0 0 8px">' + name + ' cannot be moved to the recycle bin or removed while it is on legal hold. The hold is recorded with who and when.</p><p style="margin:0">' + dec('T-D2') + '</p>'
run_body = lambda name: '<p style="margin:0 0 8px">' + name + ' starts again from the failed step. It becomes Processing. A job can be re-run a limited number of times and every re-run is recorded.</p><p style="margin:0">' + dec('P-D17') + '</p>'
modals = (panel_d + upload_d +
          conf('cfD', 'Move Water bill Oct.pdf to the recycle bin?', del_body('Water bill Oct.pdf'), 'Move to the recycle bin', 'cfDgo') +
          conf('cfD2', 'Move this document to the recycle bin?', del_body('The document'), 'Move to the recycle bin', 'cfD2go') +
          conf('cfH', 'Put Bye-laws 2026.pdf on legal hold?', hold_body('Bye-laws 2026.pdf'), 'Put on legal hold', 'cfHgo') +
          conf('cfH2', 'Put this document on legal hold?', hold_body('The document'), 'Put on legal hold', 'cfH2go') +
          conf('cfR2', 'Run Accounts FY25.pdf again?', run_body('Accounts FY25.pdf'), 'Re-run', 'cfR2go') +
          modal('hrM', 'This document cannot be moved to the recycle bin', alert('warning', 'Audit report FY25.pdf is on legal hold', 'A document on legal hold is kept. It cannot be moved to the recycle bin or removed until the hold is taken off (FR-022.3).', 'alert'),
                '<button class="btn btn-primary" type="button" data-close="hrM">Close</button>'))

main = crumbs('Documents', 'Documents') + head('Documents', "Every document of your organisation, where it is in processing, and what you can do with it. Shows only your tenant's documents.",
        opn('Upload a document', 'upD', 'btn-primary', 'upload', False).replace('<button', '<button id="upBtn"', 1)) + views(list=lst, empty=emp, loading=ldg)

css = r"""
.lc{display:block;white-space:nowrap;margin-top:2px;font-size:var(--fs-1);color:var(--neutral-700)}
.hl td{background:var(--primary-50)}
.pvw h3{font-size:var(--fs-4)}
.dl{display:grid;grid-template-columns:140px 1fr;gap:8px 12px;margin:0}
.dl dt{color:var(--neutral-700);font-size:var(--fs-2)} .dl dd{margin:0;min-width:0}
.dr td.act,.dr td.num{white-space:nowrap}
.dr td.act .btn{margin:2px 0 2px 4px}
@media (max-width:640px){.dl{grid-template-columns:1fr}.dl dt{margin-top:6px}}
"""
js = PTABS_JS + r"""
var VAR = {'doc-details': 'details', 'doc-versions': 'versions', 'doc-processing': 'processing', 'doc-failed': 'failed', 'doc-rerun-limit': 'rerun-limit', 'doc-on-hold': 'on-hold', 'doc-in-bin': 'in-bin', 'doc-not-found': 'not-found'};
function filt() {
  var s = $('fs').value, q = $('q').value.toLowerCase();
  [].forEach.call(document.querySelectorAll('tr.dr'), function (r) {
    r.hidden = !((s === 'All' || r.classList.contains('st-' + s.toLowerCase())) && (!q || r.textContent.toLowerCase().indexOf(q) >= 0));
  });
}
['fs', 'q', 'ft', 'fd'].forEach(function (i) { $(i).addEventListener('input', filt); });
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-rr]'); if (!b || b.disabled) return;
  var tr = b.closest('tr'), st = tr.cells[3].querySelector('.badge');
  st.className = 'badge b-primary'; st.textContent = 'Processing'; tr.className = 'dr st-processing'; tr.cells[4].textContent = 'Queued';
  b.remove(); A.toast('success', b.getAttribute('data-job') + ' is running again', 'The re-run is recorded in the audit trail.');
});
$('upGo').onclick = function () {
  if (!A.validate($('fUp'))) return;
  var t = $('upt').value, tb = document.querySelector('#docTbl tbody'), tr = document.createElement('tr');
  tr.className = 'dr st-waiting hl';
  tr.innerHTML = '<td><span class="mono">D-4453</span></td><td><b></b></td><td></td><td><span class="badge b-neutral">Waiting</span><small class="lc">Lifecycle: Draft</small></td><td>Queued</td><td>Meera Shah</td><td class="num">10 Dec 2026</td><td class="act"></td>';
  tr.cells[1].firstChild.textContent = t; tr.cells[2].textContent = $('upy').value;
  tb.insertBefore(tr, tb.firstChild); A.close('upD'); A.toast('success', t + ' was uploaded', 'It is first in the list and waits for processing.');
};
$('cfDgo').onclick = $('cfD2go').onclick = function () { A.close('cfD'); A.close('cfD2'); A.toast('success', 'Moved to the recycle bin', 'It can be restored for 30 days. The move is recorded in the audit trail.'); };
$('cfHgo').onclick = $('cfH2go').onclick = function () { A.close('cfH'); A.close('cfH2'); A.toast('success', 'Legal hold is on', 'The hold is recorded with who and when.'); };
$('cfR2go').onclick = function () { A.close('cfR2'); A.toast('success', 'J-20931 is running again', 'The re-run is recorded in the audit trail.'); };
window.onState = function (s) {
  $('suBan').hidden = s !== 'suspended'; $('limitNote').hidden = s !== 'rerun-limit';
  if (s === 'failed') $('fs').value = 'Failed'; else if (s === 'list' || s === 'suspended' || s === 'rerun-limit' || VAR[s] || s === 'upload') $('fs').value = 'All';
  filt();
  [].forEach.call(document.querySelectorAll('.pvw'), function (p) { p.hidden = true; });
  if (VAR[s]) $('pv-' + VAR[s]).hidden = false;
  var off = s === 'suspended';
  [].forEach.call(document.querySelectorAll('[data-rr]'), function (b) { b.disabled = off; b.title = off ? 'Re-run is off while the tenant is suspended (P-D8)' : ''; });
  var u = $('upBtn'); if (u) { u.disabled = off; u.title = off ? 'Upload is off while the tenant is suspended (P-D8)' : ''; }
};
"""
page('HF-TADM-24-documents.html', 'Documents', 'wf-24', sid('24'), 'wf-24-documents.html',
     states(('list', 'Documents'), ('failed', 'Failed only', 'list'), ('delete', 'Move to recycle bin', 'list', 'cfD'),
            ('upload', 'Upload a document', 'list', 'upD'), ('empty', 'No documents yet'), ('loading', 'Loading'),
            ('hold-refused', 'Delete refused (legal hold)', 'list', 'hrM'), ('rerun-limit', 'Re-run limit reached', 'list'), ('suspended', 'Tenant suspended', 'list'),
            ('doc-details', 'Panel - details', 'list', 'docD'), ('doc-processing', 'Panel - processing', 'list', 'docD'), ('doc-failed', 'Panel - failed', 'list', 'docD'),
            ('doc-rerun-limit', 'Panel - re-run limit reached', 'list', 'docD'), ('doc-versions', 'Panel - versions', 'list', 'docD'), ('doc-on-hold', 'Panel - on legal hold', 'list', 'docD'),
            ('doc-in-bin', 'Panel - in the recycle bin', 'list', 'docD'), ('doc-not-found', 'Panel - not found', 'list', 'docD'),
            ('doc-confirm-rerun', 'Confirm re-run', 'list', 'cfR2'), ('doc-confirm-hold', 'Confirm legal hold', 'list', 'cfH2'), ('doc-confirm-delete', 'Confirm move to recycle bin', 'list', 'cfD2')),
     main, modals, js, css, desc='See every document of the tenant, open its details in a side panel, re-run, hold or move to the recycle bin.')
