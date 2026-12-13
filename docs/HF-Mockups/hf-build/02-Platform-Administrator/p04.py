from hfkit import *
from hfx import *

TADM03 = '../03-Tenant-Administrator/HF-TADM-03-tenant-home.html#empty'
PLANS = ['Trial', 'Standard', 'Enterprise']


def row(name, ident, status, plan, ws, docs, acts, extra=''):
    return ('tn', [f'<b>{a(name, "WF-05")}</b><br><span class="mono muted">{ident}</span>' + extra, st(status), plan, str(ws), docs, acts])


def act(label, kind, tenant, cls='btn-neutral', extra=''):
    return btn(label, cls, '', f'data-act="{kind}" data-t="{tenant}"{extra}')


op = lambda t: a('Open', 'WF-05', cls='btn btn-neutral sm')
rows = [
    row('KCHSL (first tenant)', 'kchsl', 'Active', 'Standard', 4, '2,418', op('') + act('Suspend', 'suspend', 'KCHSL (first tenant)') + act('Delete', 'delete', 'KCHSL (first tenant)', 'btn-text')),
    row('Deepmindz Demo', 'deepmindz-demo', 'Active', 'Trial', 2, '312', op('') + act('Suspend', 'suspend', 'Deepmindz Demo') + act('Delete', 'delete', 'Deepmindz Demo', 'btn-text')),
    row('Riverside Societies Federation', 'riverside-societies', 'Onboarding', 'Standard', 0, '0',
        op('') + act('Send the invitation again', 'invite', 'Riverside Societies Federation', 'btn-outline', ' data-mail="secretary@riverside.example"') + act('Delete', 'delete', 'Riverside Societies Federation', 'btn-text'),
        '<br><span class="muted" style="font-size:var(--fs-2)">Waiting for the first sign-in of secretary@riverside.example</span>'),
    row('Hillview Co-operative', 'hillview', 'Suspended', 'Standard', 3, '1,044',
        op('') + act('Resume', 'resume', 'Hillview Co-operative', 'btn-outline') + act('Delete', 'delete', 'Hillview Co-operative', 'btn-text')),
]
head_cols = ['Tenant', 'Status', 'Plan', 'num:Workspaces', 'num:Documents', 'act:Actions']

done = '<div id="newBan" hidden class="rb">' + alert('success', 'Northgate Residents Association was created', 'It starts as Onboarding on the Standard plan. An invitation went to chair@northgate.example. The tenant becomes Active when its first administrator has signed in once (P-D10). ' +
        f'<a href="{TADM03}">Open the first sign-in view of the tenant set</a> ' + dec('P-D10'), 'checkC') + '</div>'
dele_note = '<div id="delBan" hidden class="rb">' + alert('warning', 'Hillview Co-operative is being deleted', 'Its data is read only and is removed after the waiting period of 30 days, which is set per tenant. The platform administrator can cancel the deletion until then. ' +
        'The platform administrator group and the tenant administrator are told by e-mail. ' + dec('P-D9'), 'alert') + '</div>'
tool = toolbar(search('Search by tenant or identifier', 'q'), select('Status', ['All', 'Onboarding', 'Active', 'Suspended', 'Deleting'], 'fs'), select('Plan', ['All plans'] + PLANS, 'fp'))
listv = done + dele_note + card('', tool + tbl(head_cols, rows) + pager(4, 4, 1, 1, 'tenants'), pad=False) + \
    assume('Workspaces (organisation, department, project) are a count here and a scope in roles, managed through the API; there is no workspaces screen and usage per workspace is a later column.', ['P-D11']) + \
    assume('A tenant starts as Onboarding with Send the invitation again, and becomes Active when its first tenant administrator has signed in once. A deleted tenant waits 30 days, set per tenant, before its data is removed.', ['P-D10', 'P-D9'])
emptyv = card('', empty('No tenants yet', 'Create the first tenant to start. Its first administrator gets an invitation by e-mail.', 'building', btn('New tenant', 'btn-primary', 'plus', 'data-open="newD"', False)))
main = crumbs('Tenants', 'Tenants') + head('Tenants', 'Create, set up, suspend and delete the organisations that use the platform. Every action is also available through the programming interface.',
        toastbtn('Export list', 'success', 'List exported', 'tenants-2026-12-10.xlsx was prepared.', 'btn-neutral', 'download', False) + opn('New tenant', 'newD', 'btn-primary', 'plus', False)) + \
    views(list=listv, empty=emptyv)

