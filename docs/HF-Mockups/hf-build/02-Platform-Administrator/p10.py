from hfkit import *
from hfx import *

prov = card('', tbl(['Provider', 'Where it runs', 'Status', 'Credential', 'Used by', 'act:Actions'], [
    ['<b>Provider A (cloud)</b>', 'Hosted by the provider', st('Healthy'), '<span class="mono">sk-••••4d1e</span>', 'Platform', toastbtn('Test', 'success', 'Provider A (cloud) answered the test request', 'It is marked healthy.') + toastbtn('Switch off', 'warning', 'Switch off Provider A (cloud)?', 'It is used by routing for Structure a document and Answer a question.')],
    ['<b>Provider B (cloud)</b>', 'Hosted by the provider', '<span id="pbS">' + st('Slow') + '</span>', '<span class="mono">sk-••••90ab</span>', 'Platform', toastbtn('Test', 'success', 'Provider B (cloud) answered the test request', 'It is marked healthy.') + toastbtn('Switch off', 'warning', 'Switch off Provider B (cloud)?', 'It is used by routing for Summarise.')],
    ['<b>Local model set</b>', "Inside the customer's network", st('Healthy'), 'No key needed', 'KCHSL, Deepmindz Demo', toastbtn('Test', 'success', 'Local model set answered the test request', 'It is marked healthy.') + toastbtn('Switch off', 'warning', 'Switch off Local model set?', 'It is used by routing for Summarise as backup.')]]), pad=False)
down = '<div id="pdBanner" hidden class="rb">' + alert('danger', 'Provider B (cloud) is down', 'It did not answer the last 3 test requests. Tasks whose first choice is Provider B use their backup. Tenants set to never fall back are refused until it is back.', 'alertC') + '</div>'
note = '<div class="note-box"><b>Private model</b>A private model is reached without sending any text outside the customer\'s network. A tenant set to private models makes no outside call.</div>'
asm = assume('One cloud provider and one private model first, chosen per tenant. Provider B is shown as an example of a further provider.', ['P-D18'])
prov_view = down + prov + note + asm
route = card('Routing', tbl(['Task', 'First choice', 'Backup', 'No fall-back for', 'act:Actions'], [
    ['<b>Structure a document</b>', 'Provider A (cloud)', 'Provider B (cloud)', 'None', opn('Edit', 'routeD')],
    ['<b>Summarise</b>', 'Provider B (cloud)', 'Local model set', 'Hillview Co-operative', opn('Edit', 'routeD')],
    ['<b>Answer a question</b>', 'Provider A (cloud)', 'Provider B (cloud)', 'None', opn('Edit', 'routeD')]]),
    'A task is sent to its first choice; a backup answers when the first fails or is too slow. A tenant listed under No fall-back is never moved to another provider.', pad=False)
main = crumbs('AI Models', 'AI Providers and Routing') + head('AI Providers and Routing', 'Which AI services the platform may use, and which one answers each task. Only the platform administrator uses this screen.',
        opn('Add provider', 'addD', 'btn-primary', 'plus', False)) + subtabs(('providers', 'Providers'), ('routing', 'Routing and fall-back')) + views(providers=prov_view, routing=route)
modals = drawer('addD', 'Add an AI provider', '<form id="fPr" novalidate class="stack"><p class="muted" style="margin:0">The credential is stored securely and is never shown in full.</p>'
        '<div id="ptErr" hidden>' + alert('danger', 'Provider C (cloud) could not be reached', 'The test request got no answer. Check the credential and try again; nothing was added.', 'alertC') + '</div>' +
        fld('pn', 'Provider', 'Provider C (cloud)', False, '', 'select', ['Provider C (cloud)', 'Provider D (cloud)', 'Local model set']) +
        fld('pk', 'Where it runs', 'Outside provider', False, '', 'select', ['Outside provider', 'Self-hosted']) +
        fld('pc', 'Credential', '', True, 'Stored securely and never shown in full.', 'input', type='password') + '</form>',
        '<button class="btn btn-neutral" type="button" data-close="addD">Cancel</button><button class="btn btn-primary" type="button" id="paGo">Test and add provider</button>') + \
    drawer('routeD', 'Routing: Structure a document', '<form id="fRt" novalidate class="stack"><p class="muted" style="margin:0">First choice, backup, and tenants that must never fall back.</p>' +
           fld('rf', 'First choice', 'Provider A (cloud)', False, '', 'select', ['Provider A (cloud)', 'Provider B (cloud)', 'Local model set']) +
           fld('rb', 'Backup', 'Provider B (cloud)', False, '', 'select', ['Provider A (cloud)', 'Provider B (cloud)', 'Local model set']) +
           fld('rn', 'No fall-back for', 'None', False, '', 'select', ['None', 'KCHSL', 'Hillview Co-operative', 'Deepmindz Demo']) + '</form>',
           '<button class="btn btn-neutral" type="button" data-close="routeD">Cancel</button><button class="btn btn-primary" type="button" id="rtGo">Save routing</button>')
js = r"""
$('paGo').onclick = function () {
  if (!A.validate($('fPr'))) return;
  if (/^bad/i.test($('pc').value)) { $('ptErr').hidden = false; return; }
  $('ptErr').hidden = true; A.close('addD'); A.toast('success', 'Provider added', 'The credential is stored securely and is never shown in full.');
};
$('rtGo').onclick = function () {
  if ($('rf').value === $('rb').value) { A.toast('danger', 'The backup must be a different provider from the first choice.'); return; }
  A.close('routeD'); A.toast('success', 'Routing saved', 'It applies to the next request.');
};
window.onState = function (s) {
  $('pdBanner').hidden = s !== 'provider-down';
  $('pbS').innerHTML = s === 'provider-down' ? '<span class="badge b-danger">Down</span>' : '<span class="badge b-warning">Slow</span>';
  $('ptErr').hidden = s !== 'test-failed';
  if (s === 'test-failed') $('pc').value = 'bad-credential';
};
"""
page('HF-PADM-10-ai-providers-and-routing.html', 'AI Providers and Routing', 'wf-10', sid('10'), 'wf-10-ai-providers-and-routing.html',
     states(('providers', 'Providers'), ('routing', 'Routing'), ('add', 'Add a provider', 'providers', 'addD'), ('test-failed', 'Test connection failed', 'providers', 'addD'),
            ('provider-down', 'Provider down', 'providers'), ('routing-edit', 'Edit routing', 'routing', 'routeD')),
     main, modals, js, desc='Choose the AI providers the platform may use and which one answers each task.')
