(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, FilterBar, Stats, useWF} = window;
const {Field} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const sec = [['Bye-laws 2026', '4. Voting rights', 9], ['Bye-laws 2026', '2. Membership', 5], ['Audit report FY25', 'Summary', 2]].map((r, i) => ({key: i, d: <b>{r[0]}</b>, s: r[1], c: <b>{r[2]}</b>, act: <Btn small>Open</Btn>}));
  const items = [['Concern', 'Rahul', 'The quorum figure looks different from the last version', 'Pending', 'warn'], ['Question', 'Meena', 'Does this apply to tenants as well?', 'Reviewed', 'info']].map((r, i) => ({key: i, ty: r[0], u: r[1], m: r[2], s: <Pill tone={r[4]}>{r[3]}</Pill>, act: <Btn small>Reply</Btn>}));
  return <AppShell title="Feedback Console" subtitle="Feedback from readers, grouped by document and section" active="WF-25" actions={<Ask id="CQ-22"><Btn icon="download">Export</Btn></Ask>}>
    <Stats items={[{label: 'Open', value: '16'}, {label: 'Pending', value: '9', tone: 'warn'}, {label: 'Past due date', value: '2', tone: 'bad', mark: <Mark n={4} open/>}]}/>
    <FilterBar search filters={[{label: 'Status', value: 'Any'}, {label: 'Type', value: 'Any'}, {label: 'Person', value: 'Any'}, {label: 'Date', value: 'Any'}]} right={<Mark n={2}/>}/>
    {state === 'items' ? <Panel pad={false} title="Bye-laws 2026, 4. Voting rights" sub="Feedback in this section, oldest first"><DataTable columns={[{key: 'ty', label: 'Type'}, {key: 'u', label: 'From'}, {key: 'm', label: 'Feedback', hide: 'mobile'}, {key: 's', label: <>Status <Mark n={3}/></>}, {key: 'act', label: ''}]} rows={items} cardTitle="m"/></Panel> :
    <Panel pad={false} title={<>By document and section <Mark n={1}/></>} sub="Busy sections stand out"><DataTable columns={[{key: 'd', label: 'Document'}, {key: 's', label: 'Section'}, {key: 'c', label: 'Items', align: 'right'}, {key: 'act', label: ''}]} rows={sec} cardTitle="d" cardSub="s"/></Panel>}
    <Note>Only the feedback of your own organisation is shown. Authors of anonymous feedback stay hidden. <Mark n={5}/></Note>
  </AppShell>;
}
WFScreen('WF-25', Screen);
})();