newform = ('<form id="fNew" novalidate class="stack"><p class="muted" style="margin:0">Creates a tenant and invites its first administrator.</p>'
           '<div id="dupErr" hidden>' + alert('danger', 'This name is already in use', 'A tenant called Hillview Co-operative already exists. Choose a different name.', 'alertC') + '</div>'
           '<div id="unErr" hidden>' + alert('danger', 'This tier or region is not available', 'The Fully dedicated tier is not available in India (Hyderabad) at present. Choose another tier or region.', 'alertC') + '</div>' +
           fld('tn', 'Tenant name', '', True, 'Name of the organisation. It must not match an existing tenant.', 'input') +
           '<div class="form-grid">' + fld('tp', 'Plan', 'Standard', True, 'A new tenant starts on Standard', 'select', PLANS) +
           fld('tc', 'Starting configuration', 'Platform defaults', True, '', 'select', ['Platform defaults', 'Copy of KCHSL (first tenant)', 'Copy of Deepmindz Demo']) + '</div>'
           '<fieldset class="field" style="border:0;padding:0;margin:0"><legend style="font-weight:600;margin-bottom:6px">Isolation tier</legend>' +
           rcards('ti', [('Shared', 'Own records inside shared stores; the lowest cost.'), ('Dedicated database', 'Own database; shared processing.'), ('Fully dedicated', 'Own deployment of the whole platform.')], 0) + '</fieldset>' +
           fld('tr', 'Data region', 'India (Mumbai)', True, 'India is the only region offered. Backups stay in the chosen region.', 'select', ['India (Mumbai)', 'India (Hyderabad)']) +
           fld('te', 'First administrator e-mail', '', True, 'The person is invited by e-mail.', 'input', type='email') + '</form>' +
           assume('Trial, Standard and Enterprise are the plans; a new tenant starts on Standard with the platform defaults. India is the only region.', ['P-D13', 'P-D12']))
modals = (
    drawer('newD', 'New tenant', newform, '<button class="btn btn-neutral" type="button" data-close="newD">Cancel</button><button class="btn btn-primary" type="button" id="nwGo">Create tenant</button>') +
    modal('suM', 'Suspend <span id="suN">Deepmindz Demo</span>?', alert('warning', 'What happens', 'A suspended tenant cannot send new work. Its administrators can still sign in to view, restore, remove and read the audit trail; upload and re-run are off. Nothing is deleted.', 'alert') +
          '<p style="margin:8px 0 0">' + dec('P-D8') + '</p>', '<button class="btn btn-neutral" type="button" data-close="suM">Cancel</button><button class="btn btn-danger" type="button" id="suGo">Suspend tenant</button>') +
    modal('rsM', 'Resume <span id="rsN">Hillview Co-operative</span>?', '<p style="margin:0">The tenant can send new documents and jobs again. Work that was refused while it was suspended is not sent again by itself. The change is recorded in the audit trail.</p>',
          '<button class="btn btn-neutral" type="button" data-close="rsM">Cancel</button><button class="btn btn-primary" type="button" id="rsGo">Resume tenant</button>') +
    modal('dlM', 'Delete <span id="dlN">Hillview Co-operative</span>?', alert('danger', 'Waiting period before the data is removed', 'The tenant stops at once and its data becomes read only. The data is removed for good only after the waiting period. Until then the platform administrator can cancel the deletion. ' +
          'The platform administrator group and the tenant administrator are told by e-mail. ' + dec('P-D9'), 'alertC') +
          '<form id="fDel" novalidate class="stack" style="margin-top:12px">' + fld('dd', 'Waiting period in days', '30', True, '30 days is our proposal, set per tenant. KCHSL confirms the number.', 'input', type='number') + '</form>',
          '<button class="btn btn-neutral" type="button" data-close="dlM">Cancel</button><button class="btn btn-danger" type="button" id="dlGo">Delete tenant</button>') +
    modal('cdM', 'Cancel the deletion of <span id="cdN">Hillview Co-operative</span>?', '<p style="margin:0">The tenant goes back to its earlier status and its data stays. The change is recorded in the audit trail and the tenant administrator is told by e-mail. ' + dec('P-D9') + '</p>',
          '<button class="btn btn-neutral" type="button" data-close="cdM">Keep the deletion</button><button class="btn btn-primary" type="button" id="cdGo">Cancel deletion</button>'))

