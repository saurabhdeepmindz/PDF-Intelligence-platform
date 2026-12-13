(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, FilterBar, useWF} = window;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const platform = role === 'A3';
  const all = [['Today 10:42', 'Imran', 'Changed a limit', 'Largest file 100 MB to 150 MB', 'Done', 'KCHSL'], ['Today 10:31', 'Portal - production', 'Uploaded a document', 'D-1042', 'Done', 'KCHSL'], ['Today 09:55', 'Sunita', 'Published a document', 'D-0990 v2', 'Done', 'KCHSL'], ['Today 09:12', 'Unknown', 'Tried to reach another tenant', 'tnt_90d4c3', 'Refused', 'Deepmindz Demo']];
  const rows = all.filter(r => (platform || r[5] === 'KCHSL') && (state !== 'filtered' || r[4] === 'Refused' || !platform && false)).map((r, i) => ({key: i, w: r[0], who: r[1], a: <b>{r[2]}</b>, i: r[3], r: <Pill tone={r[4] === 'Done' ? 'ok' : 'bad'}>{r[4]}</Pill>, t: r[5]}));
  return <AppShell title="Audit Trail" subtitle={platform ? 'Who did what and when, for every tenant' : "Who did what and when in your organisation"} active="WF-18" actions={<Ask id="CQ-15"><Btn icon="download">Export <Mark n={5} open/></Btn></Ask>}>
    <Note icon="lock">Records cannot be changed or deleted by anyone, including administrators. <Mark n={1}/></Note>
    <FilterBar search filters={[{label: 'Person or application', value: 'Any'}, {label: 'Action', value: 'Any'}, {label: 'Result', value: state === 'filtered' ? 'Refused' : 'Any'}, {label: 'From', value: '1 Dec 2026'}]} right={<Mark n={2}/>}/>
    <Panel pad={false}><DataTable columns={[{key: 'w', label: 'When', mono: true}, {key: 'who', label: <>Who <Mark n={3}/></>}, {key: 'a', label: 'Action'}, {key: 'i', label: 'Item', hide: 'mobile'}, {key: 'r', label: 'Result'}].concat(platform ? [{key: 't', label: <>Tenant <Mark n={4}/></>, hide: 'tablet'}] : [])} rows={rows} cardTitle="a" cardSub="w"/></Panel>
  </AppShell>;
}
WFScreen('WF-18', Screen);
})();
