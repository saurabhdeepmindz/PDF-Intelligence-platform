from hfkit import *
from hfx import *

susp = '<div id="suBan" hidden>' + banner('<strong>Suspended - no new documents or jobs.</strong> Viewing, restore, removal and the audit trail stay available. ' + dec('P-D8', True), '') + '</div>'

def rr(label, jid):
    return toastbtn('Re-run', 'success', jid + ' is running again', 'The re-run is recorded in the audit trail.', 'btn-neutral', 'refresh') if label else ''

jobs = card('Jobs needing attention', tbl(['Job', 'Document', 'Step', 'Reason', 'act:Actions'], [
    ['<b class="mono">J-20931</b>', 'Accounts FY25.pdf', 'Validate', 'The file is password protected', '<span class="rr">' + rr(1, 'J-20931') + '</span>'],
    ['<b class="mono">J-20927</b>', 'Scan 441.pdf', 'Text recognition', 'The page quality was too low', '<span class="rr">' + rerun_off() + '</span>'],
    ['<b class="mono">J-20918</b>', 'Circular 12.pdf', 'Read text', 'The file is password protected', '<span class="rr">' + rr(1, 'J-20918') + '</span>']]),
    'Failed jobs with the reason in plain words', right=a('Open Jobs and Logs', 'WF-14', cls='btn btn-text sm'), pad=False)
usage = card('Usage this month', '<div class="stack">' + progress('Documents', '2,418 of 5,000', 48) + progress('Pages', '61,200 of 150,000', 41) + progress('AI use', '38% of allowance', 38) + '</div>', 'Against the Standard plan')
fb = card('Open feedback', f'<div style="font:700 var(--fs-8)/38px var(--font-heading)">7</div><p class="muted" style="margin:4px 0 12px">From readers</p>' + a('Open Feedback Console', 'WF-25', cls='btn btn-outline sm'), '')
normal = susp + tiles(kpi('Waiting', '31', 'documents', 'clock', href=href('WF-24')), kpi('In progress', '12', 'documents', 'activity', href=href('WF-24', '')),
                      kpi('Completed today', '236', '', 'checkC', 'ok', href=href('WF-24')), kpi('Failed', '3', 'documents', 'alert', 'err', href=href('WF-24', 'failed'))) + split(jobs, usage + fb)
empty_v = alert('info', 'Nothing has been processed yet', 'Documents sent to the platform will appear here. Ask your developer to send a first document, or create an application key. ' + a('Application keys', 'WF-08'), 'info') + \
    tiles(kpi('Waiting', '0', '', 'clock'), kpi('In progress', '0', '', 'activity'), kpi('Completed today', '0', '', 'checkC', 'ok'), kpi('Failed', '0', '', 'alert')) + \
    split(card('Jobs needing attention', empty('No failed jobs', 'Failed jobs appear here with the reason in plain words.', 'checkC'), 'Failed jobs with the reason in plain words'),
          card('Usage this month', '<div class="stack">' + progress('Documents', '0 of 5,000', 0) + progress('Pages', '0 of 150,000', 0) + progress('AI use', '0% of allowance', 0) + '</div>', 'Against the Standard plan') +
          card('Open feedback', '<div style="font:700 var(--fs-8)/38px var(--font-heading)">0</div>', ''))
main = crumbs('Home', 'Tenant Home') + head('Tenant Home', 'KCHSL (first tenant): documents, jobs, usage and alerts at a glance', toastbtn('Refresh', 'info', 'Figures refreshed.', '', 'btn-neutral', 'refresh', False)) + \
    views(normal=normal, empty=empty_v, loading=card('', loading(6)), denied=denied('Tenant Home'))
js = r"""
window.onState = function (s) {
  $('suBan').hidden = s !== 'suspended';
  [].forEach.call(document.querySelectorAll('.rr button:not([aria-disabled])'), function (b) { b.disabled = s === 'suspended'; b.title = s === 'suspended' ? 'Re-run is off while the tenant is suspended (P-D8, decided - product owner)' : ''; });
};
"""
page('HF-TADM-03-tenant-home.html', 'Tenant Home', 'wf-03', sid('03'), 'wf-03-tenant-home.html',
     states(('normal', 'Normal'), ('empty', 'New tenant, nothing yet'), ('loading', 'Loading'), ('denied', 'Access denied'), ('suspended', 'Tenant suspended', 'normal')),
     main, '', js, desc='See the tenant documents, jobs, usage and feedback at a glance.')