css = ".tbl td .btn{margin:2px 4px 2px 0}.tbl td.act{white-space:normal;min-width:220px}.tn td:first-child{min-width:190px}"
js = PTABS_JS + r"""
var B = {Active: 'b-success', Onboarding: 'b-primary', Suspended: 'b-warning', Deleting: 'b-danger'};
function rowOf(n) { return [].filter.call(document.querySelectorAll('tr.tn'), function (r) { return r.cells[0].textContent.indexOf(n) === 0; })[0]; }
function badge(s) { return '<span class="badge ' + B[s] + '">' + s + '</span>'; }
function setStatus(n, s) { var r = rowOf(n); if (!r) return; r.dataset.prev = r.dataset.s || r.cells[1].textContent.trim(); r.dataset.s = s; r.cells[1].innerHTML = badge(s) + (s === 'Deleting' ? '<br><span class="muted" style="font-size:var(--fs-2)">Read only: data removed in 30 days (P-D9)</span>' : ''); fix(r); filt(); }
function fix(r) {
  var n = r.cells[0].textContent.split('\n')[0], s = r.dataset.s || r.cells[1].textContent.trim(), t = r.querySelector('[data-t]'); t = t ? t.dataset.t : n;
  var o = '<a class="btn btn-neutral sm" href="HF-PADM-05-tenant-configuration.html">Open</a>';
  var b = function (l, k, c, x) { return '<button type="button" class="btn ' + (c || 'btn-neutral') + ' sm" data-act="' + k + '" data-t="' + t + '"' + (x || '') + '>' + l + '</button>'; };
  var h = o;
  if (s === 'Active') h += b('Suspend', 'suspend') + b('Delete', 'delete', 'btn-text');
  else if (s === 'Suspended') h += b('Resume', 'resume', 'btn-outline') + b('Delete', 'delete', 'btn-text');
  else if (s === 'Onboarding') h += b('Send the invitation again', 'invite', 'btn-outline', ' data-mail="secretary@riverside.example"') + b('Delete', 'delete', 'btn-text');
  else if (s === 'Deleting') h += b('Cancel deletion', 'cancel-delete', 'btn-outline');
  r.cells[5].innerHTML = h;
}
function filt() {
  var q = $('q').value.toLowerCase(), s = $('fs').value, p = $('fp').value;
  [].forEach.call(document.querySelectorAll('tr.tn'), function (r) {
    var st = r.dataset.s || r.cells[1].textContent.trim();
    r.hidden = !((s === 'All' || st === s) && (p === 'All plans' || r.cells[2].textContent === p) && (!q || r.textContent.toLowerCase().indexOf(q) >= 0));
  });
}
['q', 'fs', 'fp'].forEach(function (i) { $(i).addEventListener('input', filt); });
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-act]'); if (!b) return;
  var k = b.dataset.act, t = b.dataset.t;
  if (k === 'suspend') { $('suN').textContent = t; A.open('suM'); }
  else if (k === 'resume') { $('rsN').textContent = t; A.open('rsM'); }
  else if (k === 'delete') { $('dlN').textContent = t; A.open('dlM'); }
  else if (k === 'cancel-delete') { $('cdN').textContent = t; A.open('cdM'); }
  else if (k === 'invite') A.toast('success', 'Invitation sent to ' + b.dataset.mail, 'The person can sign in with the link in the e-mail.');
});
$('suGo').onclick = function () { setStatus($('suN').textContent, 'Suspended'); A.close('suM'); A.toast('success', $('suN').textContent + ' is suspended', 'The change is recorded in the audit trail.'); };
$('rsGo').onclick = function () { setStatus($('rsN').textContent, 'Active'); A.close('rsM'); A.toast('success', $('rsN').textContent + ' is active again', 'The change is recorded in the audit trail.'); };
$('dlGo').onclick = function () {
  if (!A.validate($('fDel'))) return;
  setStatus($('dlN').textContent, 'Deleting'); $('delBan').hidden = false; A.close('dlM'); A.toast('warning', $('dlN').textContent + ' is being deleted', 'Its data is removed after ' + $('dd').value + ' days unless the deletion is cancelled.');
};
$('cdGo').onclick = function () { var r = rowOf($('cdN').textContent); setStatus($('cdN').textContent, (r && r.dataset.prev && r.dataset.prev !== 'Deleting') ? r.dataset.prev : 'Suspended'); $('delBan').hidden = true; A.close('cdM'); A.toast('success', 'Deletion cancelled', 'The tenant is back to its earlier status.'); };
function cnt() { var n = document.querySelectorAll('tr.tn').length; document.querySelector('.tbl-foot span').textContent = 'Showing ' + n + ' of ' + n + ' tenants'; }
function addTenant(n, plan, mail) {
  var tb = document.querySelector('tr.tn').parentNode, tr = document.createElement('tr'); tr.className = 'tn'; tr.dataset.s = 'Onboarding';
  tr.innerHTML = '<td><b><a href="HF-PADM-05-tenant-configuration.html">' + n + '</a></b><br><span class="mono muted">' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '</span></td><td></td><td>' + plan + '</td><td class="num">0</td><td class="num">0</td><td class="act"></td>';
  tb.appendChild(tr); tr.cells[1].innerHTML = badge('Onboarding'); fix(tr); cnt();
  var m = tr.querySelector('[data-mail]'); if (m) m.dataset.mail = mail;
  tr.style.background = 'var(--primary-50)'; tr.dataset.added = '1'; $('newBan').hidden = false; return tr;
}
$('nwGo').onclick = function () {
  $('dupErr').hidden = $('unErr').hidden = true;
  if (!A.validate($('fNew'))) return;
  var n = $('tn').value.trim();
  if (rowOf(n)) { $('dupErr').hidden = false; $('tn').closest('.field').classList.add('invalid'); $('tn').closest('.field').querySelector('.err span').textContent = 'A tenant with this name exists.'; return; }
  if ($('tr').value === 'India (Hyderabad)' && document.querySelectorAll('input[name=ti]')[2].checked) { $('unErr').hidden = false; return; }
  addTenant(n, $('tp').value, $('te').value); A.close('newD');
  A.toast('success', 'Invitation sent to ' + $('te').value, n + ' was created as Onboarding.');
};
window.onState = function (s) {
  [].forEach.call(document.querySelectorAll('tr[data-added]'), function (r) { if (s !== 'created') r.remove(); }); cnt();
  var h = rowOf('Hillview');
  if (s === 'deleting' || s === 'cancel-delete') { if (h.dataset.s !== 'Deleting') setStatus('Hillview Co-operative', 'Deleting'); $('delBan').hidden = false; }
  else if (h.dataset.s === 'Deleting' && s !== 'delete') { setStatus('Hillview Co-operative', 'Suspended'); $('delBan').hidden = true; }
  $('newBan').hidden = s !== 'created'; $('dupErr').hidden = s !== 'create-duplicate'; $('unErr').hidden = s !== 'create-unavailable';
  var f = $('tn').closest('.field'); f.classList.toggle('invalid', s === 'create-duplicate');
  if (s === 'create-duplicate') { $('tn').value = 'Hillview Co-operative'; $('te').value = 'admin@hillview.example'; f.querySelector('.err span').textContent = 'A tenant with this name exists.'; }
  if (s === 'create-unavailable') { $('tn').value = 'Northgate Residents Association'; $('te').value = 'chair@northgate.example'; $('tr').value = 'India (Hyderabad)'; document.querySelectorAll('input[name=ti]')[2].checked = true; }
  if (s === 'create') { $('tn').value = ''; $('te').value = ''; $('tr').value = 'India (Mumbai)'; document.querySelectorAll('input[name=ti]')[0].checked = true; }
  if (s === 'invite-sent') A.toast('success', 'Invitation sent to secretary@riverside.example', 'The person can sign in with the link in the e-mail.');
  if (s === 'created' && !rowOf('Northgate')) addTenant('Northgate Residents Association', 'Standard', 'chair@northgate.example');
};
"""
page('HF-PADM-04-tenants.html', 'Tenants', 'wf-04', sid('04'), 'wf-04-tenants.html',
     states(('list', 'Tenant list'), ('create', 'New tenant', 'list', 'newD'), ('suspend', 'Suspend a tenant', 'list', 'suM'), ('delete', 'Delete a tenant', 'list', 'dlM'),
            ('create-duplicate', 'Name already exists', 'list', 'newD'), ('create-unavailable', 'Tier or region not available', 'list', 'newD'),
            ('resume', 'Resume a tenant', 'list', 'rsM'), ('created', 'Tenant created', 'list'), ('invite-sent', 'Invitation sent again', 'list'), ('deleting', 'Tenant being deleted (waiting period)', 'list'),
            ('cancel-delete', 'Cancel a deletion', 'list', 'cdM'), ('empty', 'No tenants yet', 'empty')),
     main, modals, js, css, desc='Create, set up, suspend and delete tenants.')
