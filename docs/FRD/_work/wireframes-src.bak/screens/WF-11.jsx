(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, DataTable, Stats, useWF} = window;
const {Field} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const lib = [['Build the section structure', 'Bye-laws', 'v7', 'Approved', 'Platform'], ['Build the section structure', 'Tender', 'v3', 'Approved', 'Platform'], ['Summarise a document', 'Any', 'v4', 'Draft', 'KCHSL override'], ['Answer a question', 'Any', 'v2', 'Approved', 'Platform']]
    .map((p, i) => ({key: i, t: <b>{p[0]}</b>, d: p[1], v: p[2], s: <Pill tone={p[3] === 'Approved' ? 'ok' : 'warn'}>{p[3]}</Pill>, o: p[4] === 'Platform' ? p[4] : <Pill tone="info" dot={false}>{p[4]}</Pill>, act: <Btn small>Open</Btn>}));
  const vers = [['v7', 'Today', 'Imran', 'Approved', 'In use'], ['v6', '3 Dec 2026', 'Imran', 'Approved', 'Earlier'], ['v5', '19 Nov 2026', 'Meera', 'Approved', 'Earlier']].map((v, i) => ({key: i, v: <b>{v[0]}</b>, w: v[1], by: v[2], s: v[3], u: v[4], act: i === 0 ? '' : <Btn small>Switch back</Btn>}));
  return <AppShell title={state === 'versions' ? 'Build the section structure (Bye-laws)' : 'Prompt Library'} subtitle={state === 'versions' ? 'Version history' : 'The instructions the AI follows for each task and document type'} active="WF-11" crumbs={state === 'versions' ? 'Prompt Library' : undefined}
    actions={state === 'versions' ? <><Btn>Compare versions</Btn><Ask id="CQ-11"><Btn variant="primary">Approve for use</Btn></Ask></> : <Btn variant="primary" icon="plus">New prompt</Btn>}>
    {state === 'versions' ? <><Panel title={<>Versions <Mark n={2}/></>} sub="Every change creates a new version; each AI result records the version that made it" pad={false}>
      <DataTable columns={[{key: 'v', label: 'Version'}, {key: 'w', label: 'Saved'}, {key: 'by', label: 'By', hide: 'mobile'}, {key: 's', label: 'Status', hide: 'tablet'}, {key: 'u', label: 'State'}, {key: 'act', label: ''}]} rows={vers} cardTitle="v"/></Panel>
      <Panel title="Answer format" sub="Every answer must follow a set structure"><Field label="Repair attempts before the result is marked failed" value="2" mark={<Mark n={5}/>}/></Panel></> :
    <Panel pad={false}><DataTable columns={[{key: 't', label: <>Task <Mark n={1}/></>}, {key: 'd', label: 'Document type', hide: 'mobile'}, {key: 'v', label: 'Version', mono: true}, {key: 's', label: 'Status'}, {key: 'o', label: <>Source <Mark n={3}/></>, hide: 'tablet'}, {key: 'act', label: ''}]} rows={lib} cardTitle="t" cardSub="d"/></Panel>}
    <Note>The "Approve for use" button needs a rule on who may approve a prompt. <Mark n={4} open/></Note>
  </AppShell>;
}
WFScreen('WF-11', Screen);
})();
