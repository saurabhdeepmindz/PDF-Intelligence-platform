(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, useWF} = window;
const {Field, Modal} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tab = state === 'bin' ? 'bin' : state === 'due' ? 'due' : 'policy';
  const due = [['D-0712', 'Visitor log 2019', '14 Dec 2026', ''], ['D-0650', 'Old circular', '20 Dec 2026', 'Legal hold']].map((r, i) => ({key: i, id: r[0], t: <b>{r[1]}</b>, d: r[2], h: r[3] ? <Pill tone="warn">{r[3]}</Pill> : '', act: <Btn small>{r[3] ? 'Release hold' : 'Put on hold'}</Btn>}));
  const bin = [['D-1030', 'Draft notice', 'Deleted 2 Dec', '28 days left'], ['D-0999', 'Old register', 'Deleted 20 Nov', '16 days left']].map((r, i) => ({key: i, id: r[0], t: <b>{r[1]}</b>, d: r[2], l: r[3], act: <Btn small icon="rotate-ccw">Restore</Btn>}));
  return <AppShell title="Retention and Recycle Bin" subtitle="How long documents are kept, what is about to be removed and what can be brought back" active="WF-27">
    <Tabs tabs={[{id: 'policy', label: 'Retention policy', mark: <Mark n={1}/>}, {id: 'due', label: 'Due to be removed', mark: <Mark n={2}/>}, {id: 'bin', label: 'Recycle bin', mark: <Mark n={4}/>}]} value={tab}/>
    {tab === 'policy' && <Panel title="Retention policy" sub="Documents are removed automatically when this period ends"><Ask id="CQ-24"><Field label="Keep documents for" value="7 years" select/><Field label="Restore period in the recycle bin" value="30 days" select/></Ask><Note>A document on legal hold is never removed, by any route. Every removal and every hold is recorded in the audit trail. <Mark n={5}/></Note></Panel>}
    {tab === 'due' && <><Panel pad={false} title="Due in the next 30 days" sub="Review before the date; put a document on hold to keep it"><DataTable columns={[{key: 'id', label: 'No.', mono: true}, {key: 't', label: 'Title'}, {key: 'd', label: 'Removed on'}, {key: 'h', label: <>Hold <Mark n={3}/></>}, {key: 'act', label: ''}]} rows={due} cardTitle="t" cardSub="d"/></Panel></>}
    {tab === 'bin' && <><Panel pad={false}><DataTable columns={[{key: 'id', label: 'No.', mono: true}, {key: 't', label: 'Title'}, {key: 'd', label: 'Deleted'}, {key: 'l', label: 'Can be restored for', hide: 'mobile'}, {key: 'act', label: ''}]} rows={bin} cardTitle="t" cardSub="d"/></Panel><Note>Documents in the bin do not appear in lists or searches. A document on legal hold cannot be removed for good.</Note></>}
  </AppShell>;
}
WFScreen('WF-27', Screen);
})();
