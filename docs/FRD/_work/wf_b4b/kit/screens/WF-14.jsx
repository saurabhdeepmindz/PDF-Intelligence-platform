(function () {
const {AppShell, Btn, Panel, Stats, FilterBar, Pill, Note, Mark, Ask, DataTable, Tabs, Select, useWF, useStore, WFGo, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const {DOCS} = window.WfSeed;
const ST = {Running: 'info', Queued: 'neutral', Failed: 'bad', Completed: 'ok'};
const STEPS = ['Validate', 'Read text', 'Text recognition', 'Structure', 'Review', 'Publish'];
const MAX_RERUNS = 3;   // illustrative; the limit is an open question (CQ-09)
const SEED = [
  {key: 'J-20936', doc: 'Bye-laws 2026.pdf', step: 'Structure', prog: 62, status: 'Running', ten: 'KCHSL', pipe: 'Extract and AI structure', dk: 'D-1042', reruns: 0},
  {key: 'J-20935', doc: 'Notice - AGM.pdf', step: 'Queued', prog: 0, status: 'Queued', ten: 'Deepmindz Demo', pipe: 'Extract only', reruns: 0},
  {key: 'J-20931', doc: 'Accounts FY25.pdf', step: 'Validate', prog: 10, status: 'Failed', ten: 'KCHSL', pipe: 'Extract and AI structure', dk: 'D-0962', why: 'The file is password protected', reruns: 0},
  {key: 'J-20927', doc: 'Scan 441.pdf', step: 'Text recognition', prog: 40, status: 'Failed', ten: 'KCHSL', pipe: 'Scan to published', why: 'The page quality was too low', detail: 'Page 7 quality too low (attempt 3 of 3)', reruns: 0},
  {key: 'J-20920', doc: 'Minutes Nov.pdf', step: 'Publish', prog: 100, status: 'Completed', ten: 'KCHSL', pipe: 'Scan to published', reruns: 0}];
const clock = (base, add) => { const t = base + add; return '10:' + String(Math.floor(t / 60) % 60).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
function Screen({wf, role}) {
  const {size, state} = useWF();
  const platform = role === 'A3';
  const [jobs, setJobs] = useStore('jobs', SEED);
  const [docs, setDocs] = useStore('docs', DOCS);
  const [tab, setTab] = useState(state === 'detail' ? 'log' : 'jobs');
  const [q, setQ] = useState(''); const [fs, setFs] = useState(state === 'failed' ? 'Failed' : 'All'); const [fp, setFp] = useState('All'); const [ft, setFt] = useState('All');
  const [sel, setSel] = useState('J-20927');
  const hi = React.useRef(takeFlash()).current;
  // failed or running documents of the shared list that have no job above get a row of their own
  const linked = jobs.map(j => j.dk).filter(Boolean);
  const extra = docs.filter(d => (d.status === 'Failed' || (d.status === 'Processing' && /Run again/.test(d.note))) && !linked.includes(d.key)).map(d => ({key: 'J-' + d.key.slice(2), doc: d.title + '.pdf', step: d.status === 'Failed' ? 'Validate' : 'Validate', prog: d.status === 'Failed' ? 10 : 5, status: d.status === 'Failed' ? 'Failed' : 'Running', ten: 'KCHSL', pipe: 'Extract and AI structure', dk: d.key, why: d.note, reruns: 0, virtual: true}));
  const all = jobs.map(j => { const d = j.dk && docs.find(x => x.key === j.dk); return d && j.status === 'Failed' && d.status !== 'Failed' ? {...j, status: 'Running', step: 'Validate', prog: 5, why: undefined} : j; }).concat(extra)
    .filter(j => platform || j.ten === 'KCHSL');
  const rerun = async j => {
    if (j.reruns >= MAX_RERUNS) return wfToast('warn', j.key + ' was already re-run ' + MAX_RERUNS + ' times, which is the most allowed. Ask the platform administrator.');
    const ok = await wfConfirm({title: 'Run ' + j.key + ' again?', body: j.doc + ' starts again from the first step. The re-run is recorded in the audit trail.', ok: 'Re-run'});
    if (!ok) return;
    const nj = {...j, status: 'Running', step: 'Validate', prog: 5, why: undefined, detail: undefined, reruns: j.reruns + 1, virtual: undefined};
    setJobs(jobs.some(x => x.key === j.key) ? jobs.map(x => x.key === j.key ? nj : x) : jobs.concat([nj]));
    if (j.dk) setDocs(docs.map(x => x.key === j.dk ? {...x, status: 'Processing', note: 'Run again, step 1 of 6'} : x));
    flash(j.key); setFs('All'); wfToast('ok', j.key + ' is running again (re-run ' + nj.reruns + ' of ' + MAX_RERUNS + '). The tenant administrator is told if it fails again.');
  };
  const refresh = () => { setJobs(jobs.map(j => j.status === 'Running' ? {...j, prog: Math.min(95, j.prog + 8)} : j)); wfToast('ok', 'List refreshed. Running jobs moved on.'); };
  const rows = all.filter(j => (fs === 'All' || (fs === 'Waiting' ? j.status === 'Queued' : j.status === fs)) && (fp === 'All' || j.pipe === fp) && (ft === 'All' || j.ten === ft) && (!q || (j.key + j.doc).toLowerCase().includes(q.toLowerCase())))
    .map(j => ({key: j.key, id: <b style={{cursor: 'pointer', textDecoration: 'underline'}} role="button" tabIndex={0} onClick={() => { setSel(j.key); setTab('log'); }}>{j.key}</b>, doc: j.doc, ten: j.ten, step: j.step, prog: j.prog + '%', st: <Pill tone={ST[j.status]}>{j.status}</Pill>, why: j.status === 'Failed' ? j.why : '-', sort: {id: j.key, prog: j.prog, st: j.status},
      act: <span style={{display: 'inline-flex', gap: 6}}>{j.status === 'Failed' && <Btn small icon="refresh-cw" onClick={() => rerun(j)}>Re-run</Btn>}<Btn small onClick={() => { setSel(j.key); setTab('log'); }}>Log</Btn></span>}));
  const cnt = s => all.filter(j => j.status === s).length;
  const job = all.find(j => j.key === sel) || all[0];
  const logOf = j => {
    if (!j) return [];
    if (j.status === 'Queued') return [];
    const idx = STEPS.indexOf(j.step === 'Text recognition' ? 'Text recognition' : j.step); const cur = idx < 0 ? 0 : idx; const out = []; let t = 62;
    for (let i = 0; i <= (j.status === 'Completed' ? STEPS.length - 1 : cur); i++) {
      const last = i === cur && j.status !== 'Completed'; const dur = [2, 15, 85, 30, 20, 5][i];
      out.push({s: STEPS[i], a: clock(0, t), b: last && j.status === 'Running' ? '-' : clock(0, t + dur), r: last ? (j.status === 'Failed' ? 'Failed' : 'Running') : 'Passed', e: last && j.status === 'Failed' ? (j.detail || j.why || '') : ''}); t += dur;
    }
    return out;
  };
  const log = logOf(job);
  return <AppShell title="Jobs and Logs" subtitle={platform ? 'Background jobs of every tenant' : "The tenant's background jobs and their processing log"} active="WF-14" actions={<Btn icon="refresh-cw" onClick={refresh}>Refresh</Btn>}>
    <Stats items={[{label: 'Waiting', value: 41 + cnt('Queued'), mark: <Mark n={1}/>, onClick: () => { setTab('jobs'); setFs('Waiting'); }, hint: 'Show waiting'}, {label: 'Running', value: 17 + cnt('Running'), onClick: () => { setTab('jobs'); setFs('Running'); }, hint: 'Show running'}, {label: 'Failed', value: cnt('Failed'), tone: 'bad', onClick: () => { setTab('jobs'); setFs('Failed'); }, hint: 'Show failed'}]}/>
    <Tabs tabs={[{id: 'jobs', label: 'Jobs'}, {id: 'log', label: 'Processing log', mark: <Mark n={4}/>}]} value={tab} onChange={setTab}/>
    {tab === 'jobs' && <><FilterBar search="Search by job or document" query={q} onSearch={setQ} filters={[{label: 'Status', value: fs, options: ['All', 'Waiting', 'Running', 'Failed', 'Completed'], onChange: setFs}, {label: 'Pipeline', value: fp, options: ['All', 'Extract only', 'Extract and AI structure', 'Scan to published'], onChange: setFp}].concat(platform ? [{label: 'Tenant', value: ft, options: ['All', 'KCHSL', 'Deepmindz Demo'], onChange: setFt}] : [])}/>
      <Panel pad={false}><DataTable pageSize={6} flash={hi} columns={[{key: 'id', label: <>Job <Mark n={2}/></>, mono: true, sortable: true}, {key: 'doc', label: 'Document', hide: 'mobile'}].concat(platform ? [{key: 'ten', label: 'Tenant', hide: 'tablet'}] : []).concat([{key: 'step', label: 'Current step', hide: 'tablet'}, {key: 'prog', label: 'Progress', align: 'right', hide: 'mobile', sortable: true}, {key: 'st', label: 'Status', sortable: true}]).concat(fs === 'Failed' ? [{key: 'why', label: 'Reason', wide: true}] : []).concat([{key: 'act', label: <Mark n={3}/>}])} rows={rows} cardTitle="id" cardSub="doc" empty="No jobs match the filters."/></Panel>
      {fs === 'Failed' && <Ask id="CQ-09"><Note tone="warn">A job is retried automatically, waiting longer after each attempt. After the last attempt it is declared failed and the tenant administrator is told. A job can be re-run by hand a limited number of times, and every re-run is recorded. <Mark n={5} open/></Note></Ask>}</>}
    {tab === 'log' && (job ? <><div style={{maxWidth: 360, marginBottom: 12}}><Select label="Job" value={job.key} options={all.map(j => ({value: j.key, label: j.key + ': ' + j.doc}))} onChange={setSel}/></div>
      <Panel title={'Job ' + job.key + ': ' + job.doc} sub="Step-by-step log, read only" pad={false} right={<>{job.dk && <Btn small onClick={() => WFGo('WF-24', {hash: 'status=' + (job.status === 'Failed' ? 'Failed' : 'Processing')})}>Open in Documents</Btn>}{job.status === 'Failed' && <Btn small icon="refresh-cw" onClick={() => rerun(job)}>Re-run</Btn>}</>}>
        <DataTable columns={[{key: 's', label: 'Step'}, {key: 'a', label: 'Started', mono: true, hide: 'mobile'}, {key: 'b', label: 'Ended', mono: true, hide: 'mobile'}, {key: 'r', label: 'Result'}, {key: 'e', label: 'Error detail', wide: true}]} rows={log.map((l, i) => ({key: i, s: l.s, a: l.a, b: l.b, r: <Pill tone={l.r === 'Passed' ? 'ok' : l.r === 'Running' ? 'info' : 'bad'}>{l.r}</Pill>, e: l.e || '-'}))} cardTitle="s" empty="This job has not started yet, so there is no log."/></Panel></> : <Note>There are no jobs to show.</Note>)}
  </AppShell>;
}
WFScreen('WF-14', Screen);
})();
