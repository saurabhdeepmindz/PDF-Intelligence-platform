(function () {
const {AppShell, Btn, Panel, DataTable, FilterBar, Pill, Note, Mark, Ask, Input, Select, Drawer, RowMenu, useWF, useStore, useRoute, WFGo, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const {TENANTS} = window.WfShared;
const PLANS = ['Trial', 'Standard'];
const CONFIGS = ['Copy of the platform defaults', 'Copy of KCHSL (first tenant)'];
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [route, goRoute] = useRoute();
  const [tenants, setTenants] = useStore('tenants', TENANTS);
  const [, setCur] = useStore('tenants_current', 't1');
  const [q, setQ] = useState(''); const [fs, setFs] = useState('All'); const [fp, setFp] = useState('All');
  const blank = {name: state === 'create' ? 'Lakeview Housing Society' : '', plan: 'Standard', cfg: CONFIGS[0], email: state === 'create' ? 'admin@lakeview.example' : ''};
  const [f, setF] = useState(blank); const [errs, setErrs] = useState({});
  const [drawer, setDrawer] = useState(state === 'create' || route === 'new');
  const hi = React.useRef(takeFlash()).current;
  React.useEffect(() => { if (state === 'suspend') act(tenants.find(t => t.key === 't4'), 'suspend'); if (state === 'delete') act(tenants.find(t => t.key === 't4'), 'delete'); }, []);
  React.useEffect(() => { if (route === 'new') setDrawer(true); }, [route]);
  const tone = {active: 'ok', onboarding: 'info', suspended: 'warn'};
  const lab = {active: 'Active', onboarding: 'Onboarding', suspended: 'Suspended'};
  const close = () => { setDrawer(false); setErrs({}); if (route === 'new') goRoute(''); };
  const create = () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Enter the tenant name.'; else if (tenants.some(t => t.name.toLowerCase() === f.name.trim().toLowerCase())) e.name = 'A tenant with this name already exists.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) e.email = 'Enter a valid e-mail address.';
    setErrs(e); if (Object.keys(e).length) return;
    const key = 't' + (tenants.length + 1) + Date.now() % 1000;
    setTenants(tenants.concat([{key, name: f.name.trim(), id: 'tnt_' + Math.random().toString(16).slice(2, 8), status: 'onboarding', plan: f.plan, tier: 'Shared', region: 'India', ws: 0, docs: '0'}]));
    flash(key); setDrawer(false); if (route === 'new') goRoute(''); setF({...blank, name: '', email: ''});
    wfToast('ok', 'Tenant created. An invitation was sent to ' + f.email.trim() + '.');
  };
  const act = async (t, what) => {
    if (!t) return;
    if (what === 'suspend') {
      if (!await wfConfirm({title: 'Suspend ' + t.name + '?', body: 'The tenant cannot send new work while it is suspended. Its data stays safe and you can resume it at any time.', ok: 'Suspend tenant', danger: true})) return;
      setTenants(tenants.map(x => x.key === t.key ? {...x, status: 'suspended'} : x)); flash(t.key); wfToast('ok', t.name + ' is suspended. The change is recorded in the audit trail.');
    } else if (what === 'resume') {
      if (!await wfConfirm({title: 'Resume ' + t.name + '?', body: 'The tenant can send new work again.', ok: 'Resume tenant'})) return;
      setTenants(tenants.map(x => x.key === t.key ? {...x, status: 'active'} : x)); flash(t.key); wfToast('ok', t.name + ' is active again.');
    } else if (what === 'delete') {
      if (!await wfConfirm({title: 'Delete ' + t.name + '?', body: 'Its documents, results, search data and logs will be removed after the agreed waiting period. The removal is recorded in the audit trail.', ok: 'Delete tenant', danger: true})) return;
      setTenants(tenants.filter(x => x.key !== t.key)); wfToast('ok', t.name + ' will be removed after the waiting period.');
    }
  };
  const open = t => { setCur(t.key); WFGo('WF-05'); };
  const rows = tenants.filter(t => (fs === 'All' || lab[t.status] === fs) && (fp === 'All' || t.plan === fp) && (!q || (t.name + t.id).toLowerCase().includes(q.toLowerCase())))
    .map(t => ({key: t.key, name: <b>{t.name}</b>, id: t.id, status: <Pill tone={tone[t.status]}>{lab[t.status]}</Pill>, plan: t.plan, ws: t.ws, docs: t.docs, sort: {name: t.name, plan: t.plan, status: t.status},
      act: <span style={{display: 'inline-flex', gap: 6}}><Btn small onClick={() => open(t)}>Open</Btn>{t.status === 'suspended' ? <Btn small onClick={() => act(t, 'resume')}>Resume</Btn> : <Btn small onClick={() => act(t, 'suspend')}>Suspend</Btn>}
        <RowMenu items={[{label: 'Delete tenant', icon: 'trash-2', danger: true, onClick: () => act(t, 'delete')}]}/></span>}));
  const exportList = () => wfToast('info', 'The list of tenants would be downloaded as a spreadsheet.');
  return <AppShell title="Tenants" subtitle="Create, set up, suspend and delete the organisations that use the platform" active="WF-04"
    crumbs="Tenants" actions={<Ask id="CQ-02"><Btn icon="plus" variant="primary" onClick={() => setDrawer(true)}>New tenant <Mark n={2}/></Btn></Ask>}>
    <FilterBar search="Search by name or identifier" query={q} onSearch={setQ} filters={[{label: 'Status', value: fs, options: ['All', 'Active', 'Onboarding', 'Suspended'], onChange: setFs}, {label: 'Plan', value: fp, options: ['All'].concat(PLANS), onChange: setFp}]} right={<Btn icon="download" onClick={exportList}>Export list</Btn>}/>
    <Panel pad={false} title={<>All tenants <Mark n={1}/></>} sub={tenants.length + ' tenants'}><DataTable flash={hi} pageSize={8} empty="No tenants match." columns={[{key: 'name', label: 'Tenant', sortable: true}, {key: 'id', label: 'Tenant identifier', mono: true, hide: 'tablet'}, {key: 'status', label: <>Status <Mark n={3}/></>, sortable: true}, {key: 'plan', label: 'Plan', hide: 'mobile', sortable: true},
      {key: 'ws', label: 'Workspaces', align: 'right', hide: 'tablet'}, {key: 'docs', label: 'Documents', align: 'right', hide: 'mobile'}, {key: 'act', label: <Mark n={4}/>}]} rows={rows} cardTitle="name" cardSub="id"/></Panel>
    <div style={{fontSize: 13, color: 'var(--wf-muted)'}}>Every action here is also available through the platform's programming interface.</div>
    <Drawer open={drawer} title="New tenant" sub="The tenant identifier is created for you" onClose={close} footer={<><Btn onClick={close}>Cancel</Btn><Btn variant="primary" onClick={create}>Create tenant</Btn></>}>
      <Input label="Tenant name" value={f.name} onChange={v => setF({...f, name: v})} error={errs.name} required mark={<Mark n={5}/>}/>
      <Select label="Plan" value={f.plan} options={PLANS} onChange={v => setF({...f, plan: v})} mark={<Mark n={6}/>}/>
      <Select label="Starting configuration" value={f.cfg} options={CONFIGS} onChange={v => setF({...f, cfg: v})} mark={<Mark n={7}/>}/>
      <Input label="First tenant administrator (e-mail)" value={f.email} onChange={v => setF({...f, email: v})} error={errs.email} required mark={<Mark n={8}/>} hint="An invitation is sent."/>
      <div style={{marginTop: 10}}><Note tone="warn">Suspending a tenant stops new work but keeps its data. Deleting a tenant removes its data after the waiting period. <Mark n={9}/> <Mark n={10} open/></Note></div></Drawer>
  </AppShell>;
}
WFScreen('WF-04', Screen);
})();
