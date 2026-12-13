(function () {
const {AppShell, Btn, Panel, Stats, DataTable, Pill, Note, Mark, Ask, useWF, useStore, WFGo, wfToast, wfConfirm} = window;
const {DOCS} = window.WfSeed;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const empty = state === 'empty';
  const [docs, setDocs] = useStore('docs', DOCS);
  const [bump, setBump] = React.useState(0);
  const failed = docs.filter(d => d.status === 'Failed');
  const count = s => docs.filter(d => d.status === s).length;
  const rerun = d => { setDocs(docs.map(x => x.key === d.key ? {...x, status: 'Processing', note: 'Run again, step 1 of 6'} : x)); wfToast('ok', d.title + ' is being run again. The re-run is recorded in the audit trail.'); };
  const jobs = failed.map((d, i) => ({key: d.key, id: <b>{d.key}</b>, doc: d.title, step: 'Read text', why: d.note, act: <Btn small icon="refresh-cw" onClick={() => rerun(d)}>Re-run</Btn>}));
  const go = h => () => WFGo('WF-24', {hash: h});
  return <AppShell title="Tenant Home" subtitle="KCHSL (first tenant): documents, jobs, usage and alerts at a glance" active="WF-03" actions={<Btn icon="refresh-cw" onClick={() => { setBump(bump + 1); wfToast('info', 'Figures refreshed.'); }}>Refresh</Btn>}>
    {empty && <Note>Nothing has been processed yet. Documents sent to the platform will appear here. Ask your developer to send a first document, or create an application key.</Note>}
    <Stats items={[{label: 'Waiting', value: empty ? 0 : count('Waiting') + 42, mark: <Mark n={1}/>, onClick: go('status=Waiting'), hint: 'Open the documents waiting'}, {label: 'In progress', value: empty ? 0 : count('Processing') + 17, onClick: go('status=Processing')}, {label: 'Completed today', value: empty ? 0 : 236, tone: 'ok', onClick: go('status=Published')}, {label: 'Failed', value: empty ? 0 : failed.length, tone: failed.length && !empty ? 'bad' : undefined, onClick: go('status=Failed'), hint: 'Open the failed documents'}]}/>
    <div style={{display: 'grid', gridTemplateColumns: size === 'desktop' ? '2fr 1fr' : '1fr', gap: 16}}>
      <Panel title={<>Jobs needing attention <Mark n={2}/></>} sub="Failed jobs with the reason in plain words" pad={false} right={<Btn small variant="ghost" onClick={() => WFGo('WF-14')}>Open Jobs and Logs</Btn>}>
        <DataTable columns={[{key: 'id', label: 'Job', mono: true}, {key: 'doc', label: 'Document', hide: 'mobile'}, {key: 'step', label: 'Step', hide: 'tablet'}, {key: 'why', label: 'Reason'}, {key: 'act', label: ''}]} rows={empty ? [] : jobs} cardTitle="id" cardSub="doc" empty="No failed jobs."/></Panel>
      <div>
        <Panel title={<>Usage this month <Mark n={3}/></>} sub="Against the Standard plan">
          {[['Documents', '2,418 of 5,000', 48], ['Pages', '61,200 of 150,000', 41], ['AI use', '38% of allowance', 38]].map(([l, t, p], i) => <div key={i} style={{marginBottom: 12, fontSize: 13.5}}><div style={{display: 'flex', justifyContent: 'space-between'}}><span>{l}</span><span style={{color: 'var(--wf-muted)'}}>{empty ? '0' : t}</span></div>
            <div style={{height: 8, background: 'var(--wf-sunken)', border: '1px solid var(--wf-border)', marginTop: 4}}><div style={{width: empty ? '0%' : p + '%', height: '100%', background: 'var(--wf-primary)'}}/></div></div>)}</Panel>
        <Panel title={<>Open feedback <Mark n={4}/></>} sub="From readers"><div style={{font: '700 28px var(--wf-font-display)', color: 'var(--wf-heading)'}}>{empty ? 0 : 7}</div><Btn small variant="ghost" onClick={() => WFGo('WF-25')}>Open Feedback Console</Btn></Panel></div></div>
  </AppShell>;
}
WFScreen('WF-03', Screen);
})();
