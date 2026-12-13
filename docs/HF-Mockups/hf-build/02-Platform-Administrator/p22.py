from hfkit import *
from hfx import *

eng = card('', tbl(['Engine', 'Kind', 'Allowed', 'Default', 'act:Actions'], [
    ['<b>Offline text recognition</b>', badge('Offline', 'b-success plain'), 'Allowed for all', st('Default', 'b-success'), opn('Edit', 'enD')],
    ['<b>Cloud engine A</b>', badge('Cloud', 'b-primary plain'), 'Only tenants that allow it (1)', '', opn('Edit', 'enD')],
    ['<b>Cloud engine B</b>', badge('Cloud', 'b-primary plain'), 'Not enabled', '', opn('Edit', 'enD')]]), pad=False) + \
    '<div class="note-box" style="margin-bottom:16px"><b>Clouds</b>A cloud engine is used only when the tenant allows it; an offline engine always stays available.</div>' + \
    assume('Offline engine for all; one cloud engine only where the tenant allows it.', ['P-D26', 'CQ-19'])
sto = '<div id="cfBan" hidden class="rb">' + alert('danger', 'Network folder could not connect', 'The back end did not answer the connection check. Check the address and the access details, then test again. Files already stored are not affected.', 'alertC') + '</div>' + \
    card('', tbl(['Back end', 'Status', 'Used by', 'act:Actions'], [
        ['<b>Local disk</b>', st('Connected', 'b-success'), 'Demo environment', toastbtn('Test connection', 'success', 'Local disk: connection works', 'A test file was written and read back.')],
        ['<b>S3-compatible storage</b>', st('Connected', 'b-success'), 'Hosted platform', toastbtn('Test connection', 'success', 'S3-compatible storage: connection works', 'A test file was written and read back.')],
        ['<b>Network folder</b>', '<span id="nfS">' + st('Not set up', 'b-neutral') + '</span>', '-', toastbtn('Test connection', 'danger', 'Network folder: could not connect', 'Check the address and the access details, then test again.')]]), 'Checked at start-up and on request', pad=False) + \
    assume('Storage on the hosted platform; the hosting choice itself is an open HLD query.', ['P-D26'])
main = crumbs('Engines', 'Engines and Storage') + head('Engines and Storage', 'A cloud engine is used only when the tenant allows it; an offline engine always stays available.', opn('Add an engine', 'aeD', 'btn-primary', 'plus', False)) + \
    subtabs(('engines', 'Text-recognition engines'), ('storage', 'Storage back ends')) + views(engines=eng, storage=sto)
modals = drawer('enD', 'Cloud engine A', '<form id="fEn" novalidate class="stack"><p class="muted" style="margin:0">Who may use this engine.</p>' + fld('al', 'Allowed', 'Only tenants that allow it', False, '', 'select', ['Allowed for all', 'Only tenants that allow it', 'Not enabled']) +
                '<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:600;font-size:var(--fs-2);margin-bottom:6px">Tenants that allow this engine</legend>' +
                ''.join(f'<label class="check" style="margin-bottom:6px"><input type="checkbox"{" checked" if i == 0 else ""}> {n}</label>' for i, n in enumerate(['KCHSL (first tenant)', 'Deepmindz Demo', 'Riverside Societies Federation', 'Hillview Co-operative'])) + '</fieldset>'
                '<label class="check"><input type="checkbox" id="dfl"> Make this the default engine</label><div id="enErr" hidden>' + alert('danger', 'A cloud engine cannot be the default', 'The default must work for every tenant. Choose the offline engine as the default.', 'alertC') + '</div></form>',
                '<button class="btn btn-neutral" type="button" data-close="enD">Cancel</button><button class="btn btn-primary" type="button" id="enGo">Save</button>') + \
    drawer('aeD', 'Add an engine', '<form id="fAe" novalidate class="stack">' + fld('an', 'Name', '', True, '', 'input') + fld('ak', 'Kind', 'Offline', False, '', 'select', ['Offline', 'Cloud']) +
           '<div class="note-box">Access details are entered in the real console and kept secret; they are not shown here.</div></form>',
           '<button class="btn btn-neutral" type="button" data-close="aeD">Cancel</button><button class="btn btn-primary" type="button" id="aeGo">Add</button>')
js = r"""
$('enGo').onclick = function () {
  if ($('dfl').checked) { $('enErr').hidden = false; return; }
  $('enErr').hidden = true; A.close('enD'); A.toast('success', 'Cloud engine A saved', 'The change is recorded in the audit trail.');
};
$('aeGo').onclick = function () { if (!A.validate($('fAe'))) return; A.close('aeD'); A.toast('success', $('an').value.trim() + ' added', 'It is not enabled until you allow it.'); };
window.onState = function (s) { $('cfBan').hidden = s !== 'connection-failed'; $('nfS').innerHTML = s === 'connection-failed' ? '<span class="badge b-danger">Not reachable</span>' : '<span class="badge b-neutral">Not set up</span>'; };
"""
page('HF-PADM-22-engines-and-storage.html', 'Engines and Storage', 'wf-22', sid('22'), 'wf-22-engines-and-storage.html',
     states(('engines', 'Engines'), ('storage', 'Storage back ends'), ('connection-failed', 'Connection failed', 'storage')),
     main, modals, js, desc='Choose the text-recognition engines and storage back ends the platform may use.')
