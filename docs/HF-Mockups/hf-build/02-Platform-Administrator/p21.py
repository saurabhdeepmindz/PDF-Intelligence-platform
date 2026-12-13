from hfkit import *
from hfx import *

vers = '<div id="endBan" hidden class="rb">' + alert('warning', 'Version v0 (beta) ends soon', 'v0 (beta) is deprecated and stops working on 31 Mar 2027. Callers receive a warning on every response; developers should move to v1.', 'alert') + '</div>' + \
    card('', tbl(['Version', 'Status', 'Ends', 'act:Actions'], [
        ['<b>v1</b>', st('Current', 'b-success'), 'No end date', opn('Change log', 'logD')],
        ['<b>v0 (beta)</b>', st('Deprecated', 'b-warning'), '31 Mar 2027', opn('Change log', 'logD')]]), pad=False) + \
    card('Deprecation policy', '<div class="form-grid">' + fld('pol', 'Minimum support period', '12 months', False, 'How long an old version is kept after a new one is released', 'select', ['3 months', '6 months', '12 months', '18 months', '24 months']) + '</div>' +
         '<div style="margin-top:12px">' + toastbtn('Save', 'success', 'Minimum support period is now 12 months', 'It applies to versions deprecated from now on.', 'btn-primary', '', False) + '</div>' +
         assume('Twelve months after the successor is released; rate limits as on Plans and Quotas.', ['P-D25', 'CQ-18']), 'An old version is kept for a published period before it ends')
lim = card('', tbl(['Plan', 'num:Per minute', 'num:Per day', 'act:Actions'], [
    ['<b>Trial</b>', '30 / min', '2,000 / day', opn('Edit', 'rlD')], ['<b>Standard</b>', '120 / min', '50,000 / day', opn('Edit', 'rlD')], ['<b>Enterprise</b>', 'Agreed', 'Agreed', opn('Edit', 'rlD')]]), pad=False) + \
    '<div class="note-box"><b>Headers and repeats</b>Every response shows the limit and what is left. A refused request says when to try again. A repeated request carries a label and is carried out only once.</div>'
main = crumbs('Developer Services', 'API Versions and Limits') + head('API Versions and Limits', 'Which versions of the interface are live, and the rate limits of each plan. An old version is kept for a published period before it ends.',
        opn('Add a version', 'avD', 'btn-primary', 'plus', False)) + subtabs(('versions', 'Versions'), ('limits', 'Rate limits')) + views(versions=vers, limits=lim)
modals = drawer('avD', 'Add a version', '<form id="fAv" novalidate class="stack">' + fld('av', 'Version', '', True, 'Use the form v2, v3 and so on', 'input') +
                '<label class="switch"><input type="checkbox" checked><span class="track"></span><span class="lbl"><b>Make it the current version</b><small>The present one is deprecated and ends after the support period.</small></span></label></form>',
                '<button class="btn btn-neutral" type="button" data-close="avD">Cancel</button><button class="btn btn-primary" type="button" id="avGo">Add version</button>') + \
    drawer('logD', 'Change log of v1', '<ul style="margin:0;padding-left:18px"><li>Added document search</li><li>Added the feedback calls</li><li>Paging made consistent</li></ul><p class="help" style="margin:12px 0 0">Sample entries.</p>', '<button class="btn btn-neutral" type="button" data-close="logD">Close</button>') + \
    drawer('rlD', 'Rate limits of Standard', '<form id="fRl" novalidate class="stack"><p class="muted" style="margin:0">Applies to every tenant on this plan.</p>' + fld('rm', 'Requests per minute', '120', True, '', 'input') + fld('rd', 'Requests per day', '50,000', True, '', 'input') + '</form>',
           '<button class="btn btn-neutral" type="button" data-close="rlD">Cancel</button><button class="btn btn-primary" type="button" id="rlGo">Save limits</button>')
js = r"""
function bad(id, msg) { var f = $(id).closest('.field'); f.classList.add('invalid'); f.querySelector('.err span').textContent = msg; }
$('avGo').onclick = function () {
  if (!A.validate($('fAv'))) return;
  if (!/^v\d+$/i.test($('av').value.trim())) { bad('av', 'Use the form v2, v3 and so on.'); return; }
  A.close('avD'); A.toast('success', $('av').value.trim().toLowerCase() + ' added', 'The change is recorded in the audit trail.');
};
$('rlGo').onclick = function () {
  if (!A.validate($('fRl'))) return;
  var m = +$('rm').value.replace(/,/g, ''), d = +$('rd').value.replace(/,/g, '');
  if (!(m > 0)) { bad('rm', 'Enter a whole number above zero.'); return; }
  if (!(d > 0)) { bad('rd', 'Enter a whole number above zero.'); return; }
  if (d < m) { bad('rd', 'The daily limit cannot be lower than the per-minute limit.'); return; }
  A.close('rlD'); A.toast('success', 'Standard limits saved', 'They apply to new requests at once.');
};
window.onState = function (s) { $('endBan').hidden = s !== 'ending-soon'; };
"""
page('HF-PADM-21-api-versions-and-limits.html', 'API Versions and Limits', 'wf-21', sid('21'), 'wf-21-api-versions-and-limits.html',
     states(('versions', 'Versions'), ('limits', 'Rate limits'), ('ending-soon', 'Version ending soon', 'versions')),
     main, modals, js, desc='Manage the live versions of the interface and the rate limits of each plan.')
