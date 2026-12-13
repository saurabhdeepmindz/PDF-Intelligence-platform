(function () {
const {AppShell, Btn, Panel, DataTable, FilterBar, Pill, Note, Mark, Ask, Ic, useWF} = window;
const {TENANTS, Modal, Field} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tone = {active: 'ok', onboarding: 'info', suspended: 'warn'};
  const lab = {active: 'Active', onboarding: 'Onboarding', suspended: 'Suspended'};
  const rows = TENANTS.map(t => ({key: t.key, name: <b>{t.name}</b>, id: t.id, status: <Pill tone={tone[t.status]}>{lab[t.status]}</Pill>, plan: t.plan, ws: t.ws, docs: t.docs,
    act: <span style={{display: 'flex', gap: 6}}><Btn small>Open</Btn>{t.status === 'suspended' ? <Btn small>Resume</Btn> : <Btn small>Suspend</Btn>}</span>}));
  const dlg = state === 'create' ? <Modal title="New tenant" actions={<><Btn>Cancel</Btn><Btn variant="primary">Create tenant</Btn></>}>
      <Field label="Tenant name" value="Lakeview Housing Society" mark={<Mark n={5}/>}/>
      <Field label="Plan" value="Standard" select mark={<Mark n={6}/>}/>
      <Field label="Starting configuration" value="Copy of the platform defaults" select mark={<Mark n={7}/>}/>
      <Field label="First tenant administrator (e-mail)" value="admin@lakeview.example" mark={<Mark n={8}/>} hint="An invitation is sent. The tenant identifier is created for you."/></Modal>
    : state === 'suspend' ? <Modal title="Suspend Hillview Co-operative?" actions={<><Btn>Cancel</Btn><Btn variant="primary" style={{background: 'var(--wf-bad)'}}>Suspend tenant</Btn></>}>
      <Note tone="warn">The tenant cannot send new work while it is suspended. Its data stays safe and you can resume it at any time. <Mark n={9}/></Note></Modal>
    : state === 'delete' ? <Modal title="Delete Hillview Co-operative?" actions={<><Btn>Cancel</Btn><Btn variant="primary" style={{background: 'var(--wf-bad)'}}>Delete tenant</Btn></>}>
      <Note tone="bad">Its documents, results, search data and logs will be removed after the agreed waiting period. The removal is recorded in the audit trail. <Mark n={10} open/></Note></Modal> : null;
  return <div style={{position: 'relative'}}><AppShell title="Tenants" subtitle="Create, set up, suspend and delete the organisations that use the platform" active="WF-04"
    crumbs="Tenants" actions={<Ask id="CQ-02"><Btn icon="plus" variant="primary">New tenant <Mark n={2}/></Btn></Ask>}>
    <FilterBar search filters={[{label: 'Status', value: 'All'}, {label: 'Plan', value: 'All'}]} count={0} right={<Btn icon="download">Export list</Btn>}/>
    <Panel pad={false} title={<>All tenants <Mark n={1}/></>} sub="Four tenants"><DataTable columns={[{key: 'name', label: 'Tenant'}, {key: 'id', label: 'Tenant identifier', mono: true, hide: 'tablet'}, {key: 'status', label: <>Status <Mark n={3}/></>}, {key: 'plan', label: 'Plan', hide: 'mobile'},
      {key: 'ws', label: 'Workspaces', align: 'right', hide: 'tablet'}, {key: 'docs', label: 'Documents', align: 'right', hide: 'mobile'}, {key: 'act', label: <Mark n={4}/>}]} rows={rows} cardTitle="name" cardSub="id"/></Panel>
    <div style={{fontSize: 13, color: 'var(--wf-muted)'}}>Every action here is also available through the platform's programming interface.</div>
  </AppShell>{dlg}</div>;
}
WFScreen('WF-04', Screen);
})();
