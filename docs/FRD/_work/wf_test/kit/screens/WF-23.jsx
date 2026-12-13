(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, useWF} = window;
const {Field, Toggle} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tab = state || 'branding';
  const ft = [['Suggestion', 'In use'], ['Question', 'In use'], ['Concern', 'In use'], ['General Comment', 'In use'], ['Query', 'Retired']].map((r, i) => ({key: i, n: <b>{r[0]}</b>, s: <Pill tone={r[1] === 'In use' ? 'ok' : 'neutral'}>{r[1]}</Pill>, act: <Btn small>{r[1] === 'In use' ? 'Retire' : 'Bring back'}</Btn>}));
  const fs = [['Pending', 'First status'], ['Reviewed', ''], ['Resolved', 'Closes the item']].map((r, i) => ({key: i, n: <b>{r[0]}</b>, d: r[1], act: <Btn small>Edit</Btn>}));
  const lim = [['Largest file', '100 MB', '150 MB'], ['Most pages in a file', '500', '800'], ['Files in one batch', '50', '100']].map((r, i) => ({key: i, n: r[0], v: <b>{r[1]}</b>, m: r[2]}));
  return <AppShell title="Tenant Settings and Branding" subtitle="How the console and the screens of your organisation look and which choices are yours" active="WF-23" actions={<Btn variant="primary">Save changes</Btn>}>
    <Tabs tabs={[{id: 'branding', label: 'Branding', mark: <Mark n={1}/>}, {id: 'limits', label: 'Limits', mark: <Mark n={2}/>}, {id: 'types', label: 'Feedback types', mark: <Mark n={3}/>}, {id: 'statuses', label: 'Feedback statuses', mark: <Mark n={4}/>}]} value={tab}/>
    {tab === 'branding' && <Panel title="Your organisation's look" sub="Shown to your users in the console and in the viewer"><Ask id="CQ-20"><Field label="Product name" value="KCHSL Document Portal"/><Field label="Logo" value="kchsl-logo.png" hint="PNG or SVG, up to 1 MB"/><Field label="Main colour" value="#00646B" mono/></Ask><Note>A preview shows the change before it is saved. <Mark n={5} open/></Note></Panel>}
    {tab === 'limits' && <><Panel pad={false} title="Limits of your plan" sub="You can see them; you can change them only up to what the plan allows"><DataTable columns={[{key: 'n', label: 'Limit'}, {key: 'v', label: 'Now', align: 'right'}, {key: 'm', label: 'Most the plan allows', align: 'right'}]} rows={lim} cardTitle="n"/></Panel><Note>Every change is recorded in the audit trail with your name.</Note></>}
    {tab === 'types' && <Panel pad={false} title="Feedback types" sub="A type that is no longer wanted is retired, so older feedback keeps its type" right={<Btn small icon="plus">Add a type</Btn>}><DataTable columns={[{key: 'n', label: 'Type'}, {key: 's', label: 'Status'}, {key: 'act', label: ''}]} rows={ft} cardTitle="n"/></Panel>}
    {tab === 'statuses' && <Panel pad={false} title="Feedback statuses" sub="Every status change keeps who, when and an optional note" right={<Btn small icon="plus">Add a status</Btn>}><DataTable columns={[{key: 'n', label: 'Status'}, {key: 'd', label: 'Note'}, {key: 'act', label: ''}]} rows={fs} cardTitle="n"/></Panel>}
  </AppShell>;
}
WFScreen('WF-23', Screen);
})();
