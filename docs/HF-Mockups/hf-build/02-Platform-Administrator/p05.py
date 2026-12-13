from hfkit import *
from hfx import *


def dtag(i, default):
    """Platform default tag; it turns into 'Changed' when the value differs from the default."""
    return f' <span class="badge b-neutral dtag" data-for="{i}" data-def="{default}">Platform default</span>'


def lim(id, label, val, default, help):
    return fld(id, label + dtag(id, default), val, True, help, 'input', type='number')


limits = card('Limits', '<form id="fLim" novalidate><div class="form-grid">' +
              lim('l1', 'Largest file (MB)', '50', '50', 'The plan allows up to 100 MB') + lim('l2', 'Most pages in one file', '500', '500', 'The plan allows up to 1,000 pages') +
              lim('l3', 'Most files in a batch', '200', '100', 'The plan allows up to 500 files') + '</div></form>' +
              '<p class="help" style="margin:12px 0 0">' + ic('info', 'sm') + 'A change applies to new work only (FR-154.3). ' + a('See the plan and quotas', 'WF-15') + '</p>',
              'For this tenant, within what its plan allows')
mods = [('m1', 'Ingestion', True, 'Receives and checks documents'), ('m2', 'Text recognition', True, 'Reads scanned pages'), ('m3', 'AI structuring', True, 'Finds sections and fields'),
        ('m4', 'Semantic search', False, 'Not on the Standard plan')]
modules = card('Enabled modules', '<div class="stack">' + ''.join(switch(i, n, on, h) for i, n, on, h in mods) + '</div>' +
               '<p class="help" style="margin:12px 0 0">' + ic('info', 'sm') + 'Modules, plan, isolation tier and region are set by the platform administrator only (P-D7).</p>',
               'Which modules the tenant may use')
pipes = card('Pipeline and AI models', '<div class="form-grid">' + fld('pl', 'Default pipeline' + dtag('pl', 'Extract and AI structure'), 'Extract and AI structure', False, '', 'select', ['Extract only', 'Extract and AI structure', 'Scan to published']) +
             fld('ai', 'AI model set' + dtag('ai', 'Platform default set'), 'Platform default set', False, '', 'select', ['Platform default set', 'Private model set']) + '</div>' +
             '<p class="help" style="margin:12px 0 0">' + a('Open Pipelines and Profiles', 'WF-13') + ' · ' + a('Open AI Providers and Routing', 'WF-10') + '</p>', 'Which pipeline new documents use and which AI models answer')
ret = card('Retention and branding',
           '<div class="form-grid">' + fld('r1', 'Platform minimum for retention (years)', '1', True, 'Set by the platform for every tenant', 'input', type='number') +
           fld('r2', 'Platform maximum for retention (years)', '10', True, 'Set by the platform for every tenant', 'input', type='number') +
           fld('r3', 'Retention period of this tenant (years)' + dtag('r3', '7'), '7', True, 'The tenant may change this itself, between the minimum and the maximum', 'input', type='number') +
           fld('r4', 'Days a deleted document can be restored' + dtag('r4', '30'), '30', True, '', 'input', type='number') +
           fld('b1', 'Product name', 'KCHSL Document Centre', True, '', 'input') + fld('b2', 'Logo', 'kchsl-logo.png', False, 'PNG or SVG, up to 1 MB', 'input') + '</div>' +
           assume('The platform sets a minimum and a maximum for retention; the tenant sets its own period inside them. Seven years and 30 days to restore are the starting values.', ['P-D7', 'T-D10']), 'Retention period, product name and logo')
who = card('Who may change what', '<div class="stack">' + switch('w1', 'Tenant administrator may change limits within the plan', True) + switch('w2', 'Tenant administrator may change branding', True) +
           switch('w3', 'Tenant administrator may change retention periods (inside the minimum and the maximum)', True) +
           '<div class="row-flex">' + ro('modules, plan, isolation tier and region stay with the platform administrator') + '</div></div>' +
           assume('The tenant sets branding and retention within the plan limits; the platform keeps modules, plan, isolation, region and these switches.', ['P-D7']), 'Chooses the settings the tenant administrator may change')
sets = '<div id="unBan" hidden class="rb">' + alert('warning', 'You have changes that are not saved', 'Save changes to keep them, or discard them. A saved change is written to the change history and applies to new work only.', 'alert') + '</div>' + \
    '<div id="roBan" hidden class="rb">' + alert('info', 'Read only: this tenant is being deleted', 'Hillview Co-operative is in its waiting period. Its settings can be read but not changed until the deletion is cancelled on the Tenants screen.', 'lock') + '</div>' + \
    '<div id="inBan" hidden class="rb">' + alert('danger', 'Some values need a correction', 'The retention period must be inside the platform minimum and maximum, and a limit cannot be empty.', 'alertC') + '</div>' + \
    '<div id="fSet" class="stack">' + limits + modules + pipes + ret + who + '</div>'
