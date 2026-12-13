from hfkit import *
from hfx import *

plans = card('', tbl(['Plan', 'Modules on', 'num:Documents / month', 'num:Pages / month', 'num:Tenants', 'act:Actions'], [
    ['<b>Trial</b>', 'Ingestion, text recognition', '200', '5,000', '1', opn('Edit', 'planD') + opn('Delete', 'piuM')],
    ['<b>Standard</b>', 'Ingestion, text recognition, AI structuring', '5,000', '150,000', '3', opn('Edit', 'planD') + opn('Delete', 'piuM')],
    ['<b>Enterprise</b>', 'All modules', 'Agreed', 'Agreed', '0', opn('Edit', 'planD') + opn('Delete', 'piuM')]]), pad=False) + \
    '<div class="note-box" style="margin-bottom:16px"><b>Plan change</b>A change takes effect at once or at the start of the next period, as the operator chooses; it is recorded in the audit trail. A request for a feature not in the tenant\'s plan is refused with a message naming the plan needed. Sample figures are illustrative.</div>' + \
    assume('Trial, Standard and Enterprise; a new tenant starts on Standard with the platform defaults; the limits of each plan are to be given.', ['P-D13', 'CQ-13'])
tenant = ('<div id="lrBanner" hidden class="rb">' + alert('warning', 'Limit reached', 'Deepmindz Demo has reached its Documents per month limit. New work stops at the limit; a job accepted before the limit is reached is allowed to finish. The tenant is told which limit was reached and how to raise it.', 'alert') + '</div>' +
          card('<span id="tnN">KCHSL (first tenant)</span>', '<div class="form-grid">' + fld('tsel', 'Tenant', 'KCHSL (first tenant)', False, '', 'select', ['KCHSL (first tenant)', 'Deepmindz Demo']) +
               '<div class="field"><label>Plan</label><div id="tnP" style="padding:9px 0">Standard plan</div></div></div>', '') +
          card('Limits and use', '<div class="table-wrap"><table class="tbl"><thead><tr><th>Limit</th><th>Used this month</th><th class="num">Warn at</th><th class="num">Stop at</th><th class="act">Actions</th></tr></thead><tbody id="lim"></tbody></table></div>', 'The most a limit can be set to is what the plan allows', pad=False) +
          '<div class="note-box"><b>Note</b>A job accepted before a hard limit is reached is allowed to finish. The tenant is told which limit was reached and how to raise it.</div>')
conflict = ''
main = crumbs('Plans and Usage', 'Plans and Quotas') + head('Plans and Quotas', 'A plan is a set of modules and limits. A tenant can have its own limits on top of the plan.',
        '<span id="hPlan">' + opn('New plan', 'planD', 'btn-primary', 'plus', False) + '</span><span id="hTen" hidden>' + toastbtn('Save', 'success', 'Limits of the tenant saved', 'The change is recorded in the audit trail.', 'btn-primary', 'check', False).replace(ic('check'), ic('checkC')) + '</span>') + \
    subtabs(('plans', 'Plans'), ('tenant', 'Limits of a tenant')) + views(plans=plans, tenant=tenant)
modals = drawer('planD', 'Edit plan', '<form id="fPl" novalidate class="stack"><p class="muted" style="margin:0">Modules and monthly volume of a plan.</p>' + fld('pn', 'Plan name', 'Standard', True, '', 'input') +
        fld('pm', 'Modules on', 'Ingestion, text recognition, AI structuring', True, '', 'input') + fld('pd', 'Documents per month', '5,000', True, 'A number, or Agreed for a negotiated volume', 'input') +
        fld('pp', 'Pages per month', '150,000', True, '', 'input') + fld('pw', 'When it applies', 'At once', False, '', 'select', ['At once', 'At the start of the next period']) + '</form>',
        '<button class="btn btn-neutral" type="button" data-close="planD">Cancel</button><button class="btn btn-primary" type="button" id="plGo">Save plan</button>') + \
    modal('ctM', 'Change the Standard plan?', '<p style="margin:0">3 tenants are on this plan. The change applies at the start of the next period (1 Jan 2027). A tenant whose use is above the new limits is told which limit was reached. The change is recorded in the audit trail.</p>',
          '<button class="btn btn-neutral" type="button" data-close="ctM">Cancel</button><button class="btn btn-primary" type="button" id="ctGo">Change plan</button>') + \
    modal('cfM', 'The new limit is below the current use', alert('warning', 'Conflict with current use', 'Standard would allow 1,500 documents per month, but KCHSL (first tenant) has used 2,418 this month. Choose when the lower limit starts, or keep the present limit.', 'alert') +
          '<form id="fCf" novalidate>' + fld('cfd', 'Start date of the lower limit', '01 Jan 2027', True, 'The start of the next period', 'input') + '</form>',
          '<button class="btn btn-neutral" type="button" data-close="cfM">Keep the present limit</button><button class="btn btn-primary" type="button" id="cfGo">Change from this date</button>') + \
    modal('piuM', 'This plan cannot be deleted', alert('danger', 'Plan in use', 'The Standard plan cannot be deleted: 3 tenants are on it (KCHSL, Riverside Societies Federation, Hillview Co-operative). Move them to another plan first.', 'alertC'),
          '<button class="btn btn-primary" type="button" data-close="piuM">Close</button>') + \
    drawer('limD', 'Edit limit: Documents per month', '<form id="fLm" novalidate class="stack"><div class="note-box">The Standard plan allows at most 5,000.</div>' + fld('lw', 'Warn at', '4,000', True, '', 'input') + fld('ls', 'Stop at', '5,000', True, '', 'input') + '</form>',
           '<button class="btn btn-neutral" type="button" data-close="limD">Cancel</button><button class="btn btn-primary" type="button" id="lmGo">Keep change</button>')
