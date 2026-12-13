from hfkit import *
from hfx import *

def jrow(jid, doc, step, prog, status, why='-'):
    cls = 'jr st-' + status.lower()
    if status == 'Failed' and jid == 'J-20927':
        act = rerun_off()
    elif status == 'Failed':
        act = toastbtn('Re-run', 'success', jid + ' is running again', 'The re-run is recorded in the audit trail.', 'btn-neutral', 'refresh')
    else:
        act = ''
    return (cls, [f'<b class="mono">{jid}</b>', doc, step, f'{prog}%', st(status), why, act + go('Log', 'detail')])

rows = [jrow('J-20937', 'Society rules.pdf', 'Queued', 0, 'Waiting'), jrow('J-20936', 'Bye-laws 2026.pdf', 'Structure', 62, 'Running'),
        jrow('J-20931', 'Accounts FY25.pdf', 'Validate', 10, 'Failed', 'The file is password protected'),
        jrow('J-20927', 'Scan 441.pdf', 'Text recognition', 40, 'Failed', 'The page quality was too low'),
        jrow('J-20920', 'Minutes Nov.pdf', 'Publish', 100, 'Completed'),
        jrow('J-20918', 'Circular 12.pdf', 'Read text', 25, 'Failed', 'The file is password protected'),
        jrow('J-20916', 'Water bill Oct.pdf', 'Publish', 100, 'Completed'), jrow('J-20912', 'Lift contract.pdf', 'Publish', 100, 'Completed')]
tiles_html = tiles(kpi('Waiting', '31', 'jobs', 'clock', href='#jobs'), kpi('Running', '12', 'jobs', 'activity', href='#jobs'), kpi('Failed', '3', 'jobs', 'alert', 'err', href='#failed'), cols=3)
retry = '<div id="retryNote" hidden>' + alert('warning', 'Retry and failure rule', 'A job is retried automatically, waiting longer after each attempt. After the last attempt it is declared failed and you are told. You can re-run a failed job by hand a limited number of times, and every re-run is recorded.' +
        '<div style="margin-top:6px">' + dec('P-D17') + ' ' + dec('CQ-09', False).replace('suggested - assumption', 'open query') + '</div>', 'alert') + '</div>'
limit = '<div id="limitNote" hidden>' + alert('warning', 'The re-run limit was reached for J-20927',
        'J-20927 (Scan 441.pdf) was already re-run 3 times, which is the most you can do. Ask the platform administrator to run it again; that re-run is recorded in the audit trail.' +
        '<div style="margin-top:6px">' + dec('P-D17') + '</div>', 'alert') + '</div>'
jobs = tiles_html + retry + limit + card('', toolbar(search('Search by job or document', 'q'), select('Status', ['All', 'Waiting', 'Running', 'Failed', 'Completed'], 'fs'),
        select('Pipeline', ['All pipelines', 'Extract only', 'Extract and AI structure', 'Scan to published'], 'fp')) +
        tbl(['Job', 'Document', 'Current step', 'num:Progress', 'Status', 'Reason', 'act:Actions'], rows) + pager(282, 8, 1, 36, 'jobs'), pad=False) + \
    assume('Three attempts, then you (the tenant administrator) are told; after three re-runs by hand the platform administrator must run the job again. Every re-run is recorded in the audit trail.', ['P-D17']) + \
    assume('The list shows only this tenant\'s jobs. The Tenant filter and column exist for the platform administrator only.', ['P-D4', 'CQ-09'], True)
log = card('Job J-20927: Scan 441.pdf', tbl(['Step', 'Started', 'Ended', 'Result', 'Error detail'], [
    ['Validate', '<span class="mono">10:01:02</span>', '<span class="mono">10:01:04</span>', st('Passed', 'b-success'), '-'],
    ['Read text', '<span class="mono">10:01:04</span>', '<span class="mono">10:01:19</span>', st('Passed', 'b-success'), '-'],
    ['Text recognition', '<span class="mono">10:01:19</span>', '<span class="mono">10:02:44</span>', st('Failed', 'b-danger'), 'Page 7 quality too low (attempt 3 of 3)']]),
    'Step-by-step log (Scan to published pipeline)', right=ro('the processing log is a record') + go('Back to jobs', 'jobs', 'btn-outline'), pad=False)
sched = card('Scheduled and off-peak jobs', tbl(['Job', 'What', 'Runs at', 'Priority'], [
    ['<b class="mono">J-20941</b>', 'Annual report batch (120 files)', 'Tonight 22:00 (off-peak)', st('Waiting', 'b-neutral')]]) + pager(1, 1, 1, 1, 'scheduled jobs'),
    'Jobs that wait for a quiet time (FR-139) and the lane they run in', pad=False)
main = crumbs('Processing', 'Jobs and Logs') + head('Jobs and Logs', "Background jobs of KCHSL. You see your own tenant's jobs only.",
        a('Open in Documents', 'WF-24', 'failed', cls='btn btn-outline') + toastbtn('Refresh', 'success', 'List refreshed', 'Running jobs moved on.', 'btn-neutral', 'refresh', False)) + subtabs(('jobs', 'Jobs'), ('detail', 'Processing log'), ('scheduled', 'Scheduled')) + \
    views(jobs=jobs, detail=log, scheduled=sched)
js = r"""
function filt() {
  var s = $('fs').value, q = $('q').value.toLowerCase();
  [].forEach.call(document.querySelectorAll('tr.jr'), function (r) {
    var ok = (s === 'All' || r.classList.contains('st-' + s.toLowerCase())) && (!q || r.textContent.toLowerCase().indexOf(q) >= 0);
    r.hidden = !ok;
  });
}
['fs', 'q', 'fp'].forEach(function (i) { $(i).addEventListener('input', filt); });
window.onState = function (s) {
  if (s === 'failed') $('fs').value = 'Failed'; else if (s === 'jobs' || s === 'rerun-limit') $('fs').value = 'All';
  filt(); $('retryNote').hidden = $('fs').value !== 'Failed'; $('limitNote').hidden = s !== 'rerun-limit';
};
"""
page('HF-TADM-14-jobs-and-logs.html', 'Jobs and Logs', 'wf-14', sid('14'), 'wf-14-jobs-and-logs.html',
     states(('jobs', 'Jobs'), ('failed', 'Failed jobs', 'jobs'), ('detail', 'Processing log of a job'), ('rerun-limit', 'Re-run limit reached', 'jobs'), ('scheduled', 'Scheduled and off-peak jobs')),
     main, '', js, desc='Follow the tenant\'s own jobs, re-run a failed job and read the processing log.')
