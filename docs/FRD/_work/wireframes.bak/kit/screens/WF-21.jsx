(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, useWF} = window;
const {Field} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tab = state === 'limits' ? 'limits' : 'versions';
  const v = [['v1', 'Current', 'No end date'], ['v0 (beta)', 'Deprecated', '31 Mar 2027']].map((r, i) => ({key: i, v: <b>{r[0]}</b>, s: <Pill tone={r[1] === 'Current' ? 'ok' : 'warn'}>{r[1]}</Pill>, e: r[2], act: <Btn small>Change log</Btn>}));
  const l = [['Trial', '30 / min', '2,000 / day'], ['Standard', '120 / min', '50,000 / day'], ['Enterprise', 'Agreed', 'Agreed']].map((r, i) => ({key: i, p: <b>{r[0]}</b>, m: r[1], d: r[2], act: <Btn small>Edit</Btn>}));
  return <AppShell title="API Versions and Limits" subtitle="Which versions of the interface are live, and the rate limits of each plan" active="WF-21" actions={<Btn variant="primary" icon="plus">Add a version</Btn>}>
    <Tabs tabs={[{id: 'versions', label: 'Versions', mark: <Mark n={1}/>}, {id: 'limits', label: 'Rate limits', mark: <Mark n={3}/>}]} value={tab}/>
    {tab === 'versions' && <><Panel pad={false}><DataTable columns={[{key: 'v', label: 'Version'}, {key: 's', label: 'Status'}, {key: 'e', label: <>Ends <Mark n={2}/></>}, {key: 'act', label: ''}]} rows={v} cardTitle="v"/></Panel>
      <Panel title={<>Deprecation policy <Mark n={4} open/></>} sub="How long an old version is kept after a new one is released"><Ask id="CQ-18"><Field label="Minimum support period" value="12 months" select/></Ask></Panel></>}
    {tab === 'limits' && <><Panel pad={false}><DataTable columns={[{key: 'p', label: 'Plan'}, {key: 'm', label: 'Per minute', align: 'right'}, {key: 'd', label: 'Per day', align: 'right', hide: 'mobile'}, {key: 'act', label: ''}]} rows={l} cardTitle="p"/></Panel>
      <Note>Every response shows the limit and what is left. A refused request says when to try again. A repeated request carries a label and is carried out only once. <Mark n={5}/></Note></>}
  </AppShell>;
}
WFScreen('WF-21', Screen);
})();
