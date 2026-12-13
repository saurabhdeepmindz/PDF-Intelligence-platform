from hfkit import *
from hfx import *

SUSP = ''
trows = [
    ('', [f'<b>{a("KCHSL (first tenant)", "WF-05")}</b>', st('Active'), 'Standard', '2,418', '48%']),
    ('', [f'<b>{a("Deepmindz Demo", "WF-05")}</b>', st('Active'), 'Trial', '312', '100%']),
    ('', [f'<b>{a("Riverside Societies Federation", "WF-05")}</b>', st('Onboarding'), 'Standard', '0', '0%']),
    ('', [f'<b>{a("Hillview Co-operative", "WF-05")}</b>', st('Suspended'), 'Standard', '1,044', '-'])]
tenants = card('Tenants', tbl(['Tenant', 'Status', 'Plan', 'num:Documents', 'num:Plan used'], trows), 'Status, plan and use of the plan. Select a tenant to open it',
               right=a('View all', 'WF-04', cls='btn btn-text sm'), pad=False)


def health(on):
    rows = [('API and SDK gateway', 'Healthy', 'WF-17'), ('Processing workers', 'Healthy', 'WF-17'),
            ('Text recognition', 'Over limit' if on else 'Healthy', 'WF-17'), ('AI services', 'Slow, 1 provider on fall-back', 'WF-10')]
    h = ''.join(f'<li style="display:flex;justify-content:space-between;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--stroke-100)"><a href="{href(w)}">{n}</a>'
                f'{st(t, "b-danger" if t == "Over limit" else "b-warning" if t.startswith("Slow") else "b-success")}</li>' for n, t, w in rows)
    return card('Service health', f'<ul style="list-style:none;margin:0;padding:0">{h}</ul>', 'Live', right=a('Open', 'WF-17', cls='btn btn-text sm')) + \
        card('Alerts', f'<p style="margin:0" class="muted">{"1 open alert, 2 resolved" if on else "0 open alerts, 2 resolved"} in the last 24 hours. ' + a('View', 'WF-17', 'alert' if on else 'normal') + '</p>', 'Last 24 hours')


def body(on=False):
    t = tiles(kpi('Active tenants', '2', '1 onboarding, 1 suspended', 'building', href=href('WF-04')),
              kpi('Jobs running', '18', '42 waiting', 'activity', href=href('WF-14')),
              kpi('Failed in 24 hours', '5', 'across 2 tenants', 'alert', 'err', href=href('WF-14', 'failed')),
              kpi('Documents processed', '3,774', 'this month', 'file', href=href('WF-16')))
    al = ''
    if on:
        al = alert('danger', 'Text recognition is over its limit', 'The text-recognition queue has passed its agreed limit (depth 412, limit 300). Look at Health and Status. ' + a('Open Health and Status', 'WF-17', 'alert', 'btn btn-outline sm'), 'alertC')
    return al + t + split(tenants, health(on))


main = crumbs('Home', 'Platform Dashboard') + head('Platform Dashboard', 'Tenants, jobs, usage and health at a glance. Updated just now (' + TODAY + ')',
        a(ic('plus') + 'New tenant', 'WF-04', cls='btn btn-primary') +
        '<button class="btn btn-neutral" type="button" id="refresh">' + ic('refresh') + 'Refresh</button>') + \
    '<div id="dsh">' + views(
        normal=body(False), alert=body(True),
        empty=card('', empty('No tenants yet', 'Create the first tenant to see its documents, jobs and usage here.', 'building', a('New tenant', 'WF-04', cls='btn btn-primary'))),
        loading=card('', loading(6)),
        denied=denied('the Platform Dashboard')) + '</div>'
js = r"""
$('refresh').onclick = function () { A.toast('success', 'The figures are up to date.'); };
"""
page('HF-PADM-02-platform-dashboard.html', 'Platform Dashboard', 'wf-02', sid('02'), 'wf-02-platform-dashboard.html',
     states(('normal', 'Normal'), ('alert', 'With an open alert'), ('empty', 'No tenants yet'), ('loading', 'Loading'), ('denied', 'Access denied')),
     main, '', js, desc='See tenants, jobs, usage and the health of the platform at a glance.')
