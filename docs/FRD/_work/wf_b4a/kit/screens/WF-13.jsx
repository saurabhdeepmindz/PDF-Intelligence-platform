(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, useWF} = window;
const {Field, Toggle} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const platform = role === 'A3';
  const tab = state === 'routing' ? 'routing' : state === 'editor' || state === 'invalid' ? 'mine' : 'ready';
  const ready = [['Extract only', 'Validate, read text', 'Platform'], ['Extract and AI structure', 'Validate, read text, text recognition, structure, review', 'Platform'], ['Scan to published', 'Validate, text recognition, structure, review, publish', 'Platform']]
    .map((r, i) => ({key: i, name: <b>{r[0]}</b>, steps: r[1], by: r[2], act: platform ? <Btn small>Edit</Btn> : <Btn small>Copy</Btn>}));
  const steps = [['Validate', true], ['Read text', true], ['Text recognition', true], ['Structure', true], ['Review', true], ['Publish', true]];
  const order = state === 'invalid' ? [['Publish', true], ['Validate', true], ['Read text', true], ['Structure', true]] : steps;
  const rules = [['Confidence below 80%', 'Send to review'], ['Document type is notice', 'Skip structure step']].map((r, i) => ({key: i, c: r[0], a: r[1], act: <Btn small>Test</Btn>}));
  return <AppShell title="Pipelines and Profiles" subtitle="Ready-made pipelines, the tenant's own copies and the rules that route documents" active="WF-13" actions={tab === 'mine' ? <Btn variant="primary" icon="save">Save as new version</Btn> : <Btn variant="primary" icon="plus">New pipeline</Btn>}>
    <Tabs tabs={[{id: 'ready', label: 'Ready-made', mark: <Mark n={1}/>}, {id: 'mine', label: 'My pipelines', mark: <Mark n={2}/>}, {id: 'routing', label: 'Routing rules', mark: <Mark n={5}/>}]} value={tab}/>
    {tab === 'ready' && <Ask id="CQ-08"><Panel pad={false}><DataTable columns={[{key: 'name', label: 'Pipeline'}, {key: 'steps', label: 'Steps', hide: 'mobile'}, {key: 'by', label: 'Owner', hide: 'tablet'}, {key: 'act', label: ''}]} rows={ready} cardTitle="name" cardSub="steps"/></Panel></Ask>}
    {tab === 'mine' && <><Panel title="KCHSL bye-laws (version 3)" sub="Change the steps, save, and a new version is created" right={<Pill tone="info">Used by 1,204 documents</Pill>}>
      {state === 'invalid' && <Note tone="bad">This pipeline cannot be saved: the Publish step comes before the text is read. Move Publish to the end. <Mark n={4}/></Note>}
      {order.map(([n, on], i) => <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--wf-border-soft)'}}><span style={{width: 24, color: 'var(--wf-muted)', fontFamily: 'var(--wf-font-mono)'}}>{i + 1}</span><b style={{flex: 1}}>{n}</b><Toggle on={on}/><Btn small>Options</Btn><Btn small>Up</Btn></div>)}
      <div style={{marginTop: 10}}><Btn small icon="plus">Add a step</Btn> <Mark n={3}/></div></Panel></>}
    {tab === 'routing' && <><Note>A rule is a simple condition and an action, and can be tested before use. The platform records which route each document took and why.</Note>
      <Panel pad={false} title="Rules" right={<Btn small icon="plus">New rule</Btn>}><DataTable columns={[{key: 'c', label: 'Condition'}, {key: 'a', label: 'Action'}, {key: 'act', label: ''}]} rows={rules} cardTitle="c" cardSub="a"/></Panel></>}
  </AppShell>;
}
WFScreen('WF-13', Screen);
})();
