(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, FilterBar, useWF} = window;
const {Field, Modal} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const d = [['D-1042', 'Housing society bye-laws 2026', 'Bye-laws', 'Processing', 'Reading text, step 3 of 6', 'info'], ['D-1041', 'Audit report FY25', 'Report', 'Failed', 'The scan is too faint to read', 'bad'], ['D-0990', 'Members register', 'Register', 'Published', 'Version 2', 'ok'], ['D-0988', 'Maintenance circular', 'Circular', 'Needs review', 'Waiting for a reviewer', 'warn']]
    .filter(r => state !== 'failed' || r[3] === 'Failed').map((r, i) => ({key: i, id: r[0], t: <b>{r[1]}</b>, ty: r[2], s: <Pill tone={r[5]}>{r[3]}</Pill>, n: r[4], act: r[3] === 'Failed' ? <Btn small icon="refresh-cw">Re-run</Btn> : <Btn small>Open</Btn>}));
  return <AppShell title="Documents" subtitle="Every document of your organisation, where it is in processing and what can be done with it" active="WF-24" actions={<Btn variant="primary" icon="upload">Upload documents</Btn>}>
    <FilterBar search filters={[{label: 'Status', value: state === 'failed' ? 'Failed' : 'Any'}, {label: 'Type', value: 'Any'}, {label: 'From', value: '1 Dec 2026'}]} right={<Mark n={1}/>}/>
    <Panel pad={false}><DataTable columns={[{key: 'id', label: 'No.', mono: true}, {key: 't', label: 'Title'}, {key: 'ty', label: 'Type', hide: 'mobile'}, {key: 's', label: <>Status <Mark n={2}/></>}, {key: 'n', label: <>Where it is <Mark n={3}/></>, hide: 'tablet'}, {key: 'act', label: <>Action <Mark n={4}/></>}]} rows={d} cardTitle="t" cardSub="id"/></Panel>
    <Ask id="CQ-21"><Note>More actions on a document: put on legal hold, move to the recycle bin. <Mark n={5} open/></Note></Ask>
    {state === 'delete' && <Modal title="Move to the recycle bin?" actions={<><Btn>Cancel</Btn><Btn variant="primary">Move</Btn></>}>The document leaves every list and search, and can be restored within the restore period. A document on legal hold cannot be moved.</Modal>}
  </AppShell>;
}
WFScreen('WF-24', Screen);
})();
