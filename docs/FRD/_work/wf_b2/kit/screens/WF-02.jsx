(function () {
const {AppShell, Btn, Panel, Stats, DataTable, Pill, Note, Mark, Ask, Ic, useWF, useStore, WFGo, wfToast} = window;
const {useState} = React;
const {TENANTS} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tenants] = useStore('tenants', TENANTS);
  const [, setCur] = useStore('tenants_current', 't1');
  const [stamp, setStamp] = useState('just now');
  const tone = {active: 'ok', onboarding: 'info', suspended: 'warn'};
  const lab = {active: 'Active', onboarding: 'Onboarding', suspended: 'Suspended'};
  const n = s => tenants.filter(t => t.status === s).length;
  const open = r => { setCur(r.key); WFGo('WF-05'); };
  const rows = tenants.map(t => ({key: t.key, name: <b>{t.name}</b>, status: <Pill tone={tone[t.status]}>{lab[t.status]}</Pill>, plan: t.plan, docs: t.docs, use: t.status === 'suspended' ? '-' : t.key === 't1' ? '62%' : '18%'}));
  const refresh = () => { setStamp(new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})); wfToast('ok', 'The figures are up to date.'); };
  return <AppShell title="Platform Dashboard" subtitle={'Tenants, jobs, usage and health at a glance. Updated ' + stamp} active="WF-02"
    actions={<><Btn icon="plus" variant="primary" onClick={() => WFGo('WF-04', {hash: 'new'})}>New tenant</Btn><Btn icon="refresh-cw" onClick={refresh}>Refresh</Btn></>}>
    {state === 'alert' && <Note tone="warn">The text-recognition queue has passed its agreed limit (depth 412, limit 300). Look at Health and Status. <Btn small onClick={() => WFGo('WF-17')}>Open Health and Status</Btn> <Mark n={4} open/></Note>}
    <Stats items={[
      {label: 'Active tenants', value: n('active'), note: n('onboarding') + ' onboarding, ' + n('suspended') + ' suspended', mark: <Mark n={1}/>, onClick: () => WFGo('WF-04'), hint: 'Open Tenants'},
      {label: 'Jobs running', value: 18, note: '42 waiting', mark: <Mark n={2}/>, onClick: () => WFGo('WF-14'), hint: 'Open Jobs and Logs'},
      {label: 'Failed in 24 hours', value: 5, tone: 'bad', note: 'across 2 tenants', onClick: () => WFGo('WF-14', {hash: 'status=Failed'}), hint: 'See the failed jobs'},
      {label: 'Documents processed', value: '3,774', note: 'this month', mark: <Mark n={3}/>, onClick: () => WFGo('WF-16'), hint: 'Open Usage'}]}/>
    <div style={{display: 'grid', gridTemplateColumns: size === 'desktop' ? '2fr 1fr' : '1fr', gap: 16}}>
      <Panel title="Tenants" sub="Status, plan and use of the plan. Select a tenant to open it" right={<Btn small variant="ghost" onClick={() => WFGo('WF-04')}>View all</Btn>} pad={false}>
        <DataTable onRow={open} columns={[{key: 'name', label: 'Tenant'}, {key: 'status', label: 'Status'}, {key: 'plan', label: 'Plan', hide: 'mobile'}, {key: 'docs', label: 'Documents', align: 'right', hide: 'tablet'}, {key: 'use', label: 'Plan used', align: 'right'}]} rows={rows} cardTitle="name"/></Panel>
      <div>
        <Panel title="Service health" sub="Live" right={<Btn small variant="ghost" onClick={() => WFGo('WF-17')}>Open</Btn>}>
          {[['API and SDK gateway', 'ok', 'Healthy'], ['Processing workers', 'ok', 'Healthy'], ['Text recognition', state === 'alert' ? 'bad' : 'ok', state === 'alert' ? 'Queue over limit' : 'Healthy'], ['AI services', 'warn', 'Slow, 1 provider on fall-back']].map(([nm, t, l], i) =>
            <div key={i} onClick={() => WFGo(nm === 'AI services' ? 'WF-10' : 'WF-17')} style={{cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < 3 ? '1px solid var(--wf-border-soft)' : 0, fontSize: 14}}><span>{nm}</span><Pill tone={t}>{l}</Pill></div>)}
          <div style={{marginTop: 8}}><Mark n={4}/></div></Panel>
        <Panel title="Alerts" sub="Last 24 hours" right={<Btn small variant="ghost" onClick={() => WFGo('WF-17')}>View</Btn>}><div style={{fontSize: 14, color: 'var(--wf-muted)'}}>{state === 'alert' ? '1 open alert, 2 resolved' : '0 open alerts, 2 resolved'}</div></Panel></div></div>
  </AppShell>;
}
WFScreen('WF-02', Screen);
})();
