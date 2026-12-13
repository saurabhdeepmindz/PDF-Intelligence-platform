from hfkit import *
from hfx import *

LIFE = ['5 minutes', '15 minutes', '1 hour', '24 hours', '7 days']
enc = card('Encryption', '<div class="form-grid">' + fld('rot', 'Key rotation period', 'Every 12 months', False, '', 'select', ['Every 3 months', 'Every 6 months', 'Every 12 months']) +
           fld('src', 'Key source', 'Platform managed', False, '', 'select', ['Platform managed', 'Supplied by the tenant']) + '</div>' +
           '<div style="margin-top:16px">' + kvs(('Last rotation', '12 Nov 2026'), ('Status', 'Encrypted'), ('Key identifier', '<span class="mono">kid-2026-11</span>')) + '</div>',
           'Data in transit and at rest is always encrypted; keys are never shown in logs, screens or exports')
links = card('Secure links', '<div class="form-grid">' + fld('ldef', 'Default lifetime', '15 minutes', False, '', 'select', LIFE) + fld('lmax', 'Longest lifetime allowed', '24 hours', False, '', 'select', LIFE) + '</div>' +
             assume('Default 15 minutes and longest 24 hours, set per tenant.', ['P-D15']) +
             '<div class="note-box"><b>Link rules</b>A link works for one item only. An expired or changed link is refused and says which. An authorised person can cancel a link early.</div>',
             'Signed links for download and preview that expire')
net = card('Network allow-list', tbl(['Address or range', 'Note', 'Applies to', 'act:Actions'], [
    ['<span class="mono">203.0.113.0/24</span>', 'Head office', 'Console and API', toastbtn('Remove', 'warning', 'Remove 203.0.113.0/24?', 'Requests from this range are refused once you save.')],
    ['<span class="mono">198.51.100.17</span>', 'Portal server', 'API only', toastbtn('Remove', 'warning', 'Remove 198.51.100.17?', 'Requests from this address are refused once you save.')]]),
    'Requests from other addresses are refused even when the sign-in proof is valid', right=go('Blocked attempts', 'blocked') + opn('Add address', 'addrD', 'btn-neutral', 'plus'), pad=False)
rot = '<div id="rotBanner" hidden class="rb">' + alert('info', 'Key rotation in progress', 'The encryption key is being rotated. Data stays readable; the status changes to Encrypted when it is done.' +
      '<div style="margin-top:8px">' + progress('Re-encrypting stored data', '64%', 64) + '</div>', 'refresh') + '</div>'
blocked = card('Blocked attempts', tbl(['When', 'Address', 'Applies to', 'num:Attempts', 'Reason'], [
    ['Today 09:58', '<span class="mono">192.0.2.44</span>', 'Console', '14', 'Not in the allow-list'],
    ['Today 07:31', '<span class="mono">192.0.2.90</span>', 'API', '3', 'Not in the allow-list'],
    ['Yesterday 22:14', '<span class="mono">203.0.113.250</span>', 'Console', '1', 'Not in the allow-list']]) + pager(3, 3, 1, 1, 'refused requests'),
    'Requests refused because the address is not in the list (read only)', right=ro('records of refused requests') + go('Back to settings', 'settings'), pad=False)
head_actions = btn('Discard changes', 'btn-neutral', '', 'id="disc"', False) + btn('Save', 'btn-primary', 'check', 'id="saveS"', False)
main = crumbs('Access and Security', 'Security Settings') + head('Security Settings', 'Encryption, secure links and network access. Only the platform administrator changes them.', head_actions.replace(ic('check'), ic('checkC'))) + \
    views(settings=rot + enc + links + net, blocked=blocked)
modals = modal('lockM', 'This list would block you', alert('warning', 'Your own address is not in the list',
        'Your current address <span class="mono">203.0.113.24</span> is not in this list. If you save it you will lose access to the console.', 'alert'),
        '<button class="btn btn-neutral" type="button" data-close="lockM">Back</button><button class="btn btn-primary" type="button" id="lockGo">Save anyway</button>') + \
    drawer('addrD', 'Add address', '<form id="fAd" novalidate class="stack"><p class="muted" style="margin:0">A single address or a range.</p>' + fld('aa', 'Address or range', '', True, 'For example 203.0.113.0/24', 'input') +
           fld('an', 'Note', '', False, '', 'input') + fld('as', 'Applies to', 'Console and API', False, '', 'select', ['Console and API', 'API only', 'Console only']) + '</form>',
           '<button class="btn btn-neutral" type="button" data-close="addrD">Cancel</button><button class="btn btn-primary" type="button" id="adGo">Add address</button>')
js = r"""
var rank = {'5 minutes': 5, '15 minutes': 15, '1 hour': 60, '24 hours': 1440, '7 days': 10080};
$('saveS').onclick = function () {
  if (rank[$('ldef').value] > rank[$('lmax').value]) { A.toast('warning', 'The default lifetime of a link cannot be longer than the longest lifetime allowed.'); return; }
  A.toast('success', 'Security settings saved', 'The change is recorded in the audit trail.');
};
$('disc').onclick = function () { A.toast('info', 'Your unsaved changes are discarded.'); };
$('lockGo').onclick = function () { A.close('lockM'); A.toast('success', 'Security settings saved', 'The change is recorded in the audit trail.'); };
$('adGo').onclick = function () {
  var f = $('fAd'), v = $('aa').value.trim();
  if (!A.validate(f)) return;
  if (!/^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/.test(v)) { var fl = $('aa').closest('.field'); fl.classList.add('invalid'); fl.querySelector('.err span').textContent = 'Enter an address such as 198.51.100.17 or a range such as 203.0.113.0/24.'; return; }
  A.close('addrD'); A.toast('success', v + ' added', 'Save to apply the list.');
};
window.onState = function (s) { $('rotBanner').hidden = s !== 'rotating'; };
"""
page('HF-PADM-09-security-settings.html', 'Security Settings', 'wf-09', sid('09'), 'wf-09-security-settings.html',
     states(('settings', 'Settings'), ('warning', 'Lock-out warning', 'settings', 'lockM'), ('rotating', 'Rotation in progress', 'settings'), ('blocked', 'Blocked attempts')),
     main, modals, js, desc='Settings that protect the data of the platform. Only the platform administrator changes them.')
