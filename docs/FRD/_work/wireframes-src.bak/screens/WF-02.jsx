(function () {
const {AppShell, Btn, Panel, Stats, DataTable, Pill, Note, Mark, Ask, Ic, useWF, Select} = window;
const {TENANTS} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tone = {active: 'ok', onboarding: 'info', suspended: 'warn'};
  const rows = TENANTS.map(t => ({key: t.key, name: t.name, status: <Pill tone={tone[t.status]}>{t.status === 'active' ? 'Active' : t.status === 'onboarding' ? 'Onboarding' : 'Suspended'}</Pill>, plan: t.plan, docs: t.docs, use: t.status === 'suspended' ? '-' : t.key === 't1' ? '62%' : '18%'}));
  return <AppShell title="Platform Dashboard" subtitle="Tenants, jobs, usage and health at a glance" active="WF-02"
    actions={<><Btn icon="plus" variant="primary">New tenant</Btn><Btn icon="refresh-cw">Refresh</Btn></>}>
    {state === 'alert' && <Note tone="warn">The text-recognition queue has passed its agreed limit (depth 412, limit 300). Look at Health and Status. <Mark n={4} open/></Note>}
    <Stats items={[
      {label: 'Active tenants', value: 3, note: '1 onboarding, 1 suspended', mark: <Mark n={1}/>},
      {label: 'Jobs running', value: 18, note: '42 waiting', mark: <Mark n={2}/>},
      {label: 'Failed in 24 hours', value: 5, tone: 'bad', note: 'across 2 tenants'},
      {label: 'Documents processed', value: '3,774', note: 'this month', mark: <Mark n={3}/>}]}/>
    <div style={{display: 'grid', gridTemplateColumns: size === 'desktop' ? '2fr 1fr' : '1fr', gap: 16}}>
      <Panel title="Tenants" sub="Status, plan and use of the plan" right={<Btn small variant="ghost">View all</Btn>} pad={false}>
        <DataTable columns={[{key: 'name', label: 'Tenant'}, {key: 'status', label: 'Status'}, {key: 'plan', label: 'Plan', hide: 'mobile'}, {key: 'docs', label: 'Documents', align: 'right', hide: 'tablet'}, {key: 'use', label: 'Plan used', align: 'right'}]} rows={rows} cardTitle="name"/></Panel>
      <div>
        <Panel title="Service health" sub="Live" right={<Btn small variant="ghost">Open</Btn>}>
          {[['API and SDK gateway', 'ok', 'Healthy'], ['Processing workers', 'ok', 'Healthy'], ['Text recognition', state === 'alert' ? 'bad' : 'ok', state === 'alert' ? 'Queue over limit' : 'Healthy'], ['AI services', 'warn', 'Slow, 1 provider on fall-back']].map(([n, t, l], i) =>
            <div key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < 3 ? '1px solid var(--wf-border-soft)' : 0, fontSize: 14}}><span>{n}</span><Pill tone={t}>{l}</Pill></div>)}
          <div style={{marginTop: 8}}><Mark n={4}/></div></Panel>
        <Panel title="Alerts" sub="Last 24 hours"><div style={{fontSize: 14, color: 'var(--wf-muted)'}}>{state === 'alert' ? '1 open alert, 2 resolved' : '0 open alerts, 2 resolved'}</div></Panel></div></div>
  </AppShell>;
}
WFScreen('WF-02', Screen);
})();
