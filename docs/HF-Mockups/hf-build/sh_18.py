"""sh_18.py - WF-18 Audit Trail, shared by the Platform Administrator and the Tenant Administrator IAs.
make() reads the role from hfx.IA['code']. Platform: every tenant, Tenant column and filter (P-D4). Tenant: own records only (P-D22)."""
from hfkit import *
from hfx import *
import hfx

# (record id, when, who, who kind, tenant, action, item, result, detail, source)
REC = [
    ('A-10482', '10 Dec 2026 09:40', 'Meera Shah', 'Person', 'KCHSL', 'Export audit records', 'Own records, 01 Nov to 30 Nov 2026', 'Succeeded', 'Spreadsheet of 462 records handed out. Every export is recorded in the audit trail.', '10.20.4.17'),
    ('A-10481', '10 Dec 2026 09:31', 'Meera Shah', 'Person', 'KCHSL', 'Re-run job', 'J-20931 Accounts FY25.pdf', 'Succeeded', 'Re-run 2 of 3 started by hand. The job restarted at the step Validate.', '10.20.4.17'),
    ('A-10480', '10 Dec 2026 09:12', 'erp-bridge', 'Application', 'KCHSL', 'Upload document', 'Bye-laws 2026.pdf', 'Succeeded', 'Document received through the interface with the key ending 4F2A.', '203.0.113.20'),
    ('A-10479', '10 Dec 2026 08:47', 'Anil Kapoor', 'Person', 'Deepmindz Demo', 'Change plan', 'Trial limits', 'Succeeded', 'Documents per month raised from 200 to 250. Takes effect at once.', '192.0.2.44'),
    ('A-10478', '10 Dec 2026 08:15', 'Meera Shah', 'Person', 'KCHSL', 'Put on legal hold', 'Minutes Nov.pdf', 'Succeeded', 'The document cannot be removed by any route until the hold is released.', '10.20.4.17'),
    ('A-10477', '10 Dec 2026 06:10', 'System', 'Scheduled task', 'KCHSL', 'Retention purge', 'Scheduled purge of documents past 7 years', 'Failed', 'The purge did not finish: storage did not answer after 3 attempts. No document was removed. Opened from the bell (HLD 5.3).', 'Internal'),
    ('A-10476', '10 Dec 2026 05:30', 'Anil Kapoor', 'Person', 'Platform', 'Change setting', 'Security Settings: allowed addresses', 'Succeeded', 'One address added to the allow-list of the console.', '192.0.2.44'),
    ('A-10475', '09 Dec 2026 17:20', 'Meera Shah', 'Person', 'KCHSL', 'Re-run job', 'J-20927 Scan 441.pdf', 'Refused', 'The re-run limit was reached (3 re-runs). Ask the platform administrator.', '10.20.4.17'),
    ('A-10474', '09 Dec 2026 16:02', 'Anil Kapoor', 'Person', 'Platform', 'Export audit records', 'All tenants, 01 Nov to 30 Nov 2026', 'Succeeded', 'Spreadsheet of 1,284 records handed out. Every export is recorded in the audit trail.', '192.0.2.44'),
    ('A-10473', '09 Dec 2026 14:40', 'Meera Shah', 'Person', 'KCHSL', 'Move to recycle bin', 'Old circular.pdf', 'Succeeded', 'Can be restored for 30 days.', '10.20.4.17'),
    ('A-10472', '09 Dec 2026 11:05', 'Imran Qureshi', 'Person', 'KCHSL', 'Sign in', 'Console', 'Failed', 'Wrong password entered 3 times; the account is locked for 15 minutes.', '10.20.4.52'),
    ('A-10471', '09 Dec 2026 10:22', 'sandbox-app', 'Application', 'Deepmindz Demo', 'Upload document', 'Test scan.pdf', 'Failed', 'The file could not be read (page quality).', '198.51.100.9'),
]


def rec_json(r):
    return ' '.join(f'data-{k}="{v}"' for k, v in zip(('i', 'w', 'who', 'k', 't', 'ac', 'it', 'r', 'd', 'ip'), r))


def res_badge(r):
    return st(r, {'Succeeded': 'b-success', 'Failed': 'b-danger', 'Refused': 'b-warning'}[r])


