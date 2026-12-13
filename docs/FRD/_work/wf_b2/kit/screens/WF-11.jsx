(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, DataTable, Select, Input, TextArea, Drawer, RowMenu, useWF, useStore, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const DOC_KINDS = ['Any', 'Bye-laws', 'Tender', 'Report', 'Register', 'Circular'];
const mk = (n, status, by) => ({n, saved: n === 0 ? '' : 'Earlier', by, status});
const hist = (latest, draft) => { const v = []; for (let n = latest; n >= Math.max(1, latest - 2); n--) v.push({n, saved: n === latest ? 'Today' : (n === latest - 1 ? '3 Dec 2026' : '19 Nov 2026'), by: n % 2 ? 'Meera' : 'Imran', status: n === latest && draft ? 'Draft' : 'Approved', text: 'Instruction text of version ' + n + '. Follow the answer format exactly.'}); return v; };
const SEED = [
  {key: 'p1', task: 'Build the section structure', doc: 'Bye-laws', source: 'Platform', inUse: 7, repair: 2, versions: hist(7, false)},
  {key: 'p2', task: 'Build the section structure', doc: 'Tender', source: 'Platform', inUse: 3, repair: 2, versions: hist(3, false)},
  {key: 'p3', task: 'Summarise a document', doc: 'Any', source: 'KCHSL override', inUse: 3, repair: 2, versions: hist(4, true)},
  {key: 'p4', task: 'Answer a question', doc: 'Any', source: 'Platform', inUse: 2, repair: 2, versions: hist(2, false)}];
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [list, setList] = useStore('prompts', SEED);
  const [sel, setSel] = useState(state === 'versions' ? 'p1' : null);
  const [np, setNp] = useState(false); const [f, setF] = useState({task: '', doc: 'Any', text: ''}); const [errs, setErrs] = useState({});
  const [cmp, setCmp] = useState(false); const [ca, setCa] = useState(''); const [cb, setCb] = useState('');
  const [ed, setEd] = useState(false); const [et, setEt] = useState(''); const [rep, setRep] = useState('');
  const hi = React.useRef(takeFlash()).current;
  const p = list.find(x => x.key === sel);
  React.useEffect(() => { if (p) setRep(String(p.repair)); }, [sel]);
  const upd = (key, fn) => setList(list.map(x => x.key === key ? fn(x) : x));
  const save = () => {
    const e = {}; if (!f.task.trim()) e.task = 'Enter the task.'; else if (list.some(x => x.task.toLowerCase() === f.task.trim().toLowerCase() && x.doc === f.doc)) e.task = 'A prompt for this task and document type exists. Open it and save a new version instead.';
    if (!f.text.trim()) e.text = 'Write the instruction.';
    setErrs(e); if (Object.keys(e).length) return;
    const key = 'p' + (list.length + 1) + Date.now() % 1000;
    setList([{key, task: f.task.trim(), doc: f.doc, source: role === 'A3' ? 'Platform' : 'Tenant override', inUse: 0, repair: 2, versions: [{n: 1, saved: 'Today', by: 'You', status: 'Draft', text: f.text.trim()}]}].concat(list));
    flash(key); setNp(false); setF({task: '', doc: 'Any', text: ''}); wfToast('ok', 'Prompt saved as version 1 (draft). It is used only after it is approved.');
  };
  const approve = () => {
    const top = p.versions[0];
    if (top.status !== 'Draft') return wfToast('info', 'Version v' + top.n + ' is already approved' + (p.inUse === top.n ? ' and in use.' : '. Use "Switch back" on a version to put it in use.'));
    upd(p.key, x => ({...x, inUse: top.n, versions: x.versions.map(v => v.n === top.n ? {...v, status: 'Approved'} : v)})); flash('v' + top.n);
    wfToast('ok', 'v' + top.n + ' approved and in use. Each AI result records the version that made it.');
  };
  const sw = async v => {
    const ok = await wfConfirm({title: 'Use v' + v.n + ' again?', body: 'New AI results will use v' + v.n + '. Earlier results keep the version that made them.', ok: 'Use v' + v.n});
    if (!ok) return; upd(p.key, x => ({...x, inUse: v.n})); wfToast('ok', 'v' + v.n + ' is in use again.');
  };
  const saveVer = () => {
    if (!et.trim()) return wfToast('warn', 'The instruction cannot be empty.');
    const n = p.versions[0].n + 1;
    upd(p.key, x => ({...x, versions: [{n, saved: 'Today', by: 'You', status: 'Draft', text: et.trim()}].concat(x.versions)})); setEd(false); wfToast('ok', 'Saved as v' + n + ' (draft). Approve it to use it.');
  };
  const saveRep = () => {
    const n = Number(rep); if (!/^\d+$/.test(rep) || n < 0 || n > 5) return wfToast('warn', 'Enter a whole number from 0 to 5.');
    upd(p.key, x => ({...x, repair: n})); wfToast('ok', 'Repair attempts set to ' + n + '. A result that still breaks the format after that is marked failed.');
  };
  const runCmp = () => { if (!ca || !cb || ca === cb) return wfToast('warn', 'Choose two different versions to compare.'); setCmp('show'); };
  const rows = list.map(x => { const top = x.versions[0]; return {key: x.key, t: <b>{x.task}</b>, d: x.doc, v: 'v' + top.n, s: <Pill tone={top.status === 'Approved' ? 'ok' : 'warn'}>{top.status}</Pill>, o: x.source === 'Platform' ? x.source : <Pill tone="info" dot={false}>{x.source}</Pill>, sort: {t: x.task, v: top.n},
    act: <Btn small onClick={() => setSel(x.key)}>Open</Btn>}; });
  const vers = p ? p.versions.map(v => ({key: 'v' + v.n, v: <b>v{v.n}</b>, w: v.saved, by: v.by, s: <Pill tone={v.status === 'Approved' ? 'ok' : 'warn'}>{v.status}</Pill>, u: v.n === p.inUse ? 'In use' : v.status === 'Draft' ? 'Not yet in use' : 'Earlier',
    act: v.n === p.inUse || v.status === 'Draft' ? <Btn small onClick={() => { setEt(v.text); setEd(true); }}>View text</Btn> : <Btn small onClick={() => sw(v)}>Switch back</Btn>})) : [];
  const va = p && p.versions.find(v => 'v' + v.n === ca), vb = p && p.versions.find(v => 'v' + v.n === cb);
  return <AppShell title={p ? p.task + ' (' + p.doc + ')' : 'Prompt Library'} subtitle={p ? 'Version history' : 'The instructions the AI follows for each task and document type'} active="WF-11" crumbs={p ? 'Prompt Library' : undefined}
    actions={p ? <><Btn onClick={() => { setCa('v' + p.versions[0].n); setCb(p.versions[1] ? 'v' + p.versions[1].n : ''); setCmp(true); }}>Compare versions</Btn><Btn onClick={() => { setEt(p.versions[0].text); setEd('new'); }}>Edit instruction</Btn><Ask id="CQ-11"><Btn variant="primary" onClick={approve}>Approve for use</Btn></Ask><Btn onClick={() => setSel(null)}>Back to library</Btn></> : <Btn variant="primary" icon="plus" onClick={() => { setErrs({}); setNp(true); }}>New prompt</Btn>}>
    {p ? <><Panel title={<>Versions <Mark n={2}/></>} sub="Every change creates a new version; each AI result records the version that made it" pad={false}>
      <DataTable flash={hi} columns={[{key: 'v', label: 'Version'}, {key: 'w', label: 'Saved'}, {key: 'by', label: 'By', hide: 'mobile'}, {key: 's', label: 'Status', hide: 'tablet'}, {key: 'u', label: 'State'}, {key: 'act', label: ''}]} rows={vers} cardTitle="v"/></Panel>
      <Panel title="Answer format" sub="Every answer must follow a set structure" right={<Btn small variant="primary" onClick={saveRep}>Save</Btn>}><Input label={<>Repair attempts before the result is marked failed <Mark n={5}/></>} value={rep} onChange={setRep} style={{maxWidth: 260}}/></Panel></> :
    <Panel pad={false}><DataTable pageSize={6} flash={hi} columns={[{key: 't', label: <>Task <Mark n={1}/></>, sortable: true}, {key: 'd', label: 'Document type', hide: 'mobile'}, {key: 'v', label: 'Version', mono: true}, {key: 's', label: 'Status'}, {key: 'o', label: <>Source <Mark n={3}/></>, hide: 'tablet'}, {key: 'act', label: ''}]} rows={rows} cardTitle="t" cardSub="d"/></Panel>}
    <Note>The "Approve for use" button needs a rule on who may approve a prompt. <Mark n={4} open/></Note>
    <Drawer open={np} title="New prompt" sub="Saved as a draft; it is used only after approval" onClose={() => setNp(false)} footer={<><Btn onClick={() => setNp(false)}>Cancel</Btn><Btn variant="primary" onClick={save}>Save draft</Btn></>}>
      <Input label="Task" value={f.task} onChange={v => { setF({...f, task: v}); setErrs({}); }} error={errs.task} required placeholder="For example: Extract the key dates"/>
      <div style={{height: 10}}/><Select label="Document type" value={f.doc} options={DOC_KINDS} onChange={v => setF({...f, doc: v})}/>
      <div style={{height: 10}}/><TextArea label="Instruction" rows={6} value={f.text} onChange={v => { setF({...f, text: v}); setErrs({}); }} required/>
      {errs.text && <div style={{color: 'var(--wf-bad)', fontSize: 12.5}}>{errs.text}</div>}</Drawer>
    <Drawer open={!!cmp} title="Compare versions" onClose={() => setCmp(false)} footer={<><Btn onClick={() => setCmp(false)}>Close</Btn>{p && <Btn variant="primary" onClick={runCmp}>Compare</Btn>}</>}>
      {p && <><Select label="Version A" value={ca} options={[''].concat(p.versions.map(v => 'v' + v.n))} onChange={v => { setCa(v); if (cmp === 'show') setCmp(true); }}/><div style={{height: 10}}/>
        <Select label="Version B" value={cb} options={[''].concat(p.versions.map(v => 'v' + v.n))} onChange={v => { setCb(v); if (cmp === 'show') setCmp(true); }}/><div style={{height: 12}}/>
        {cmp === 'show' && va && vb && (va.text === vb.text ? <Note>The instruction text is the same in both versions.</Note> : <><Note>Instruction text differs between {ca} and {cb}.</Note>
          {[va, vb].map(v => <div key={v.n} style={{marginBottom: 8}}><b>v{v.n}</b><div style={{border: '1px solid var(--wf-border)', padding: 8, fontSize: 13, background: 'var(--wf-sunken)'}}>{v.text}</div></div>)}</>)}</>}</Drawer>
    <Drawer open={!!ed} title={ed === 'new' ? 'Edit instruction' : 'Instruction text'} sub={ed === 'new' ? 'Saving creates a new draft version' : 'Read only'} onClose={() => setEd(false)} footer={<><Btn onClick={() => setEd(false)}>{ed === 'new' ? 'Cancel' : 'Close'}</Btn>{ed === 'new' && <Btn variant="primary" onClick={saveVer}>Save as new version</Btn>}</>}>
      {ed === 'new' ? <TextArea label="Instruction" rows={8} value={et} onChange={setEt}/> : <div style={{border: '1px solid var(--wf-border)', padding: 10, background: 'var(--wf-sunken)', fontSize: 14}}>{et}</div>}</Drawer>
  </AppShell>;
}
WFScreen('WF-11', Screen);
})();