hist = card('Change history', tbl(['When', 'Who', 'Setting', 'Old value', 'New value'], [
    ['10 Dec 2026, 09:12', 'Anil Kapoor (platform)', 'Most files in a batch', '100', '200'],
    ['02 Dec 2026, 16:40', 'Meera Shah (tenant)', 'Product name', 'KCHSL', 'KCHSL Document Centre'],
    ['21 Nov 2026, 11:05', 'Anil Kapoor (platform)', 'Retention period', '5 years', '7 years'],
    ['12 Nov 2026, 10:00', 'Anil Kapoor (platform)', 'Semantic search', 'On', 'Off']]) + pager(4, 4, 1, 1, 'changes'),
    'Who changed which setting, when, with the old and new value', right=ro('the change history is a record'), pad=False)
main = crumbs(('Tenants', href('WF-04')), 'KCHSL (first tenant)', 'Tenant Configuration') + head('Tenant Configuration', 'Set the limits, modules, pipelines, AI models, retention and branding of one tenant. A setting not chosen shows the platform default. Every change is recorded and applies only to new work.',
        '<span id="hSet">' + opn('Discard changes', 'dcM', 'btn-outline', '', False) + toastbtn('Save changes', 'success', 'Changes saved', 'They are in the change history and apply to new work only.', 'btn-primary', '', False) + '</span>') + \
    '<div class="picker"><label>Tenant</label><b id="tnN">KCHSL (first tenant)</b><span id="tnS" class="badge b-success">Active</span><span class="badge b-neutral">Standard plan</span></div>' + \
    subtabs(('settings', 'Settings'), ('history', 'Change history')) + views(settings=sets, history=hist)
modals = modal('dcM', 'Discard your changes?', '<p style="margin:0">The values go back to the last saved ones. This cannot be undone.</p>',
               '<button class="btn btn-neutral" type="button" data-close="dcM">Keep editing</button><button class="btn btn-danger" type="button" id="dcGo">Discard changes</button>')
css = ".dtag{margin-left:6px;font-weight:400}.dtag.chg{background:var(--warning-50);color:var(--warning-default)}"
js = r"""
var ORIG = {};
function inputs() { return [].slice.call(document.querySelectorAll('#fSet input:not([type=checkbox]),#fSet select')); }
function sync() {
  [].forEach.call(document.querySelectorAll('.dtag'), function (t) {
    var el = $(t.dataset.for), ch = el.value !== t.dataset.def; t.textContent = ch ? 'Changed' : 'Platform default'; t.classList.toggle('chg', ch); t.classList.toggle('b-neutral', !ch);
  });
}
function dirty() { return inputs().some(function (e) { return e.value !== ORIG[e.id]; }); }
function check() { var d = dirty(); if (!$('roBan').hidden) return; $('unBan').hidden = !d || !$('inBan').hidden; sync(); }
function invalid(on) {
  ['r3', 'l2'].forEach(function (i) { var f = $(i).closest('.field'); f.classList.toggle('invalid', on); });
  if (on) { $('r3').value = '12'; $('l2').value = ''; $('r3').closest('.field').querySelector('.err span').textContent = 'Between 1 and 10 years.'; $('l2').closest('.field').querySelector('.err span').textContent = 'This is needed.'; }
  $('inBan').hidden = !on; sync();
}
function lock(on) { inputs().forEach(function (e) { e.disabled = on; }); [].forEach.call(document.querySelectorAll('#fSet input[type=checkbox]'), function (e) { e.disabled = on; }); $('hSet').hidden = on; $('roBan').hidden = !on; $('tnN').textContent = on ? 'Hillview Co-operative' : 'KCHSL (first tenant)'; $('tnS').textContent = on ? 'Deleting' : 'Active'; $('tnS').className = 'badge ' + (on ? 'b-danger' : 'b-success'); }
inputs().forEach(function (e) { ORIG[e.id] = e.value; e.addEventListener('input', check); });
$('m4').addEventListener('change', function () { if (this.checked) { this.checked = false; A.toast('warning', 'Not on this plan', 'Semantic search is not part of the Standard plan.'); } });
$('dcGo').onclick = function () { inputs().forEach(function (e) { e.value = ORIG[e.id]; }); A.close('dcM'); $('unBan').hidden = true; sync(); A.toast('info', 'Changes discarded'); };
window.onState = function (s) {
  if (s === 'settings' || s === 'history') { invalid(false); lock(false); inputs().forEach(function (e) { e.value = ORIG[e.id]; }); $('unBan').hidden = true; sync(); return; }
  lock(false); inputs().forEach(function (e) { e.value = ORIG[e.id]; }); $('inBan').hidden = true; invalid(false);
  if (s === 'unsaved') { $('l1').value = '80'; $('r3').value = '9'; $('unBan').hidden = false; sync(); }
  else if (s === 'invalid') { invalid(true); $('unBan').hidden = true; }
  else if (s === 'read-only') { lock(true); }
};
"""
page('HF-PADM-05-tenant-configuration.html', 'Tenant Configuration', 'wf-05', sid('05'), 'wf-05-tenant-configuration.html',
     states(('settings', 'Settings'), ('history', 'Change history'), ('unsaved', 'Unsaved changes', 'settings', 'dcM'), ('invalid', 'Values need a correction', 'settings'), ('read-only', 'Tenant being deleted (read only)', 'settings')),
     main + '', modals, PTABS_JS + js, css, desc='Set the limits, modules, retention and branding of one tenant.')
