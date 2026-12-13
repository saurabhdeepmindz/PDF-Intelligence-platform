"""sh_08.py - WF-08 Sign-in and Application Keys, shared by both IAs (platform view with the tenant picker, tenant view for its own tenant).
make() is called from the thin module p08.py of each IA folder."""
import hfkit
from hfkit import *
from hfx import *

TENANTS = ['KCHSL (first tenant)', 'Deepmindz Demo', 'Riverside Societies Federation', 'Hillview Co-operative']
KEYS = {
    'KCHSL (first tenant)': [('Portal - production', 'pdfi_••••f3a1', 'Upload, status, results', '31 Dec 2027', 'Today 09:40', 'Active'), ('Portal - testing', 'pdfi_••••09bc', 'All operations', 'No expiry', '3 days ago', 'Active'),
                             ('Import script (old)', 'pdfi_••••2e10', 'Upload only', '30 Nov 2026', '1 Dec 2026', 'Expired'), ('Reporting tool', 'pdfi_••••77d2', 'Results (read only)', '30 Jun 2027', 'Never', 'Cancelled')],
    'Deepmindz Demo': [('Sandbox app', 'pdfi_••••a8c4', 'All operations', 'No expiry', 'Yesterday', 'Active')],
    'Hillview Co-operative': [('Hillview portal', 'pdfi_••••51de', 'Upload, status, results', '30 Sep 2027', '12 Nov 2026', 'Active')],
}
TONE_K = {'Active': 'b-success', 'Expired': 'b-danger', 'Cancelled': 'b-neutral'}
OPS = ['Upload, status, results', 'All operations', 'Results (read only)', 'Upload only']


def krows(lst):
    out = []
    for n, mask, ops, exp, last, s in lst:
        act = go('Cancel key', 'cancel-confirm', 'btn-outline') if s == 'Active' else (ro('cancelled') if s == 'Cancelled' else '<span class="muted">Create a new key</span>')
        out.append((f'kr st-{s.lower()}', [f'<b>{n}</b>', f'Access key<div class="mono muted">{mask}</div>', ops, exp, last, st(s, TONE_K[s]), act]))
    return out


