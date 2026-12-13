(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Select, Input, Toggle, Drawer, RowMenu, useWF, useStore, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const ALL = ['Validate', 'Read text', 'Text recognition', 'Structure', 'Review', 'Publish'];
const READY = [
  {key: 'rd1', name: 'Extract only', steps: ['Validate', 'Read text'], by: 'Platform', ver: 1},
  {key: 'rd2', name: 'Extract and AI structure', steps: ['Validate', 'Read text', 'Text recognition', 'Structure', 'Review'], by: 'Platform', ver: 1},
  {key: 'rd3', name: 'Scan to published', steps: ['Validate', 'Text recognition', 'Structure', 'Review', 'Publish'], by: 'Platform', ver: 1}];
const MINE = [{key: 'm1', name: 'KCHSL bye-laws', version: 3, docs: 1204, steps: ALL.map(n => ({n, on: true}))}];
const RULES = [{key: 'u1', kind: 'conf', val: '80', action: 'Send to review'}, {key: 'u2', kind: 'type', val: 'notice', action: 'Skip structure step'}];
const ACTIONS = ['Send to review', 'Skip structure step', 'Mark as failed'];
const TYPES = ['notice', 'Bye-laws', 'Report', 'Register', 'Circular'];
const condText = r => r.kind === 'conf' ? 'Confidence below ' + r.val + '%' : 'Document type is ' + r.val;
// the order rules of a pipeline; returns a reason or ''
function check(steps) {
  const on = steps.filter(s => s.on).map(s => s.n);
  if (!on.length) return 'A pipeline needs at least one step switched on.';
  const pub = on.indexOf('Publish');
  if (pub !== -1 && pub !== on.length - 1) return 'The Publish step comes before ' + on[pub + 1] + '. Move Publish to the end.';
  if (on.includes('Validate') && on.indexOf('Validate') !== 0) return 'Validate must be the first step, so a bad file is refused before any work is done.';
  const rd = on.indexOf('Read text');
  for (const n of ['Structure', 'Review']) if (on.includes(n) && rd !== -1 && on.indexOf(n) < rd) return 'The ' + n + ' step comes before the text is read. Move it after Read text.';
  if (on.includes('Structure') && rd === -1 && !on.includes('Text recognition')) return 'The Structure step needs the text first: switch on Read text or Text recognition.';
  return '';
}
function Screen({wf, role}) {
  const {size, state} = useWF();
  const platform = role === 'A3';
  const [tab, setTab] = useState(state === 'routing' ? 'routing' : state === 'editor' || state === 'invalid' ? 'mine' : 'ready');
  const [ready, setReady] = useStore('pipelinesReady', READY);
  const [mine, setMine] = useStore('pipelinesMine', MINE);
  const [rules, setRules] = useStore('routingRules', RULES);
  const [selKey, setSelKey] = useState('m1');
  const cur = mine.find(m => m.key === selKey) || mine[0];
  const [work, setWork] = useState(state === 'invalid' ? [['Publish', true], ['Validate', true], ['Read text', true], ['Structure', true]].map(([n, on]) => ({n, on})) : (cur ? cur.steps : []));
  const [bad, setBad] = useState(state === 'invalid' ? check([['Publish', true], ['Validate', true], ['Read text', true], ['Structure', true]].map(([n, on]) => ({n, on}))) : '');
  const [dirty, setDirty] = useState(state === 'invalid');
  const [view, setView] = useState(null); const [vsteps, setVsteps] = useState([]);
  const [np, setNp] = useState(false); const [nf, setNf] = useState({name: '', from: 'Blank'}); const [nerr, setNerr] = useState('');
  const [addStep, setAddStep] = useState(false); const [as, setAs] = useState('');
  const [rule, setRule] = useState(null); const [rf, setRf] = useState({kind: 'conf', val: '', action: 'Send to review'}); const [rerr, setRerr] = useState('');
  const [tst, setTst] = useState(null); const [tv, setTv] = useState(''); const [tres, setTres] = useState(null);
  const hi = React.useRef(takeFlash()).current;
  const load = m => { setSelKey(m.key); setWork(m.steps); setBad(''); setDirty(false); };
  const setW = (w, d = true) => { setWork(w); setDirty(d); setBad(''); };
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= work.length) return; const w = work.slice(); [w[i], w[j]] = [w[j], w[i]]; setW(w); };
  const saveVersion = () => {
    const r = check(work);
    if (r) { setBad(r); return wfToast('warn', 'Not saved: ' + r); }
    setMine(mine.map(m => m.key === cur.key ? {...m, version: m.version + 1, steps: work} : m)); setDirty(false); flash(cur.key);
    wfToast('ok', cur.name + ' saved as version ' + (cur.version + 1) + '. Documents already processed keep the version that processed them.');
  };
  const copy = r => {
    let name = r.name + ' (my copy)', k = 2; while (mine.some(m => m.name === name)) name = r.name + ' (my copy ' + k++ + ')';
    const key = 'm' + (mine.length + 1) + Date.now() % 1000;
    setMine(mine.concat([{key, name, version: 1, docs: 0, steps: r.steps.map(n => ({n, on: true}))}])); load({key, steps: r.steps.map(n => ({n, on: true}))}); setTab('mine');
    wfToast('ok', '"' + r.name + '" copied to My pipelines as "' + name + '". The ready-made one is not changed.');
  };
  const createNew = () => {
    const name = nf.name.trim();
    if (!name) return setNerr('Enter a name.');
    if (mine.some(m => m.name.toLowerCase() === name.toLowerCase())) return setNerr('You already have a pipeline with this name.');
    const src = ready.find(r => r.name === nf.from); const steps = (src ? src.steps : ['Validate']).map(n => ({n, on: true}));
    const key = 'm' + (mine.length + 1) + Date.now() % 1000;
    setMine(mine.concat([{key, name, version: 1, docs: 0, steps}])); load({key, steps}); flash(key); setNp(false); setNf({name: '', from: 'Blank'}); setNerr(''); setTab('mine'); wfToast('ok', '"' + name + '" created as version 1.');
  };
  const openView = r => { setView(r); setVsteps(r.steps.map(n => ({n, on: true}))); };
  const savePlatform = () => {
    const on = vsteps.filter(s => s.on); const r = check(vsteps); if (r) return wfToast('warn', 'Not saved: ' + r);
    setReady(ready.map(x => x.key === view.key ? {...x, steps: on.map(s => s.n), ver: x.ver + 1} : x)); flash(view.key); wfToast('ok', view.name + ' saved as platform version ' + (view.ver + 1) + '. Tenant copies are not changed.'); setView(null);
  };
  const removeMine = async () => {
    if (mine.length < 2) return wfToast('warn', 'Keep at least one pipeline.');
    const ok = await wfConfirm({title: 'Delete "' + cur.name + '"?', body: cur.docs ? cur.docs.toLocaleString('en-IN') + ' documents were processed with it; they keep their history.' : 'No document used it.', ok: 'Delete pipeline', danger: true});
    if (!ok) return; const rest = mine.filter(m => m.key !== cur.key); setMine(rest); load(rest[0]); wfToast('ok', 'Pipeline deleted.');
  };
  const openRule = r => { setRule(r || 'new'); setRf(r ? {kind: r.kind, val: r.val, action: r.action} : {kind: 'conf', val: '', action: 'Send to review'}); setRerr(''); };
  const saveRule = () => {
    const v = rf.val.trim();
    if (!v) return setRerr(rf.kind === 'conf' ? 'Enter a confidence from 1 to 100.' : 'Enter a document type.');
    if (rf.kind === 'conf' && !(/^\d+$/.test(v) && +v >= 1 && +v <= 100)) return setRerr('Confidence must be a whole number from 1 to 100.');
    if (rules.some(r => r.kind === rf.kind && r.val.toLowerCase() === v.toLowerCase() && (rule === 'new' || r.key !== rule.key))) return setRerr('A rule with this condition exists.');
    const key = rule === 'new' ? 'u' + (rules.length + 1) + Date.now() % 1000 : rule.key;
    setRules(rule === 'new' ? rules.concat([{key, ...rf, val: v}]) : rules.map(r => r.key === key ? {...r, ...rf, val: v} : r)); flash(key); setRule(null); wfToast('ok', 'Rule saved. Test it before use.');
  };
  const delRule = async r => { const ok = await wfConfirm({title: 'Delete this rule?', body: condText(r) + ' will no longer route documents.', ok: 'Delete rule', danger: true}); if (ok) { setRules(rules.filter(x => x.key !== r.key)); wfToast('ok', 'Rule deleted.'); } };
  const runTest = () => {
    const r = tst; let hit;
    if (!tv.trim()) return setTres({tone: 'warn', text: r.kind === 'conf' ? 'Enter a confidence to test.' : 'Choose a document type to test.'});
    if (r.kind === 'conf') { if (!/^\d+$/.test(tv)) return setTres({tone: 'warn', text: 'Enter a whole number.'}); hit = +tv < +r.val; } else hit = tv.toLowerCase() === r.val.toLowerCase();
    setTres(hit ? {tone: 'ok', text: 'The rule matches. The document would take the action: ' + r.action + '. The route and the reason are recorded.'} : {tone: 'info', text: 'The rule does not match. The document carries on along its normal route.'});
  };
  const readyRows = ready.map(r => ({key: r.key, name: <b>{r.name}{platform && r.ver > 1 && <span style={{fontWeight: 400}}> (v{r.ver})</span>}</b>, steps: r.steps.join(', '), by: r.by, sort: {name: r.name},
    act: <span style={{display: 'inline-flex', gap: 6}}><Btn small onClick={() => openView(r)}>{platform ? 'Edit' : 'View'}</Btn>{!platform && <Btn small onClick={() => copy(r)}>Copy</Btn>}</span>}));
  const rRows = rules.map(r => ({key: r.key, c: condText(r), a: r.action, act: <span style={{display: 'inline-flex', gap: 6}}><Btn small onClick={() => { setTst(r); setTv(''); setTres(null); }}>Test</Btn><RowMenu items={[{label: 'Edit rule', icon: 'pencil', onClick: () => openRule(r)}, {label: 'Delete rule', icon: 'trash-2', danger: true, onClick: () => delRule(r)}]}/></span>}));
  const addable = ALL.filter(n => !work.some(s => s.n === n));
  return <AppShell title="Pipelines and Profiles" subtitle="Ready-made pipelines, the tenant's own copies and the rules that route documents" active="WF-13" actions={tab === 'mine' ? <Btn variant="primary" icon="save" onClick={saveVersion}>Save as new version</Btn> : tab === 'routing' ? <Btn variant="primary" icon="plus" onClick={() => openRule()}>New rule</Btn> : <Btn variant="primary" icon="plus" onClick={() => { setNerr(''); setNp(true); }}>New pipeline</Btn>}>
    <Tabs tabs={[{id: 'ready', label: 'Ready-made', mark: <Mark n={1}/>}, {id: 'mine', label: 'My pipelines', mark: <Mark n={2}/>}, {id: 'routing', label: 'Routing rules', mark: <Mark n={5}/>}]} value={tab} onChange={setTab}/>
    {tab === 'ready' && <Ask id="CQ-08"><Panel pad={false}><DataTable flash={hi} columns={[{key: 'name', label: 'Pipeline', sortable: true}, {key: 'steps', label: 'Steps', hide: 'mobile'}, {key: 'by', label: 'Owner', hide: 'tablet'}, {key: 'act', label: ''}]} rows={readyRows} cardTitle="name" cardSub="steps"/></Panel>
      {!platform && <Note>Ready-made pipelines are read only. Copy one to My pipelines to change its steps.</Note>}</Ask>}
    {tab === 'mine' && cur && <>{mine.length > 1 && <div style={{maxWidth: 320, marginBottom: 12}}><Select label="Pipeline" value={cur.key} options={mine.map(m => ({value: m.key, label: m.name}))} onChange={k => load(mine.find(m => m.key === k))}/></div>}
      <Panel title={cur.name + ' (version ' + cur.version + ')'} sub="Change the steps, save, and a new version is created" right={<>{dirty && <Pill tone="warn">Unsaved changes</Pill>}<Pill tone="info">Used by {cur.docs.toLocaleString('en-IN')} documents</Pill>{dirty && <Btn small onClick={() => load(cur)}>Discard changes</Btn>}<Btn small onClick={removeMine}>Delete</Btn></>}>
      {bad && <Note tone="bad">This pipeline cannot be saved: {bad} <Mark n={4}/></Note>}
      {work.map((s, i) => <div key={s.n} style={{display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '8px 0', borderBottom: '1px solid var(--wf-border-soft)'}}><span style={{width: 24, color: 'var(--wf-muted)', fontFamily: 'var(--wf-font-mono)'}}>{i + 1}</span><b style={{flex: 1, minWidth: 110, opacity: s.on ? 1 : .5}}>{s.n}</b><Toggle on={s.on} onChange={v => setW(work.map((x, j) => j === i ? {...x, on: v} : x))}/><Btn small onClick={() => wfToast('info', 'Options of the ' + s.n + ' step would open here.')}>Options</Btn><Btn small onClick={() => move(i, -1)}>Up</Btn><Btn small onClick={() => move(i, 1)}>Down</Btn></div>)}
      <div style={{marginTop: 10}}><Btn small icon="plus" onClick={() => { if (!addable.length) return wfToast('info', 'All steps are already in this pipeline.'); setAs(addable[0]); setAddStep(true); }}>Add a step</Btn> <Mark n={3}/></div></Panel></>}
    {tab === 'routing' && <><Note>A rule is a simple condition and an action, and can be tested before use. The platform records which route each document took and why.</Note>
      <Panel pad={false} title="Rules" right={<Btn small icon="plus" onClick={() => openRule()}>New rule</Btn>}><DataTable flash={hi} columns={[{key: 'c', label: 'Condition'}, {key: 'a', label: 'Action'}, {key: 'act', label: ''}]} rows={rRows} cardTitle="c" cardSub="a" empty="No rules yet."/></Panel></>}
    <Drawer open={!!view} title={view ? view.name : ''} sub={platform ? 'Platform admin: saving creates a new platform version; tenant copies are not changed' : 'Ready-made: read only'} onClose={() => setView(null)} footer={<><Btn onClick={() => setView(null)}>Close</Btn>{platform && <Btn variant="primary" onClick={savePlatform}>Save as new version</Btn>}{!platform && view && <Btn variant="primary" onClick={() => { copy(view); setView(null); }}>Copy to my pipelines</Btn>}</>}>
      {vsteps.map((s, i) => <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--wf-border-soft)'}}><span style={{width: 24, color: 'var(--wf-muted)', fontFamily: 'var(--wf-font-mono)'}}>{i + 1}</span><b style={{flex: 1}}>{s.n}</b>{platform ? <Toggle on={s.on} onChange={v => setVsteps(vsteps.map((x, j) => j === i ? {...x, on: v} : x))}/> : <Pill tone="ok">On</Pill>}</div>)}</Drawer>
    <Drawer open={np} title="New pipeline" sub="Start blank or from a ready-made one" onClose={() => setNp(false)} footer={<><Btn onClick={() => setNp(false)}>Cancel</Btn><Btn variant="primary" onClick={createNew}>Create pipeline</Btn></>}>
      <Input label="Name" value={nf.name} onChange={v => { setNf({...nf, name: v}); setNerr(''); }} error={nerr} required placeholder="For example: Tender documents"/><div style={{height: 10}}/>
      <Select label="Start from" value={nf.from} options={['Blank'].concat(ready.map(r => r.name))} onChange={v => setNf({...nf, from: v})}/></Drawer>
    <Drawer open={addStep} title="Add a step" onClose={() => setAddStep(false)} footer={<><Btn onClick={() => setAddStep(false)}>Cancel</Btn><Btn variant="primary" onClick={() => { setW(work.concat([{n: as, on: true}])); setAddStep(false); wfToast('ok', as + ' added at the end. Move it where it belongs, then save.'); }}>Add step</Btn></>}>
      <Select label="Step" value={as} options={addable} onChange={setAs}/></Drawer>
    <Drawer open={!!rule} title={rule === 'new' ? 'New rule' : 'Edit rule'} sub="A simple condition and an action" onClose={() => setRule(null)} footer={<><Btn onClick={() => setRule(null)}>Cancel</Btn><Btn variant="primary" onClick={saveRule}>Save rule</Btn></>}>
      <Select label="When" value={rf.kind} options={[{value: 'conf', label: 'Confidence is below'}, {value: 'type', label: 'Document type is'}]} onChange={v => { setRf({...rf, kind: v, val: ''}); setRerr(''); }}/><div style={{height: 10}}/>
      {rf.kind === 'conf' ? <Input label="Confidence (percent)" value={rf.val} onChange={v => { setRf({...rf, val: v}); setRerr(''); }} error={rerr} required placeholder="80"/> : <Select label="Document type" value={rf.val} options={[''].concat(TYPES)} onChange={v => { setRf({...rf, val: v}); setRerr(''); }}/>}
      {rf.kind === 'type' && rerr && <div style={{color: 'var(--wf-bad)', fontSize: 12.5}}>{rerr}</div>}<div style={{height: 10}}/>
      <Select label="Then" value={rf.action} options={ACTIONS} onChange={v => setRf({...rf, action: v})}/></Drawer>
    <Drawer open={!!tst} title="Test the rule" sub={tst ? condText(tst) + ' then ' + tst.action : ''} onClose={() => setTst(null)} footer={<><Btn onClick={() => setTst(null)}>Close</Btn><Btn variant="primary" onClick={runTest}>Run test</Btn></>}>
      {tst && (tst.kind === 'conf' ? <Input label="Sample confidence (percent)" value={tv} onChange={v => { setTv(v); setTres(null); }} placeholder="72"/> : <Select label="Sample document type" value={tv} options={[''].concat(TYPES)} onChange={v => { setTv(v); setTres(null); }}/>)}
      <div style={{height: 12}}/>{tres && <Note tone={tres.tone === 'ok' ? 'info' : tres.tone}>{tres.text}</Note>}</Drawer>
  </AppShell>;
}
WFScreen('WF-13', Screen);
})();
