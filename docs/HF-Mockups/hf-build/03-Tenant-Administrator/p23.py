from hfkit import *
from hfx import *

susp = '<div id="suBan" hidden class="rb">' + banner('<strong>Suspended - no new documents or jobs.</strong> Settings can still be viewed. ' + dec('P-D8', True)) + '</div>'
brand = card("Your organisation's look", '<div class="form-grid"><div class="stack">' + fld('bn', 'Product name', 'KCHSL Document Portal', True, '', 'input') +
             '<div class="field"><label for="bl">Logo</label><div class="row-flex"><input class="input" id="bl" value="kchsl-logo.png" style="flex:1" readonly>' + btn('Choose file', 'btn-neutral', 'upload', 'id="chooseF"', False) + '</div>'
             '<div id="flErr" hidden><span class="err" style="display:flex;color:var(--danger-default);font-size:var(--fs-1);gap:4px;align-items:center">' + ic('alertC', 'sm') + '<span>The logo is larger than 1 MB. Choose a smaller PNG or SVG file.</span></span></div>'
             '<span class="help">' + ic('info', 'sm') + 'PNG or SVG, up to 1 MB. In the real console a file is chosen from the computer.</span></div>' +
             '<div class="field"><label for="bc">Main colour<span class="req">*</span></label><div class="row-flex"><input class="input mono" id="bc" value="#00646B" data-rule="req" style="width:140px"><input type="color" id="bcp" value="#00646B" aria-label="Pick a colour" style="width:44px;height:38px;border:1px solid var(--neutral-500);border-radius:var(--radius-sm);padding:2px;background:var(--neutral-0)"></div>'
             '<span class="err">' + ic('alertC', 'sm') + '<span></span></span></div></div>'
             '<div><div style="font-weight:600;font-size:var(--fs-2);margin-bottom:6px">Preview (not saved yet)</div><div id="pv" style="border:1px solid var(--stroke-200);border-radius:var(--radius-md);overflow:hidden">'
             '<div id="pvTop" style="padding:12px 16px;color:var(--text-light);background:#00646B;font-weight:600"><span id="pvName">KCHSL Document Portal</span></div>'
             '<div style="padding:16px;background:var(--neutral-0)">A sample screen of your organisation.<div style="margin-top:12px"><span id="pvBtn" style="display:inline-block;padding:6px 14px;border-radius:var(--radius-sm);color:var(--text-light);background:#00646B;font-weight:600">Primary button</span></div></div></div></div></div>' +
             assume('A tenant changes its product name, logo and one main colour, with a preview before saving; its own web address comes later. Who may change branding at all follows the rule on who may change which settings.', ['T-D1', 'P-D7'], True) +
             '<p class="help" style="margin:8px 0 0">' + ic('info', 'sm') + 'Changes apply to new work and are recorded in the audit trail with your name.</p>', 'Shown to your users in the console and in the viewer')
limits = card('Limits of your plan', '<form id="fLm" novalidate>' + tbl(['Limit', 'Now', 'Most the plan allows'], [
    ['<b>Largest file</b>', '<div class="field" style="max-width:140px"><input class="input lim" data-max="150" data-u="MB" value="100" aria-label="Largest file in MB"><span class="err">' + ic('alertC', 'sm') + '<span></span></span></div>', '150 MB'],
    ['<b>Most pages in a file</b>', '<div class="field" style="max-width:140px"><input class="input lim" data-max="800" data-u="pages" value="500" aria-label="Most pages in a file"><span class="err">' + ic('alertC', 'sm') + '<span></span></span></div>', '800 pages'],
    ['<b>Files in one batch</b>', '<div class="field" style="max-width:140px"><input class="input lim" data-max="100" data-u="files" value="50" aria-label="Files in one batch"><span class="err">' + ic('alertC', 'sm') + '<span></span></span></div>', '100 files']]) + '</form>',
    'You can see them; you can change them only up to what the plan allows', right=ro('the plan maximum is set by the platform administrator'), pad=False) + \
    assume('The tenant changes limits within the plan and branding; the platform administrator keeps modules, plan, isolation, region and the who-may-change-what switches. A field the tenant may not change shows read only.', ['P-D7'], True) + \
    assume('There is no in-app request for a higher limit: contact the platform administrator, who answers on the platform screens.', ['T-D12'])
types = card('Feedback types', tbl(['Type', 'Status', 'act:Actions'], [
    ['<b>Suggestion</b>', st('In use', 'b-success'), opn('Rename', 'tyD') + opn('Retire', 'rtM')], ['<b>Question</b>', st('In use', 'b-success'), opn('Rename', 'tyD') + opn('Retire', 'rtM')],
    ['<b>Concern</b>', st('In use', 'b-success'), opn('Rename', 'tyD') + opn('Retire', 'rtM')], ['<b>General Comment</b>', st('In use', 'b-success'), opn('Rename', 'tyD') + opn('Retire', 'rtM')],
    ['<b>Query</b>', st('Retired', 'b-neutral'), toastbtn('Bring back', 'success', '"Query" is back in use', 'Choose Save changes to keep it.')]]),
    'A type no longer wanted is retired, not deleted', right=ro('retired types stay on older feedback') + opn('Add type', 'tyD', 'btn-neutral', 'plus'), pad=False)
