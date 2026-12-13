from hfkit import *
from hfx import *

HIST = [30, 40, 30, 50, 40, 60, 50, 90, 140, 80, 50, 40, 40, 30, 50, 60, 40, 30, 40, 50, 60, 40, 30, 118]
banners = ('<div id="alBan" hidden class="rb">' + alert('danger', 'Text recognition is over its limit', 'The queue has passed its limit (412 waiting, limit 300). ' + a('Open audit trail', 'WF-18'), 'alertC') + '</div>' +
           '<div id="sdBan" hidden class="rb">' + alert('danger', 'Processing workers are down', 'No worker answered the last 3 checks. Waiting jobs are held and nothing is lost; they continue when the workers are back. An alert was sent (screen and e-mail).', 'alertC') + '</div>')
svc = card('Services', tbl(['Service', 'Health', 'num:Queue depth', 'num:Work completed'], [
    ['<b>API and SDK gateway</b>', st('Healthy'), '3', '120 / min'],
    ['<b>Processing workers</b>', '<span id="pwH">' + st('Healthy') + '</span>', '<span id="pwQ">42</span>', '<span id="pwW">38 / min</span>'],
    ['<b>Text recognition</b>', '<span id="trH">' + st('Healthy') + '</span>', '<span id="trQ">118</span>', '9 / min'],
    ['<b>AI services</b>', st('Slow'), '12', '14 / min']]), 'Health, queue depth and work completed. Last refreshed ' + TODAY + ' 10:15', right=toastbtn('Refresh', 'success', 'Refreshed', 'Figures are sample figures.', 'btn-neutral', 'refresh') + go('Alert limits', 'thresholds'), pad=False)
ver = card('Running version and last update', kvs(('Running version', '1.0.3'), ('Last update', '2 Dec 2026, 21:40'), ('Update status', 'Completed')),
           'Confirm the version here after an update (W32 step 7, FR-196)')
hist = card('History', lines([str(i) if i % 4 == 0 else '' for i in range(1, 25)], [HIST], ['Text recognition queue (jobs waiting)']) + '<p class="help" style="margin:8px 0 0">Last 24 hours of health, so a problem can be traced back. Illustrative figures.</p>',
            'Hours before now', right=toastbtn('Export', 'info', 'The 24-hour history would be downloaded as a spreadsheet.', '', 'btn-neutral', 'download'))
normal = banners + svc + ver + hist
thr = card('Alert limits', tbl(['Watch', 'num:Limit', 'act:Actions'], [['Text recognition queue', '300 waiting', opn('Edit', 'thD')], ['Processing queue', '500 waiting', opn('Edit', 'thD')], ['AI response time', '20 s', opn('Edit', 'thD')]]),
           'An alert is raised when a service or queue passes its limit', pad=False) + \
    card('Where alerts go', '<div class="stack">' + switch('rs', 'Show on screen (the bell and this page)', True) + switch('re', 'Send an e-mail to the platform administrator group', True) +
         '<p class="help" style="margin:0">' + ic('info', 'sm') + 'Alerts go to screen and e-mail first; a monitoring tool can be added later (Q-073).</p></div>' +
         assume('The bell shows open health alerts (FR-180.2) and a failed retention purge (HLD 5.3), each opening Health and Status or the audit trail.', ['P-D27']),
         'Who is told when a limit is passed')
main = crumbs('Monitoring', 'Health and Status') + head('Health and Status', 'Used by the platform administrator to find a problem before tenants do.') + \
    views(normal=normal, thresholds=thr, loading=card('', loading(6)))
modals = drawer('thD', 'Edit alert limit', '<form id="fTh" novalidate class="stack"><p class="muted" style="margin:0">Text recognition queue</p>' + fld('tv', 'Limit (jobs waiting)', '300', True, '', 'input') + '</form>',
                '<button class="btn btn-neutral" type="button" data-close="thD">Cancel</button><button class="btn btn-primary" type="button" id="thGo">Save limit</button>')
js = r"""
$('thGo').onclick = function () {
  if (!A.validate($('fTh'))) return;
  var v = $('tv').value.trim(), f = $('tv').closest('.field');
  if (!/^\d+$/.test(v) || +v < 1) { f.classList.add('invalid'); f.querySelector('.err span').textContent = 'Enter a whole number above zero.'; return; }
  A.close('thD'); A.toast('success', 'The limit is now ' + v, 'The change is recorded in the audit trail.');
};
window.onState = function (s) {
  $('alBan').hidden = s !== 'alert'; $('sdBan').hidden = s !== 'service-down';
  $('trH').innerHTML = s === 'alert' ? '<span class="badge b-danger">Over limit</span>' : '<span class="badge b-success">Healthy</span>';
  $('trQ').textContent = s === 'alert' ? '412' : '118';
  $('pwH').innerHTML = s === 'service-down' ? '<span class="badge b-danger">Down</span>' : '<span class="badge b-success">Healthy</span>';
  $('pwQ').textContent = s === 'service-down' ? '-' : '42'; $('pwW').textContent = s === 'service-down' ? '0 / min' : '38 / min';
};
"""
page('HF-PADM-17-health-and-status.html', 'Health and Status', 'wf-17', sid('17'), 'wf-17-health-and-status.html',
     states(('normal', 'Normal'), ('alert', 'Alert', 'normal'), ('thresholds', 'Alert limits'), ('service-down', 'Service down', 'normal'), ('loading', 'Loading')),
     main, modals, js, desc='Check the health of each service and the queues, and set the alert limits.')
