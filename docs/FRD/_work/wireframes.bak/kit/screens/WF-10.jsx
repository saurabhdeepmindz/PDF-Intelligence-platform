(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, useWF} = window;
const {Field, Modal, Toggle} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tab = state === 'routing' ? 'routing' : 'providers';
  const prov = [['Provider A (cloud)', 'Outside provider', 'Healthy', 'sk-••••4d1e', 'Platform'], ['Provider B (cloud)', 'Outside provider', 'Slow', 'sk-••••90ab', 'Platform'], ['Local model set', 'Self-hosted', 'Healthy', 'No key needed', 'KCHSL, Demo']]
    .map((p, i) => ({key: i, n: <b>{p[0]}</b>, k: p[1], s: <Pill tone={p[2] === 'Healthy' ? 'ok' : 'warn'}>{p[2]}</Pill>, c: p[3], u: p[4]}));
  const routes = [['Structure a document', 'Provider A', 'Provider B', 'None'], ['Summarise', 'Provider B', 'Local model set', 'Hillview Co-operative'], ['Answer a question', 'Provider A', 'Provider B', 'None']]
    .map((r, i) => ({key: i, t: <b>{r[0]}</b>, p: r[1], b: r[2], f: r[3], act: <Btn small>Edit</Btn>}));
  const dlg = state === 'add' ? <Modal title="Add an AI provider" actions={<><Btn>Cancel</Btn><Btn variant="primary">Add provider</Btn></>}>
    <Field label="Provider" value="Provider C (cloud)" select/><Field label="Where it runs" value="Outside provider" select mark={<Mark n={2}/>}/><Field label="Credential" value="sk-••••••••" hint="Stored securely and never shown in full." /></Modal> : null;
  return <div style={{position: 'relative'}}><AppShell title="AI Providers and Routing" subtitle="Which AI services the platform may use, and which one answers each task" active="WF-10" actions={<Ask id="CQ-10"><Btn variant="primary" icon="plus">Add provider</Btn></Ask>}>
    <Tabs tabs={[{id: 'providers', label: 'Providers', mark: <Mark n={1}/>}, {id: 'routing', label: 'Routing and fall-back', mark: <Mark n={3}/>}]} value={tab}/>
    {tab === 'providers' && <><Panel pad={false}><DataTable columns={[{key: 'n', label: 'Provider'}, {key: 'k', label: 'Kind', hide: 'mobile'}, {key: 's', label: 'Status'}, {key: 'c', label: 'Credential', mono: true, hide: 'tablet'}, {key: 'u', label: 'Used by', hide: 'tablet'}]} rows={prov} cardTitle="n" cardSub="k"/></Panel>
      <Note>A tenant set to private models makes no outside call. Some features are less capable with a private model, and the platform says which. <Mark n={5}/></Note></>}
    {tab === 'routing' && <Panel pad={false} title="Routing" sub="A task is sent to its first choice; a backup answers when the first fails or is too slow"><DataTable columns={[{key: 't', label: 'Task'}, {key: 'p', label: 'First choice'}, {key: 'b', label: 'Backup'}, {key: 'f', label: <>No fall-back for <Mark n={4}/></>, hide: 'mobile'}, {key: 'act', label: ''}]} rows={routes} cardTitle="t" cardSub="p"/></Panel>}
  </AppShell>{dlg}</div>;
}
WFScreen('WF-10', Screen);
})();