statuses = card('Feedback statuses', tbl(['Status', 'Note', 'act:Actions'], [['<b>Pending</b>', 'First status', opn('Edit', 'stD')], ['<b>Reviewed</b>', '', opn('Edit', 'stD')], ['<b>Resolved</b>', 'Closes the item', opn('Edit', 'stD')]]),
                "The tenant's own list of statuses, starting with Pending, Reviewed and Resolved", right=opn('Add status', 'stD', 'btn-neutral', 'plus'), pad=False)
acts = btn('Save changes', 'btn-primary', '', 'id="saveB"', False)
main = crumbs('Home', 'Tenant Settings and Branding') + head('Tenant Settings and Branding', 'How the console and the screens of your organisation look and which choices are yours. Changes apply to new work and are recorded in the audit trail.', acts) + \
    subtabs(('branding', 'Branding'), ('limits', 'Limits'), ('types', 'Feedback types'), ('statuses', 'Feedback statuses')) + susp + views(branding=brand, limits=limits, types=types, statuses=statuses)
modals = modal('unM', 'Unsaved changes', '<p style="margin:0">You changed the settings and have not saved them. If you leave now the changes are lost.</p>',
               '<button class="btn btn-neutral" type="button" data-close="unM">Keep editing</button><button class="btn btn-danger" type="button" id="unGo">Discard changes</button>') + \
    modal('rtM', 'Retire this type?', '<p style="margin:0">It can no longer be chosen for new feedback. Older feedback keeps its type, and you can bring it back later.</p>',
          '<button class="btn btn-neutral" type="button" data-close="rtM">Cancel</button><button class="btn btn-danger" type="button" id="rtGo">Retire</button>') + \
    drawer('tyD', 'Feedback type', '<form id="fTy" novalidate>' + fld('tn', 'Name', '', True, '', 'input') + '</form>', '<button class="btn btn-neutral" type="button" data-close="tyD">Cancel</button><button class="btn btn-primary" type="button" id="tyGo">Save</button>') + \
    drawer('stD', 'Feedback status', '<form id="fSt" class="stack" novalidate>' + fld('sn', 'Name', '', True, '', 'input') + fld('so', 'Note', '', False, '', 'input') + '</form>', '<button class="btn btn-neutral" type="button" data-close="stD">Cancel</button><button class="btn btn-primary" type="button" id="stGo">Save</button>')
js = r"""
function setErr(el, msg) { var f = el.closest('.field'); f.classList.toggle('invalid', !!msg); if (msg) f.querySelector('.err span').textContent = msg; }
function colourOk(v) { return /^#[0-9a-fA-F]{6}$/.test(v); }
function upd() { var c = $('bc').value; if (colourOk(c)) { $('pvTop').style.background = c; $('pvBtn').style.background = c; $('bcp').value = c; } }
$('bc').addEventListener('input', upd); $('bcp').addEventListener('input', function () { $('bc').value = this.value.toUpperCase(); upd(); });
$('bn').addEventListener('input', function () { $('pvName').textContent = this.value || 'Product name'; });
$('chooseF').onclick = function () { $('flErr').hidden = false; };
$('saveB').onclick = function () {
  var ok = true;
  if (!$('bn').value.trim()) { setErr($('bn'), 'Enter the product name.'); ok = false; } else setErr($('bn'), '');
  if (!colourOk($('bc').value)) { setErr($('bc'), 'Use a colour like #00646B (a # and six letters or digits).'); ok = false; } else setErr($('bc'), '');
  [].forEach.call(document.querySelectorAll('input.lim'), function (i) {
    var v = i.value.trim(), mx = +i.dataset.max;
    if (!/^\d+$/.test(v) || +v < 1) { setErr(i, 'Enter a whole number above zero.'); ok = false; }
    else if (+v > mx) { setErr(i, 'The plan allows at most ' + mx + ' ' + i.dataset.u + '.'); ok = false; } else setErr(i, '');
  });
  if (!ok) { A.toast('warning', 'Some values need attention', 'Nothing was saved.'); return; }
  A.toast('success', 'Changes saved', 'They are recorded in the audit trail with your name.');
};
$('unGo').onclick = function () { A.close('unM'); A.toast('info', 'Your unsaved changes are discarded.'); };
$('rtGo').onclick = function () { A.close('rtM'); A.toast('success', 'Type retired', 'Choose Save changes to keep it.'); };
$('tyGo').onclick = function () { if (!A.validate($('fTy'))) return; A.close('tyD'); A.toast('success', 'Type saved', 'Choose Save changes to keep it.'); };
$('stGo').onclick = function () { if (!A.validate($('fSt'))) return; A.close('stD'); A.toast('success', 'Status saved', 'Choose Save changes to keep it.'); };
window.onState = function (s) {
  $('suBan').hidden = s !== 'suspended';
  $('flErr').hidden = s !== 'file-too-large';
  if (s === 'limit-above-plan') { var i = document.querySelector('input.lim'); i.value = '200'; $('saveB').click(); }
};
"""
page('HF-TADM-23-tenant-settings-and-branding.html', 'Tenant Settings and Branding', 'wf-23', sid('23'), 'wf-23-tenant-settings-and-branding.html',
     states(('branding', 'Branding'), ('limits', 'Limits'), ('types', 'Feedback types'), ('statuses', 'Feedback statuses'), ('unsaved', 'Unsaved changes warning', 'branding', 'unM'),
            ('file-too-large', 'Logo file too large', 'branding'), ('limit-above-plan', 'Limit above the plan', 'limits'), ('suspended', 'Tenant suspended', 'branding')),
     main, modals, js, desc='Set the look of your organisation, see the limits of your plan and keep the feedback types and statuses.')