js = r"""
var DATA = {
  k: {n: 'KCHSL (first tenant)', p: 'Standard plan', rows: [['Documents per month', '2,418 of 5,000', 48, '4,000', '5,000', ''], ['Pages per month', '61,200 of 150,000', 41, '120,000', '150,000', ''], ['AI allowance', '38% of allowance', 38, '80%', '100%', '']]},
  d: {n: 'Deepmindz Demo', p: 'Trial plan', rows: [['Documents per month', '200 of 200', 100, '160', '200', 'err'], ['Pages per month', '4,800 of 5,000', 96, '4,000', '5,000', 'warn'], ['AI allowance', '22% of allowance', 22, '80%', '100%', '']]}
};
function render(k) {
  var d = DATA[k]; $('tnN').textContent = d.n; $('tnP').textContent = d.p;
  $('lim').innerHTML = d.rows.map(function (r) {
    return '<tr><td><b>' + r[0] + '</b></td><td><div class="progress"><div class="row"><span>' + r[1] + '</span></div><div class="bar ' + r[5] + '" role="progressbar" aria-valuenow="' + r[2] + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + r[0] + '"><i style="width:' + r[2] + '%"></i></div></div></td><td class="num">' + r[3] + '</td><td class="num">' + r[4] + '</td><td class="act"><button type="button" class="btn btn-neutral sm" data-open="limD">Edit</button></td></tr>';
  }).join('');
}
$('tsel').addEventListener('change', function () { render($('tsel').value.indexOf('KCHSL') === 0 ? 'k' : 'd'); });
render('k');
$('plGo').onclick = function () { if (!A.validate($('fPl'))) return; A.close('planD'); A.open('ctM'); };
$('ctGo').onclick = function () { A.close('ctM'); A.toast('success', 'The Standard plan is saved', 'The change is recorded in the audit trail.'); };
$('cfGo').onclick = function () { if (!A.validate($('fCf'))) return; A.close('cfM'); A.toast('success', 'Lower limit scheduled', 'It starts on the chosen date.'); };
$('lmGo').onclick = function () { if (!A.validate($('fLm'))) return; A.close('limD'); A.toast('info', 'Change kept', 'Select Save to apply it to the tenant.'); };
window.onState = function (s, v) {
  $('hPlan').hidden = v !== 'plans'; $('hTen').hidden = v !== 'tenant';
  $('lrBanner').hidden = s !== 'limit-reached';
  if (s === 'limit-reached') { $('tsel').value = 'Deepmindz Demo'; render('d'); } else if (v === 'tenant') { $('tsel').value = 'KCHSL (first tenant)'; render('k'); }
};
"""
page('HF-PADM-15-plans-and-quotas.html', 'Plans and Quotas', 'wf-15', sid('15'), 'wf-15-plans-and-quotas.html',
     states(('plans', 'Plans'), ('tenant', 'Limits of a tenant'), ('change-timing', 'When a plan change applies', 'plans', 'ctM'), ('conflict', 'Limit below current use', 'plans', 'cfM'),
            ('limit-reached', 'Limit reached', 'tenant'), ('plan-in-use', 'Plan in use cannot be deleted', 'plans', 'piuM')),
     main, modals, js, desc='Define plans and set the limits of each tenant.')