def make():
    code = IA['code']
    plat = code == 'PADM'
    recs = REC if plat else [r for r in REC if r[4] == 'KCHSL']
    heads = ['When', 'Who'] + (['Tenant'] if plat else []) + ['Action', 'Item', 'Result', 'act:Record']
    rows = []
    for r in recs:
        who = f'<b>{r[2]}</b><br><small class="muted">{r[3]}</small>'
        cells = [f'<span class="mono">{r[1]}</span>', who] + ([r[4]] if plat else []) + [r[5], r[6], res_badge(r[7]),
                 f'<button type="button" class="btn btn-neutral sm vw" {rec_json(r)}>{ic("eye")}View</button>']
        rows.append(('ar', cells))
    # tag rows with their data for the filters
    rows2 = []
    for (cls, cells), r in zip(rows, recs):
        rows2.append((f'ar res-{r[7].lower()}', cells))
    total, pages = ('1,284', 129) if plat else ('462', 47)
    who_opts = ['Any person or application', 'Meera Shah', 'Imran Qureshi', 'erp-bridge (application)', 'sandbox-app (application)', 'System'] + (['Anil Kapoor'] if plat else [])
    if not plat:
        who_opts.remove('sandbox-app (application)')
    acts = ['Any action', 'Sign in', 'Upload document', 'Re-run job', 'Put on legal hold', 'Move to recycle bin', 'Retention purge', 'Export audit records'] + (['Change plan', 'Change setting'] if plat else [])
    fl = [search('Search by person, item or action', 'q'), select('Person or application', who_opts, 'fw'), select('Action', acts, 'fa'),
          select('Result', ['Any result', 'Succeeded', 'Failed', 'Refused'], 'fr'), daterange('01 Nov 2026', '10 Dec 2026')]
    if plat:
        fl.insert(1, select('Tenant', ['All tenants', 'KCHSL', 'Deepmindz Demo', 'Platform'], 'ft'))
    fl.append('<button type="button" class="btn btn-text sm" id="clr">Clear filters</button>')
    keep = ('Records are kept seven years and cannot be changed or deleted by anyone. They are handed out as a spreadsheet (P-D23).')
    export = toastbtn('Export all tenants' if plat else 'Export own records', 'info', '', '', 'btn-neutral', 'download', False).replace('onclick="HF.toast(\'info\',\'\',\'\')"', 'id="expB"')
    nores = '<div id="noRes" hidden>' + empty('No records match', 'Change the filters or clear them to see all records.', 'search', '<button type="button" class="btn btn-neutral sm" id="clr2">Clear filters</button>') + '</div>'
    normal = card('', toolbar(*fl) + tbl(heads, rows2) + nores + pager(total, len(recs), 1, pages, 'records'), 'Newest first', right=ro('records cannot be changed or deleted by anyone'), pad=False)
    note = ('<div class="note-box"><b>Cannot be changed</b>' + keep + ' ' + ('You see every tenant; the records of one tenant are never shown to another.' if plat else 'You see only the records of your own organisation.') + '</div>')
    if plat:
        a_ = assume('The platform administrator sees all tenants, with a Tenant filter and column; platform actions show Platform. The export of all tenants is recorded in the audit trail. Records are kept seven years.', ['P-D4', 'P-D22', 'P-D23'])
    else:
        a_ = assume('You see only your own tenant\'s records, with no Tenant column. You may export only your own records, and each export is recorded in the audit trail. Records are kept seven years.', ['P-D22', 'P-D23'])
    first = recs[0]
    # for the platform the default record is the failed purge reached from the bell
    purge = [r for r in recs if r[0] == 'A-10477'][0]
    drawer_pairs = [('When', '<span id="dW"></span>'), ('Who', '<span id="dWho"></span>')] + ([('Tenant', '<span id="dT"></span>')] if plat else []) + [
        ('Action', '<span id="dAc"></span>'), ('Item', '<span id="dIt"></span>'), ('Result', '<span id="dR"></span>'), ('Detail', '<span id="dD"></span>'), ('Source', '<span id="dIp"></span>')]
    modals = drawer('recD', 'Record <span id="dI"></span>', '<div style="margin-bottom:12px">' + ro('no edit or delete exists') + '</div>' + dlist(*drawer_pairs),
                    '<button class="btn btn-neutral" type="button" data-close="recD">Close</button>')
    sus = '' if plat else suspended_banner('suBan', 'The audit trail stays available.')
    sty = [('normal', 'All records'), ('filtered', 'Filtered'), ('empty', 'No results', 'normal'), ('loading', 'Loading'), ('record', 'Record (read-only drawer)', 'normal', 'recD')]
    if not plat:
        sty.append(('suspended', 'Tenant suspended', 'normal'))
    main = crumbs('Audit and Analytics' if plat else 'Usage and Audit', 'Audit Trail') + head('Audit Trail', 'The unchangeable record of who did what and when. ' + ('Every tenant is shown.' if plat else 'Your own organisation only.'), export) + sus + \
        views(normal=note + normal + a_, loading=card('', loading(6), 'Loading records', pad=False))
    js = ('var DEF = ' + __import__('json').dumps(dict(zip(('i', 'w', 'who', 'k', 't', 'ac', 'it', 'r', 'd', 'ip'), purge))) + ';\n' + r"""
function fill(d) {
  $('dI').textContent = d.i; $('dW').textContent = d.w; $('dWho').textContent = d.who + ' (' + d.k.toLowerCase() + ')'; if ($('dT')) $('dT').textContent = d.t;
  $('dAc').textContent = d.ac; $('dIt').textContent = d.it; $('dR').textContent = d.r; $('dD').textContent = d.d; $('dIp').textContent = d.ip;
}
fill(DEF);
document.addEventListener('click', function (e) {
  var b = e.target.closest('.vw'); if (!b) return;
  fill({i: b.dataset.i, w: b.dataset.w, who: b.dataset.who, k: b.dataset.k, t: b.dataset.t, ac: b.dataset.ac, it: b.dataset.it, r: b.dataset.r, d: b.dataset.d, ip: b.dataset.ip});
  HF.open('recD');
});
var FOOT = document.querySelector('.tbl-foot span'), FOOT0 = FOOT.textContent;
function filt() {
  var q = $('q').value.toLowerCase(), w = $('fw').value, a = $('fa').value, r = $('fr').value, t = $('ft') ? $('ft').value : 'All tenants', n = 0, any = q || w.indexOf('Any') !== 0 || a.indexOf('Any') !== 0 || r.indexOf('Any') !== 0 || t !== 'All tenants';
  [].forEach.call(document.querySelectorAll('tr.ar'), function (tr) {
    var b = tr.querySelector('.vw'), d = b.dataset;
    var ok = (!q || tr.textContent.toLowerCase().indexOf(q) >= 0) && (w.indexOf('Any') === 0 || w.indexOf(d.who) === 0) && (a.indexOf('Any') === 0 || d.ac === a) && (r.indexOf('Any') === 0 || d.r === r) && (t === 'All tenants' || d.t === t);
    tr.hidden = !ok; if (ok) n++;
  });
  $('noRes').hidden = n > 0; document.querySelector('.table-wrap').hidden = n === 0;
  FOOT.textContent = any ? 'Showing ' + n + ' matching record' + (n === 1 ? '' : 's') : FOOT0;
  document.querySelector('.pager').style.display = any ? 'none' : '';
}
['q', 'fw', 'fa', 'fr', 'ft'].forEach(function (i) { if ($(i)) $(i).addEventListener('input', filt); });
function clear() { $('q').value = ''; $('fw').selectedIndex = 0; $('fa').selectedIndex = 0; $('fr').selectedIndex = 0; if ($('ft')) $('ft').selectedIndex = 0; filt(); }
$('clr').onclick = clear; $('clr2').onclick = clear;
$('expB').onclick = function () {
  var tb = document.querySelector('tbody'), src = document.querySelector('tr.ar'), tr = src.cloneNode(true), vw = tr.querySelector('.vw'), ai = tr.cells.length - 4;
  var who = '__WHO__';
  tr.hidden = false; tr.cells[0].innerHTML = '<span class="mono">10 Dec 2026 10:05</span>'; tr.cells[1].innerHTML = '<b>' + who + '</b><br><small class="muted">Person</small>';
  tr.cells[ai].textContent = 'Export audit records'; tr.cells[ai + 1].textContent = '__SCOPE__';
  tr.cells[ai + 2].innerHTML = '<span class="badge b-success">Succeeded</span>';
  vw.dataset.i = 'A-10483'; vw.dataset.w = '10 Dec 2026 10:05'; vw.dataset.who = who; vw.dataset.ac = 'Export audit records'; vw.dataset.r = 'Succeeded'; vw.dataset.it = tr.cells[ai + 1].textContent; vw.dataset.d = 'Spreadsheet handed out. Every export is recorded in the audit trail.';
  tb.insertBefore(tr, tb.rows[0]);
  HF.toast('success', 'Export prepared', 'A row for this export was added to the audit trail.');
};
window.onState = function (s) {
  clear(); if (s === 'filtered') { $('fr').value = 'Failed'; } else if (s === 'empty') { $('q').value = 'refund 2019'; }
  filt(); if ($('suBan')) $('suBan').hidden = s !== 'suspended';
};
""").replace("__WHO__", "Anil Kapoor" if plat else "Meera Shah").replace("__SCOPE__", "All tenants, 01 Nov to 10 Dec 2026" if plat else "Own records, 01 Nov to 10 Dec 2026")
    page(f'HF-{code}-18-audit-trail.html', 'Audit Trail', 'wf-18', sid('18'), 'wf-18-audit-trail.html', states(*sty), main, modals, js,
         desc='Read the unchangeable record of who did what and when' + (', for every tenant.' if plat else ', for your own organisation.'))
