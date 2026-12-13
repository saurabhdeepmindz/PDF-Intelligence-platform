(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Stats, useWF} = window;
const {Field, Toggle} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tab = state === 'tenant' ? 'tenant' : 'plans';
  const plans = [['Trial', 'Ingestion, text recognition', '200', '5,000', '1'], ['Standard', 'Ingestion, text recognition, AI structuring', '5,000', '150,000', '2'], ['Enterprise', 'All modules', 'Agreed', 'Agreed', '0']].map((p, i) => ({key: i, n: <b>{p[0]}</b>, m: p[1], d: p[2], pg: p[3], t: p[4], act: <Btn small>Edit</Btn>}));
  const lim = [['Documents per month', '2,418', '4,000', '5,000', 48], ['Pages per month', '61,200', '120,000', '150,000', 41], ['AI allowance', '38%', '80%', '100%', 38]].map((l, i) => ({key: i, n: <b>{l[0]}</b>, u: <><span>{l[1]}</span><div style={{height: 6, background: 'var(--wf-sunken)', border: '1px solid var(--wf-border)', marginTop: 4}}><div style={{width: l[4] + '%', height: '100%', background: 'var(--wf-primary)'}}/></div></>, s: l[2], h: l[3]}));
  return <AppShell title="Plans and Quotas" subtitle="What each plan includes, and the limits that apply to each tenant" active="WF-15" actions={tab === 'plans' ? <Ask id="CQ-13"><Btn variant="primary" icon="plus">New plan</Btn></Ask> : <Btn variant="primary" icon="save">Save</Btn>}>
    <Tabs tabs={[{id: 'plans', label: 'Plans', mark: <Mark n={1}/>}, {id: 'tenant', label: 'Limits of a tenant', mark: <Mark n={3}/>}]} value={tab}/>
    {tab === 'plans' && <><Panel pad={false}><DataTable columns={[{key: 'n', label: 'Plan'}, {key: 'm', label: <>Modules on <Mark n={2}/></>, hide: 'mobile'}, {key: 'd', label: 'Documents / month', align: 'right'}, {key: 'pg', label: 'Pages / month', align: 'right', hide: 'tablet'}, {key: 't', label: 'Tenants', align: 'right', hide: 'tablet'}, {key: 'act', label: ''}]} rows={plans} cardTitle="n" cardSub="m"/></Panel>
      <Note>A request for a feature not in the tenant's plan is refused with a message naming the plan needed. A plan change can apply at once or at the start of the next period. <Mark n={5}/></Note></>}
    {tab === 'tenant' && <><Panel title="KCHSL (first tenant)" sub="Standard plan" right={<Btn small>Change tenant</Btn>}/>
      <Panel pad={false} title="Limits and use"><DataTable columns={[{key: 'n', label: 'Limit'}, {key: 'u', label: 'Used this month'}, {key: 's', label: <>Warn at <Mark n={4}/></>, align: 'right'}, {key: 'h', label: 'Stop at', align: 'right'}]} rows={lim} cardTitle="n"/></Panel>
      <Note>A job accepted before a hard limit is reached is allowed to finish. The tenant is told which limit was reached and how to raise it.</Note></>}
  </AppShell>;
}
WFScreen('WF-15', Screen);
})();
