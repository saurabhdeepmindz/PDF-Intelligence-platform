(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, useWF} = window;
const {Field, Toggle} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tab = state === 'storage' ? 'storage' : 'engines';
  const e = [['Offline text recognition', 'Offline', 'Allowed for all', 'Default'], ['Cloud engine A', 'Cloud', 'Only tenants that allow it', ''], ['Cloud engine B', 'Cloud', 'Not enabled', '']].map((r, i) => ({key: i, n: <b>{r[0]}</b>, k: <Pill tone={r[1] === 'Offline' ? 'ok' : 'info'} dot={false}>{r[1]}</Pill>, a: r[2], d: r[3], act: <Btn small>Edit</Btn>}));
  const s = [['Local disk', 'Connected', 'ok', 'Demo environment'], ['S3-compatible storage', 'Connected', 'ok', 'Hosted platform'], ['Network folder', 'Not set up', 'neutral', '-']].map((r, i) => ({key: i, n: <b>{r[0]}</b>, s: <Pill tone={r[2]}>{r[1]}</Pill>, u: r[3], act: <Btn small>Test connection</Btn>}));
  return <AppShell title="Engines and Storage" subtitle="Which text-recognition engines and storage back ends the platform may use" active="WF-22" actions={<Btn variant="primary" icon="plus">Add</Btn>}>
    <Tabs tabs={[{id: 'engines', label: 'Text-recognition engines', mark: <Mark n={1}/>}, {id: 'storage', label: 'Storage back ends', mark: <Mark n={3}/>}]} value={tab}/>
    {tab === 'engines' && <><Panel pad={false}><DataTable columns={[{key: 'n', label: 'Engine'}, {key: 'k', label: 'Kind'}, {key: 'a', label: <>Allowed <Mark n={2}/></>, hide: 'mobile'}, {key: 'd', label: 'Default', hide: 'tablet'}, {key: 'act', label: ''}]} rows={e} cardTitle="n" cardSub="a"/></Panel><Note>A cloud engine is used only when the tenant has allowed it, and an offline engine always stays available. The engine that read each page is recorded.</Note></>}
    {tab === 'storage' && <><Panel pad={false}><DataTable columns={[{key: 'n', label: 'Back end'}, {key: 's', label: <>Status <Mark n={4}/></>}, {key: 'u', label: 'Used by', hide: 'mobile'}, {key: 'act', label: ''}]} rows={s} cardTitle="n"/></Panel>
      <Ask id="CQ-19"><Note>Which clouds and storage the customer will run on is still to be agreed. <Mark n={5} open/></Note></Ask></>}
  </AppShell>;
}
WFScreen('WF-22', Screen);
})();
