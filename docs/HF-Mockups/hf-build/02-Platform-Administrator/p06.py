from hfkit import *
from hfx import *

tier = card('Isolation tier', rcards('tier', [('Shared', 'Own records inside shared stores; the lowest cost.'), ('Dedicated database', 'Own database; shared processing.'),
        ('Fully dedicated', 'Own deployment of the whole platform.')], 0) +
        '<p class="help" style="margin:12px 0 0">' + ic('info', 'sm') + 'Chosen when the tenant is created. A tier is changed only by a planned move.</p>',
        'Chosen when the tenant is created; every feature behaves the same in every tier', right=opn('Plan a move to another tier', 'moveD'))
keys = card('Keys', tbl(['Key', 'Reference', 'Status', 'Last rotated', 'act:Actions'], [
    ['Encryption key', '<span class="mono">kms-key-kchsl-01</span>', st('Valid', 'b-success'), '12 Nov 2026', btn('Test', extra='onclick="HF.toast(\'success\',\'Key tested\',\'kms-key-kchsl-01 was tested and works.\')"') + opn('Withdraw', 'wdM')],
    ['AI provider key', '<span class="mono">sk-••••••••3f9a</span>', st('Valid', 'b-success'), '02 Oct 2026', btn('Test', extra='onclick="HF.toast(\'success\',\'Key tested\',\'sk-••••••••3f9a was tested and works.\')"') + opn('Withdraw', 'wdM')]]),
    'Supplied by the tenant; shown only in masked form and never written to logs', right=opn('Add key', 'keyD', 'btn-neutral', 'plus'), pad=False)
region = card('Data region', '<div class="form-grid">' + fld('rg', 'Region', 'India (Mumbai)', False, 'Storage, processing and AI services outside this location are refused', 'select', ['India (Mumbai)', 'India (Hyderabad)']) +
        fld('rgs', 'Applies to', 'Data, processing and AI services', False, '', 'select', ['Data, processing and AI services', 'Data only']) +
        fld('rgw', 'Where the data sits now', 'India (Mumbai), 3 stores', False, '', 'input').replace('<input ', '<input readonly ') + '</div>' +
        '<div style="margin-top:16px">' + btn('Change region', 'btn-outline', '', 'data-open="regM"') + '</div>' +
        assume('Only India is offered and backups stay in the chosen region.', ['P-D12']) +
        '<p class="help" style="margin:12px 0 0">' + ic('info', 'sm') + 'Changing the region is a controlled operation and is recorded in the audit trail.</p>',
        'Pins data and processing to a region; shows where the data sits now')

main = crumbs(('Tenants', href('WF-04')), ('KCHSL (first tenant)', href('WF-05')), 'Isolation, Keys and Region') + head('Isolation, Keys and Region',
        'How KCHSL (first tenant) is kept apart, which keys protect it and where its data stays') + '<div data-view="overview">' + tier + keys + region + '</div>'

modals = (
    modal('wdM', 'Withdraw the encryption key?',
          alert('danger', 'What becomes unavailable', 'Stored documents, results and search data protected by this key cannot be read until a key is supplied again. New uploads will be refused.', 'alertC'),
          '<button class="btn btn-neutral" type="button" data-close="wdM">Cancel</button><button class="btn btn-danger" type="button" id="wdGo">Withdraw key</button>') +
    drawer('keyD', 'Add key', '<form id="fKey" novalidate class="stack"><p class="muted" style="margin:0">The value is shown only once, then masked.</p>'
           '<div id="ktErr" hidden>' + alert('danger', 'The key failed its test and was refused', 'The key service did not accept this value: the key could not decrypt a test message. Check the value and try again.', 'alertC') + '</div>' +
           fld('kt', 'Key type', 'Encryption key', False, '', 'select', ['Encryption key', 'AI provider key']) + fld('kr', 'Reference', '', True, '', 'input') +
           fld('kv', 'Key value', '', True, '', 'input', type='password') + '</form>',
           '<button class="btn btn-neutral" type="button" data-close="keyD">Cancel</button><button class="btn btn-primary" type="button" id="kGo">Add key</button>') +
    drawer('moveD', 'Plan a move to another tier', '<p class="muted" style="margin:0 0 12px">Features behave the same in every tier.</p><form id="fMv" novalidate class="stack">' +
           fld('mc', 'Current tier', 'Shared', False, '', 'input').replace('<input ', '<input readonly ') +
           fld('mt', 'Move to', 'Dedicated database', True, '', 'select', ['Shared', 'Dedicated database', 'Fully dedicated']) + '</form>',
           '<button class="btn btn-neutral" type="button" data-close="moveD">Cancel</button><button class="btn btn-primary" type="button" id="mGo">Plan the move</button>') +
    modal('regM', 'Change the data region to India (Hyderabad)?',
          alert('warning', 'A controlled operation', 'Changing the region is a controlled operation: the data is moved in the background and the change is recorded in the audit trail.', 'alert'),
          '<button class="btn btn-neutral" type="button" data-close="regM">Cancel</button><button class="btn btn-primary" type="button" id="rGo">Change region</button>'))
js = r"""
$('wdGo').onclick = function () { A.close('wdM'); A.toast('success', 'Key withdrawn', 'The change is recorded in the audit trail.'); };
$('kGo').onclick = function () {
  if (!A.validate($('fKey'))) return;
  if (/^bad/i.test($('kv').value)) { $('ktErr').hidden = false; return; }
  $('ktErr').hidden = true; A.close('keyD'); A.toast('success', 'Key added', 'It is shown only in masked form and is never written to logs.');
};
$('mGo').onclick = function () {
  if ($('mt').value === 'Shared') { A.toast('warning', 'Choose a different tier from the current one.'); return; }
  A.close('moveD'); A.toast('success', 'Move planned', 'The platform team is told and it is recorded in the audit trail.');
};
$('rGo').onclick = function () { A.close('regM'); A.toast('success', 'Region change started', 'The data is moved in the background.'); };
window.onState = function (s) {
  $('ktErr').hidden = s !== 'key-test-failed';
  if (s === 'key-test-failed') { $('kr').value = 'kms-key-kchsl-02'; $('kv').value = 'bad-value'; $('kt').value = 'Encryption key'; }
};
"""
page('HF-PADM-06-isolation-keys-and-region.html', 'Isolation, Keys and Region', 'wf-06', sid('06'), 'wf-06-isolation-keys-and-region.html',
     states(('overview', 'Overview'), ('withdraw', 'Withdraw a key', 'overview', 'wdM'), ('add-key', 'Add a key', 'overview', 'keyD'), ('key-test-failed', 'Key test failed', 'overview', 'keyD'),
            ('plan-move', 'Plan a tier move', 'overview', 'moveD'), ('region-change', 'Change region', 'overview', 'regM')),
     main, modals, js, desc='See how the tenant is kept apart, which keys protect it and where its data stays.')
