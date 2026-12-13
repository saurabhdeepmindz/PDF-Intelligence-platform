from hfkit import *
from hfx import *

guides = card('', tbl(['Guide', 'Applies to', 'Status', 'Visible in the portal', 'act:Actions'], [
    ['<b>Getting started</b>', 'Version 1.0', st('Published'), switch('g1', 'Published', True), opn('Edit', 'gD') + opn('Delete', 'dgM')],
    ['<b>Send a document and follow its status</b>', 'Version 1.0', st('Published'), switch('g2', 'Published', True), opn('Edit', 'gD') + opn('Delete', 'dgM')],
    ['<b>Webhooks and events</b>', 'Version 1.0', st('Draft'), switch('g3', 'Published', False), opn('Edit', 'gD') + opn('Delete', 'dgM')]]), pad=False) + \
    '<div class="note-box" style="margin-bottom:16px"><b>Reference</b>The reference is built from the published interface description, so it never disagrees with the platform. Samples are shown for each SDK.</div>'
sand = card('Practice tenants', tbl(['Practice tenant', 'Reset', 'In use by', 'act:Actions'], [
    ['<b>sandbox-01</b>', 'Reset every night (last night 02:00)', '12 developers', opn('Reset now', 'rsM', 'btn-neutral', 'refresh')],
    ['<b>sandbox-02</b>', 'Reset every night (last night 02:00)', '3 developers', opn('Reset now', 'rsM', 'btn-neutral', 'refresh')]]),
    'Practice tenants that are reset every night or on request; they never touch real data', pad=False) + \
    card('Who may see the portal', rcards('vis', [('Signed-in customers only', 'Only people who sign in can read the guides.'), ('Public', 'Anyone on the internet can read the guides without signing in.')], 0) +
         assume('Signed-in customers only; the switch can make the guides public later.', ['P-D24', 'CQ-17']), 'Whether the portal is public or only for signed-in customers')
emp = card('', empty('No guides yet', 'Create the first guide so developers can get started.', 'file', opn('New guide', 'gD', 'btn-primary', 'plus', False)))
main = crumbs('Developer Services', 'Developer Portal') + head('Developer Portal', 'Developers learn the platform here and try it in a sandbox that does not touch real data.', opn('New guide', 'gD', 'btn-primary', 'plus', False)) + \
    subtabs(('guides', 'Guides and reference'), ('sandbox', 'Sandbox')) + views(guides=guides, sandbox=sand, empty=emp)
modals = drawer('gD', 'New guide', '<form id="fG" novalidate class="stack"><p class="muted" style="margin:0">Shown in the developer portal once published.</p>' + fld('gt', 'Title', '', True, '', 'input') +
                fld('gv', 'Applies to', 'Version 1.0', False, '', 'select', ['Version 1.0', 'Version 1.1']) + fld('gx', 'Text', '', False, '', 'textarea') + fld('gs', 'Status', 'Draft', False, 'A guide needs some text before it can be published', 'select', ['Draft', 'Published']) + '</form>',
                '<button class="btn btn-neutral" type="button" data-close="gD">Cancel</button><button class="btn btn-primary" type="button" id="gGo">Save guide</button>') + \
    modal('dgM', 'Delete this guide?', '<p style="margin:0">The guide is removed from the portal and cannot be restored.</p>',
          '<button class="btn btn-neutral" type="button" data-close="dgM">Cancel</button><button class="btn btn-danger" type="button" id="dgGo">Delete guide</button>') + \
    modal('rsM', 'Reset sandbox-01 now?', '<p style="margin:0">All practice data in this tenant is erased and the sample data is loaded again. 12 developers using it will lose their work. The reset is recorded in the audit trail.</p>',
          '<button class="btn btn-neutral" type="button" data-close="rsM">Cancel</button><button class="btn btn-danger" type="button" id="rsGo">Reset now</button>')
js = r"""
$('gGo').onclick = function () {
  if (!A.validate($('fG'))) return;
  if ($('gs').value === 'Published' && !$('gx').value.trim()) { var f = $('gx').closest('.field'); f.classList.add('invalid'); f.querySelector('.err span').textContent = 'A guide needs some text before it can be published.'; return; }
  A.close('gD'); A.toast('success', 'The guide is saved', 'It is recorded in the audit trail.');
};
$('dgGo').onclick = function () { A.close('dgM'); A.toast('success', 'Guide deleted'); };
$('rsGo').onclick = function () { A.close('rsM'); A.toast('success', 'sandbox-01 was reset', 'The reset is recorded in the audit trail.'); };
['g1', 'g2', 'g3'].forEach(function (i) { $(i).addEventListener('change', function () { A.toast('success', this.checked ? 'The guide is published and visible in the portal.' : 'The guide is a draft and hidden from the portal.'); }); });
"""
page('HF-PADM-20-developer-portal.html', 'Developer Portal', 'wf-20', sid('20'), 'wf-20-developer-portal.html',
     states(('guides', 'Guides'), ('sandbox', 'Sandbox'), ('empty', 'Empty guides list', 'empty'), ('reset-confirm', 'Reset a practice tenant', 'sandbox', 'rsM')),
     main, modals, js, desc='Publish guides for developers and manage practice tenants.')
