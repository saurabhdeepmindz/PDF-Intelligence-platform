from hfkit import *
from hfx import *

def jrow(jid, doc, ten, step, prog, status, why='-'):
    cls = 'jr st-' + status.lower()
    act = (go('Re-run', 'rerun-limit', 'btn-neutral', 'refresh') if status == 'Failed' and jid == 'J-20927' else toastbtn('Re-run', 'success', jid + ' is running again', 'The re-run is recorded in the audit trail.', 'btn-neutral', 'refresh') if status == 'Failed' else '') + go('Log', 'detail')
    return (cls, [f'<b class="mono">{jid}</b>', doc, ten, step, f'{prog}%', st(status), why, act])

rows = [jrow('J-20936', 'Bye-laws 2026.pdf', 'KCHSL', 'Structure', 62, 'Running'), jrow('J-20935', 'Notice - AGM.pdf', 'Deepmindz Demo', 'Queued', 0, 'Waiting'),
        jrow('J-20933', 'Sample invoice.pdf', 'Deepmindz Demo', 'Validate', 10, 'Failed', 'The file type is not supported'),
        jrow('J-20931', 'Accounts FY25.pdf', 'KCHSL', 'Validate', 10, 'Failed', 'The file is password protected'),
        jrow('J-20927', 'Scan 441.pdf', 'KCHSL', 'Text recognition', 40, 'Failed', 'The page quality was too low'),
        jrow('J-20920', 'Minutes Nov.pdf', 'KCHSL', 'Publish', 100, 'Completed'),
        jrow('J-20918', 'Circular 12.pdf', 'KCHSL', 'Read text', 25, 'Failed', 'The file is password protected'),
        jrow('J-20912', 'Test scan.pdf', 'Deepmindz Demo', 'Text recognition', 40, 'Failed', 'The page could not be read')]
tiles_html = tiles(kpi('Waiting', '42', 'jobs', 'clock', href='#jobs'), kpi('Running', '18', 'jobs', 'activity', href='#jobs'), kpi('Failed', '5', 'across 2 tenants', 'alert', 'err', href='#failed'), cols=3)
retry = '<div id="retryNote" hidden>' + alert('warning', 'Retry and failure rule', 'A job is retried automatically, waiting longer after each attempt. After the last attempt it is declared failed and the tenant administrator is told. A job can be re-run by hand a limited number of times, and every re-run is recorded.' +
        '<div style="margin-top:6px">' + dec('P-D17') + ' ' + dec('CQ-09', False).replace('suggested - assumption', 'open query') + '</div>', 'alert') + '</div>'
jobs = tiles_html + retry + card('', toolbar(search('Search by job or document', 'q'), select('Status', ['All', 'Waiting', 'Running', 'Failed', 'Completed'], 'fs'),
        select('Pipeline', ['All pipelines', 'Extract only', 'Extract and AI structure', 'Scan to published'], 'fp'), select('Tenant', ['All tenants', 'KCHSL', 'Deepmindz Demo'], 'ft')) +
        tbl(['Job', 'Document', 'Tenant', 'Current step', 'num:Progress', 'Status', 'Reason', 'act:Actions'], rows) + pager(65, 8, 1, 9, 'jobs'), pad=False) + \
    assume('Three attempts, then the tenant administrator is told; the platform administrator can re-run beyond the limit and the re-run is recorded in the audit trail.', ['P-D17']) + assume('The number of retries and who is told are still an open customer query.', ['CQ-09'], True)