def make():
    code = hfkit.IA['code']
    plat = code == 'PADM'
    head_cols = ['Application', 'Method', 'Allowed operations', 'Expiry', 'Last used', 'Status', 'act:Actions']
    if plat:
        sets = ''
        for t in TENANTS:
            if t in KEYS:
                sets += f'<div class="kset" data-t="{t}"{"" if t == TENANTS[0] else " hidden"}>' + card('Keys of this tenant', tbl(head_cols, krows(KEYS[t])) + pager(len(KEYS[t]), len(KEYS[t]), 1, 1, 'keys'),
                          'Each key belongs to one tenant and one application. A key is shown in full only once, when it is created', pad=False) + '</div>'
            else:
                sets += f'<div class="kset" data-t="{t}" hidden>' + card('', empty('No keys yet', 'This tenant has no application keys. Create the first key for its application.', 'key', opn('New key', 'kyD', 'btn-primary', 'plus', False))) + '</div>'
        sub = 'Keys and sign-in methods of the chosen tenant. Choose one tenant at a time.'
    else:
        sets = '<div class="kset">' + card('Keys of this tenant', tbl(head_cols, krows(KEYS[TENANTS[0]])) + pager(4, 4, 1, 1, 'keys'),
                                           'Each key belongs to one tenant and one application. A key is shown in full only once, when it is created', pad=False) + '</div>'
        sub = "Your organisation's application keys and single sign-in."
    picker_html = picker(TENANTS, 'tp', TENANTS[0], 'Viewing tenant', 'One tenant at a time. ' + dec('P-D4')) if plat else ''
    susp = '' if plat else suspended_banner('suBan', 'Keys can still be listed and cancelled.')
    kempty = '<div id="kEmpty" hidden>' + card('', empty('No keys yet', 'Keys of your applications appear here. Create the first key for an application.', 'key', opn('New key', 'kyD', 'btn-primary', 'plus', False))) + '</div>'
    expal = '<div id="exAl" hidden class="rb">' + alert('warning', 'The key "Import script (old)" expired on 30 Nov 2026', 'An expired key is refused. Create a new key for the application and hand it over safely.', 'alert') + '</div>'
    links = card('Secure links', '<div class="form-grid">' + fld('ls', 'Lifetime of a secure link', '15 minutes (default)', False, 'Per tenant. The longest allowed is 24 hours.', 'select',
                 ['15 minutes (default)', '1 hour', '6 hours', '24 hours (longest)']) + '</div>' + assume('Access keys first, with an optional expiry date. Client credential and signed request are listed but cannot be chosen until agreed. Secure links last 15 minutes by default and 24 hours at most.', ['P-D14', 'P-D15']),
                 'How long a link to a document stays valid')
    keys = susp + expal + '<div id="kMain">' + sets + links + '</div>' + kempty
    sso = '<div id="ssoFail" hidden class="rb">' + alert('danger', 'The test sign-in failed', 'The issuer https://login.society.example answered, but the signing certificate does not match society-signing-2026.pem. Nothing was saved. Check the certificate and test again.', 'alertC') + '</div>' + \
        card("Sign in with the organisation's own service", '<form id="fSso" novalidate class="form-grid">' + fld('sm', 'Identity method', 'Single sign-on (OpenID Connect)', False, '', 'select', ['Single sign-on (OpenID Connect)', 'Single sign-on (SAML)']) +
             fld('si', 'Trusted issuer', 'https://login.society.example', True, '', 'input') + fld('sc', 'Signing certificate', 'society-signing-2026.pem', True, 'Type a file name. The real product uploads the certificate.', 'input') +
             fld('sa', 'User attributes used', 'e-mail, name, role', True, '', 'input') + '</form>' +
             '<div class="row-flex" style="margin-top:16px">' + btn('Test the connection', 'btn-outline', '', 'id="ssoTest"', False) + btn('Save', 'btn-primary', 'save', 'id="ssoSave"', False) + '</div>' +
             '<div class="note-box" style="margin-top:16px"><b>What is accepted</b>A sign-in proof is accepted only if it is correctly signed, not expired and issued for this tenant. Each sign-in is recorded.</div>' +
             assume('Which sign-in service the organisation uses is the first assumption; the platform administrator accounts need a stronger sign-in.', ['P-D2']),
             'People sign in to the console and to embedded screens through this service')
    main = crumbs('People and Access', 'Sign-in and Application Keys') + head('Sign-in and Application Keys', sub, opn('New key', 'kyD', 'btn-primary', 'plus', False)) + picker_html + \
        subtabs(('keys', 'Application keys'), ('sso', 'Single sign-in')) + views(keys=keys, sso=sso)
    # dialogs
    create = drawer('kyD', 'New application key', '<form id="fKey" novalidate class="stack"><p class="muted" style="margin:0">Each key belongs to one application.</p>' +
                    fld('kn', 'Application name', '', True, 'A name that already has an active key is refused', 'input') +
                    '<div><b>Method</b>' + rcards('km', [('Access key', 'The first method; use it for the application.'), ('Client credential', 'Later - not agreed yet.', True), ('Signed request', 'Later - not agreed yet.', True)], 0) + '</div>' +
                    fld('ko', 'Allowed operations', OPS[0], False, 'Optional list of operations', 'select', OPS) + fld('kx', 'Expiry date (optional)', '', False, 'Leave empty for no expiry. Today is 10 Dec 2026.', 'input', type='date') + '</form>',
                    '<button class="btn btn-neutral" type="button" data-close="kyD">Cancel</button><button class="btn btn-primary" type="button" id="kyGo">Create key</button>')
    shown = drawer('scD', 'Key created', '<div class="stack"><div id="scNote">' + alert('warning', 'Copy this key now', 'It is shown only once and cannot be shown again. If it is lost, cancel the key and create a new one.', 'alert') + '</div>' +
                   '<div class="note-box mono" style="word-break:break-all">pdfi_live_7c91d2e4a60b4f3c9a1e5d8b02f6a437</div>' +
                   btn('Copy', 'btn-neutral', 'copy', 'data-toast="info|The key would be copied|Paste it where the developer can reach it safely."') +
                   '<label class="check"><input type="checkbox" id="saved"> I have saved it</label></div>',
                   '<button class="btn btn-primary" type="button" id="scGo" aria-disabled="true">Done</button>')
    cancel = modal('cnM', 'Cancel the key of Portal - production?', alert('danger', 'What happens', 'The application can no longer use this key. This cannot be undone; create a new key instead. The cancellation is recorded in the audit trail.', 'alertC'),
                   '<button class="btn btn-neutral" type="button" data-close="cnM">Keep the key</button><button class="btn btn-danger" type="button" id="cnGo">Cancel key</button>')
    css = '.check input{width:16px;height:16px;accent-color:var(--primary-600)} tr.kr.st-expired td:first-child{box-shadow:inset 3px 0 0 var(--danger-default)}'
    js = r"""
function bad(id, msg) { var f = $(id).closest('.field'); f.classList.add('invalid'); f.querySelector('.err span').textContent = msg; $(id).focus(); }
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-toast]'); if (!t) return; var p = t.getAttribute('data-toast').split('|'); A.toast(p[0], p[1], p[2]);
});
function showSet(v) { var any = false; [].forEach.call(document.querySelectorAll('.kset[data-t]'), function (s) { s.hidden = s.getAttribute('data-t') !== v; }); }
if ($('tp')) $('tp').addEventListener('change', function () { showSet(this.value); $('kEmpty').hidden = true; $('kMain').hidden = false; });
$('kyGo').onclick = function () {
  if (!A.validate($('fKey'))) return;
  if ($('kn').value.trim().toLowerCase() === 'portal - production') return bad('kn', 'This application already has an active key.');
  if ($('kx').value && $('kx').value < '2026-12-10') return bad('kx', 'The expiry date must be in the future.');
  A.close('kyD'); A.open('scD');
};
$('saved').addEventListener('change', function () { $('scGo').setAttribute('aria-disabled', this.checked ? 'false' : 'true'); });
$('scGo').onclick = function () { if ($('scGo').getAttribute('aria-disabled') === 'true') { A.toast('warning', 'Confirm that you saved the key', 'It cannot be shown again.'); return; } A.close('scD'); A.toast('success', 'Done', 'From now on the key is shown only in masked form.'); };
$('cnGo').onclick = function () { A.close('cnM'); A.toast('success', 'The key of Portal - production is cancelled', 'The change is recorded in the audit trail.'); };
$('ssoTest').onclick = function () { A.toast('success', 'Connection works', 'A test sign-in with ' + $('si').value + ' was accepted.'); };
$('ssoSave').onclick = function () {
  if (!A.validate($('fSso'))) return;
  if (!/^https:\/\/\S+\.\S+/.test($('si').value)) return bad('si', 'Enter the issuer address, starting with https://.');
  A.toast('success', 'Single sign-in settings saved', 'People use them at their next sign-in.');
};
window.onState = function (s) {
  $('exAl').hidden = s !== 'expired'; $('ssoFail').hidden = s !== 'sso-test-failed';
  if ($('suBan')) $('suBan').hidden = s !== 'suspended';
  $('kEmpty').hidden = s !== 'empty'; $('kMain').hidden = s === 'empty';
  if ($('tp') && ['keys', 'create', 'created', 'cancel-confirm', 'expired'].indexOf(s) >= 0) { $('tp').value = 'KCHSL (first tenant)'; showSet('KCHSL (first tenant)'); }
  if ($('tp') && s === 'empty') $('tp').value = 'Riverside Societies Federation';
  if (s === 'created') $('saved').checked = false;
};
"""
    sts = [('keys', 'Application keys'), ('create', 'New key', 'keys', 'kyD'), ('created', 'Key created', 'keys', 'scD'), ('sso', 'Single sign-in'),
           ('cancel-confirm', 'Cancel a key', 'keys', 'cnM'), ('expired', 'Expired key', 'keys'), ('empty', 'No keys yet', 'keys'), ('sso-test-failed', 'Sign-in test failed', 'sso')]
    if not plat:
        sts.append(('suspended', 'Tenant suspended', 'keys'))
    page(f'HF-{code}-08-sign-in-and-application-keys.html', 'Sign-in and Application Keys', 'wf-08', sid('08'), 'wf-08-sign-in-and-application-keys.html', states(*sts), main, create + shown + cancel, js, css,
         desc='Create and cancel application keys and set up single sign-in.' + (' Platform view with the tenant picker.' if plat else ' Tenant view: own tenant only.'))
