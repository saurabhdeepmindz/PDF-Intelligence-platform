(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Stats, useWF} = window;
const {Field} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const platform = role === 'A3';
  const tab = state === 'statement' ? 'statement' : state === 'licence' ? 'licence' : 'usage';
  const rows = [['KCHSL (first tenant)', '2,418', '61,200', '4,300', '1.9 M', '38 GB', '9,120'], ['Deepmindz Demo', '312', '5,900', '0', '0.2 M', '4 GB', '1,010']].filter((r, i) => platform || i === 0)
    .map((r, i) => ({key: i, t: <b>{r[0]}</b>, d: r[1], p: r[2], o: r[3], a: r[4], s: r[5], c: r[6]}));
  const stm = [['October 2026', 'Issued', 'Rs 42,800'], ['November 2026', 'Issued', 'Rs 45,150'], ['December 2026', 'Open', 'In progress']].map((r, i) => ({key: i, m: <b>{r[0]}</b>, s: <Pill tone={r[1] === 'Issued' ? 'ok' : 'info'}>{r[1]}</Pill>, a: r[2], act: r[1] === 'Issued' ? <Btn small icon="download">Download</Btn> : ''}));
  const tabs = [{id: 'usage', label: 'Usage', mark: <Mark n={1}/>}, {id: 'statement', label: 'Monthly statements', mark: <Mark n={3}/>}].concat(platform ? [{id: 'licence', label: 'Licences', mark: <Mark n={5}/>}] : []);
  return <AppShell title="Usage and Billing Export" subtitle={platform ? 'Usage of every tenant, statements and licences' : "The tenant's usage and monthly statements"} active="WF-16"
    actions={platform ? <Ask id="CQ-14"><Btn icon="download" variant="primary">Export for billing <Mark n={4} open/></Btn></Ask> : <Btn icon="download">Export</Btn>}>
    <Tabs tabs={tabs} value={tab}/>
    {tab === 'usage' && <><Stats items={[{label: 'Documents', value: '2,730'}, {label: 'Pages', value: '67,100'}, {label: 'Storage', value: '42 GB'}]}/>
      <Panel pad={false} title="This month" sub="Every figure can be traced to the records behind it" right={<Btn small>Show records <Mark n={2}/></Btn>}><DataTable columns={[{key: 't', label: 'Tenant'}, {key: 'd', label: 'Documents', align: 'right'}, {key: 'p', label: 'Pages', align: 'right', hide: 'mobile'}, {key: 'o', label: 'Text recognition pages', align: 'right', hide: 'tablet'}, {key: 'a', label: 'AI tokens', align: 'right', hide: 'tablet'}, {key: 's', label: 'Storage', align: 'right', hide: 'tablet'}, {key: 'c', label: 'Calls', align: 'right', hide: 'mobile'}]} rows={rows} cardTitle="t"/></Panel></>}
    {tab === 'statement' && <><Panel pad={false}><DataTable columns={[{key: 'm', label: 'Month'}, {key: 's', label: 'Status'}, {key: 'a', label: 'Amount', align: 'right'}, {key: 'act', label: ''}]} rows={stm} cardTitle="m"/></Panel><Note>An issued statement never changes. A correction appears as a separate adjustment.</Note></>}
    {tab === 'licence' && <Panel title="On-premise licences" sub="Allowed features, allowed volume and expiry; checked without an internet connection"><Field label="Installation" value="Hillview Co-operative (on-premise)"/><Field label="Expires" value="30 Jun 2027"/><Note tone="warn">After expiry, existing documents stay readable but nothing new is processed. A warning is shown well before expiry.</Note></Panel>}
  </AppShell>;
}
WFScreen('WF-16', Screen);
})();