log = card('Job J-20927: Scan 441.pdf', tbl(['Step', 'Started', 'Ended', 'Result', 'Error detail'], [
    ['Validate', '<span class="mono">10:01:02</span>', '<span class="mono">10:01:04</span>', st('Passed', 'b-success'), '-'],
    ['Read text', '<span class="mono">10:01:04</span>', '<span class="mono">10:01:19</span>', st('Passed', 'b-success'), '-'],
    ['Text recognition', '<span class="mono">10:01:19</span>', '<span class="mono">10:02:44</span>', st('Failed', 'b-danger'), 'Page 7 quality too low (attempt 3 of 3)']]),
    'Step-by-step log of KCHSL (Scan to published pipeline)', right=ro('the processing log is a record') + toastbtn('Re-run', 'info', 'The re-run limit was reached', 'Use the re-run beyond the limit dialog.', 'btn-outline', 'refresh'), pad=False)
sched = card('Scheduled and off-peak jobs', tbl(['Job', 'Tenant', 'What', 'Runs at', 'Priority'], [
    ['<b class="mono">J-20941</b>', 'KCHSL', 'Annual report batch (120 files)', 'Tonight 22:00 (off-peak)', st('Waiting', 'b-neutral')],
    ['<b class="mono">J-20942</b>', 'Deepmindz Demo', 'Re-index of the sandbox', 'Tonight 23:30 (off-peak)', st('Waiting', 'b-neutral')]]) + pager(2, 2, 1, 1, 'scheduled jobs'),
    'Jobs that wait for a quiet time (FR-139) and the lane they run in', pad=False)
main = crumbs('Processing', 'Jobs and Logs') + head('Jobs and Logs', "Background jobs of every tenant. Both administrators see their own jobs; the platform administrator sees every tenant's.",
        toastbtn('Refresh', 'success', 'List refreshed', 'Running jobs moved on.', 'btn-neutral', 'refresh', False)) + subtabs(('jobs', 'Jobs'), ('detail', 'Processing log'), ('scheduled', 'Scheduled')) + \
    views(jobs=jobs, detail=log, scheduled=sched)
modals = modal('rlM', 'Re-run J-20927 beyond the limit?', alert('warning', 'The re-run limit was reached', 'J-20927 was already re-run 3 times, which is the most a tenant administrator can do. As platform administrator you can run it again; the re-run is recorded in the audit trail.', 'alert') +
               '<p class="muted" style="margin:0">Scan 441.pdf starts again from the first step.</p>' + '<p style="margin:8px 0 0">' + dec('P-D17') + '</p>',
               '<button class="btn btn-neutral" type="button" data-close="rlM">Cancel</button><button class="btn btn-primary" type="button" id="rlGo">Re-run beyond the limit</button>')
js = r"""
function filt() {
  var s = $('fs').value, q = $('q').value.toLowerCase(), t = $('ft').value, p = $('fp').value;
  [].forEach.call(document.querySelectorAll('tr.jr'), function (r) {
    var ok = (s === 'All' || r.classList.contains('st-' + s.toLowerCase())) && (t === 'All tenants' || r.cells[2].textContent === t) && (!q || r.textContent.toLowerCase().indexOf(q) >= 0);
    r.hidden = !ok;
  });
}
['fs', 'q', 'ft', 'fp'].forEach(function (i) { $(i).addEventListener('input', filt); });
$('rlGo').onclick = function () { A.close('rlM'); A.toast('success', 'J-20927 is running again', 'The re-run is recorded in the audit trail.'); };
window.onState = function (s) {
  if (s === 'failed') $('fs').value = 'Failed'; else if (s === 'jobs') $('fs').value = 'All';
  filt(); $('retryNote').hidden = $('fs').value !== 'Failed';
};
"""
page('HF-PADM-14-jobs-and-logs.html', 'Jobs and Logs', 'wf-14', sid('14'), 'wf-14-jobs-and-logs.html',
     states(('jobs', 'Jobs'), ('failed', 'Failed jobs', 'jobs'), ('detail', 'Processing log of a job'), ('rerun-limit', 'Re-run limit reached', 'jobs', 'rlM'), ('scheduled', 'Scheduled and off-peak jobs')),
     main, modals, js, desc='Follow jobs of every tenant, re-run a failed job and read the processing log.')
