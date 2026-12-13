(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Select, Input, Drawer, RowMenu, useWF, useStore, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const PROVIDERS = [
  {key: 'pa', name: 'Provider A (cloud)', kind: 'Outside provider', health: 'Healthy', cred: 'sk-••••4d1e', used: 'Platform', on: true},
  {key: 'pb', name: 'Provider B (cloud)', kind: 'Outside provider', health: 'Slow', cred: 'sk-••••90ab', used: 'Platform', on: true},
  {key: 'pl', name: 'Local model set', kind: 'Self-hosted', health: 'Healthy', cred: 'No key needed', used: 'KCHSL, Demo', on: true}];
const ROUTES = [
  {key: 'r1', task: 'Structure a document', first: 'Provider A (cloud)', backup: 'Provider B (cloud)', none: 'None'},
  {key: 'r2', task: 'Summarise', first: 'Provider B (cloud)', backup: 'Local model set', none: 'Hillview Co-operative'},
  {key: 'r3', task: 'Answer a question', first: 'Provider A (cloud)', backup: 'Provider B (cloud)', none: 'None'}];
const CATALOGUE = ['Provider A (cloud)', 'Provider B (cloud)', 'Provider C (cloud)', 'Provider D (cloud)', 'Local model set'];
const TENANT_OPTS = ['None', 'KCHSL', 'Hillview Co-operative', 'Deepmindz Demo'];
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tab, setTab] = useState(state === 'routing' ? 'routing' : 'providers');
  const [prov, setProv] = useStore('providers', PROVIDERS);
  const [routes, setRoutes] = useStore('routes', ROUTES);
  const [add, setAdd] = useState(state === 'add');
  const [f, setF] = useState({name: 'Provider C (cloud)', kind: 'Outside provider', cred: ''}); const [errs, setErrs] = useState({});
  const [edit, setEdit] = useState(null); const [ef, setEf] = useState({}); const [eerr, setEerr] = useState('');
  const hi = React.useRef(takeFlash()).current;
  const names = prov.filter(p => p.on).map(p => p.name);
  const openAdd = () => { setF({name: CATALOGUE.find(c => !prov.some(p => p.name === c)) || CATALOGUE[0], kind: 'Outside provider', cred: ''}); setErrs({}); setAdd(true); };
  const saveAdd = () => {
    const e = {};
    if (prov.some(p => p.name === f.name)) e.name = 'This provider is already added.';
    if (f.kind === 'Outside provider' && !f.cred.trim()) e.cred = 'Enter the credential.';
    setErrs(e); if (Object.keys(e).length) return;
    const key = 'p' + (prov.length + 1) + f.name.length;
    setProv(prov.concat([{key, name: f.name, kind: f.kind, health: 'Healthy', cred: f.kind === 'Self-hosted' ? 'No key needed' : 'sk-••••' + f.cred.trim().slice(-4).padStart(4, '•'), used: 'Not used yet', on: true}]));
    flash(key); setAdd(false); setTab('providers'); wfToast('ok', f.name + ' added. The credential is stored securely and is never shown in full.');
  };
  const test = p => { setProv(prov.map(x => x.key === p.key ? {...x, health: 'Healthy'} : x)); wfToast('ok', p.name + ' answered the test request. It is marked healthy.'); };
  const toggle = async p => {
    if (p.on) {
      const inUse = routes.filter(r => r.first === p.name || r.backup === p.name);
      const ok = await wfConfirm({title: 'Switch off ' + p.name + '?', body: inUse.length ? 'It is used by routing for: ' + inUse.map(r => r.task).join(', ') + '. Those tasks will be refused until you choose another provider.' : 'No task uses it now.', ok: 'Switch off', danger: true});
      if (!ok) return;
    }
    setProv(prov.map(x => x.key === p.key ? {...x, on: !x.on} : x)); wfToast('ok', p.name + (p.on ? ' is switched off.' : ' is switched on.'));
  };
  const remove = async p => {
    const inUse = routes.filter(r => r.first === p.name || r.backup === p.name);
    if (inUse.length) return wfToast('warn', p.name + ' is used by routing (' + inUse.map(r => r.task).join(', ') + '). Change the routing first.');
    const ok = await wfConfirm({title: 'Remove ' + p.name + '?', body: 'The stored credential is deleted. Tenants that use it will fall back to the platform default.', ok: 'Remove provider', danger: true});
    if (!ok) return; setProv(prov.filter(x => x.key !== p.key)); wfToast('ok', p.name + ' removed.');
  };
  const openEdit = r => { setEdit(r); setEf({first: r.first, backup: r.backup, none: r.none}); setEerr(''); };
  const saveEdit = () => {
    if (ef.first === ef.backup) return setEerr('The backup must be a different provider from the first choice.');
    setRoutes(routes.map(r => r.key === edit.key ? {...r, ...ef} : r)); flash(edit.key); wfToast('ok', 'Routing for "' + edit.task + '" saved. It applies to the next request.'); setEdit(null);
  };
  const pRows = prov.map(p => ({key: p.key, n: <b>{p.name}</b>, k: p.kind, s: p.on ? <Pill tone={p.health === 'Healthy' ? 'ok' : 'warn'}>{p.health}</Pill> : <Pill tone="neutral">Switched off</Pill>, c: p.cred, u: p.used, sort: {n: p.name, k: p.kind},
    act: <span style={{display: 'inline-flex', gap: 6}}><Btn small onClick={() => test(p)}>Test</Btn><RowMenu items={[{label: p.on ? 'Switch off' : 'Switch on', icon: 'power', onClick: () => toggle(p)}, {label: 'Remove provider', icon: 'trash-2', danger: true, onClick: () => remove(p)}]}/></span>}));
  const rRows = routes.map(r => ({key: r.key, t: <b>{r.task}</b>, p: r.first, b: r.backup, f: r.none, act: <Btn small onClick={() => openEdit(r)}>Edit</Btn>}));
  return <AppShell title="AI Providers and Routing" subtitle="Which AI services the platform may use, and which one answers each task" active="WF-10" actions={<Ask id="CQ-10"><Btn variant="primary" icon="plus" onClick={openAdd}>Add provider</Btn></Ask>}>
    <Tabs tabs={[{id: 'providers', label: 'Providers', mark: <Mark n={1}/>}, {id: 'routing', label: 'Routing and fall-back', mark: <Mark n={3}/>}]} value={tab} onChange={setTab}/>
    {tab === 'providers' && <><Panel pad={false}><DataTable flash={hi} columns={[{key: 'n', label: 'Provider', sortable: true}, {key: 'k', label: 'Kind', hide: 'mobile', sortable: true}, {key: 's', label: 'Status'}, {key: 'c', label: 'Credential', mono: true, hide: 'tablet'}, {key: 'u', label: 'Used by', hide: 'tablet'}, {key: 'act', label: ''}]} rows={pRows} cardTitle="n" cardSub="k" empty="No provider is added yet."/></Panel>
      <Note>A tenant set to private models makes no outside call. Some features are less capable with a private model, and the platform says which. <Mark n={5}/></Note></>}
    {tab === 'routing' && <Panel pad={false} title="Routing" sub="A task is sent to its first choice; a backup answers when the first fails or is too slow"><DataTable flash={hi} columns={[{key: 't', label: 'Task'}, {key: 'p', label: 'First choice'}, {key: 'b', label: 'Backup'}, {key: 'f', label: <>No fall-back for <Mark n={4}/></>, hide: 'mobile'}, {key: 'act', label: ''}]} rows={rRows} cardTitle="t" cardSub="p"/></Panel>}
    <Drawer open={add} title="Add an AI provider" sub="The credential is stored securely" onClose={() => setAdd(false)} footer={<><Btn onClick={() => setAdd(false)}>Cancel</Btn><Btn variant="primary" onClick={saveAdd}>Add provider</Btn></>}>
      <Select label="Provider" value={f.name} options={CATALOGUE} onChange={v => { setF({...f, name: v, kind: v === 'Local model set' ? 'Self-hosted' : f.kind}); setErrs({}); }}/>
      {errs.name && <div style={{color: 'var(--wf-bad)', fontSize: 12.5}}>{errs.name}</div>}
      <div style={{height: 10}}/>
      <Select label={<>Where it runs <Mark n={2}/></>} value={f.kind} options={['Outside provider', 'Self-hosted']} onChange={v => setF({...f, kind: v})}/>
      <div style={{height: 10}}/>
      {f.kind === 'Outside provider' ? <Input label="Credential" value={f.cred} onChange={v => { setF({...f, cred: v}); setErrs({}); }} error={errs.cred} required hint="Stored securely and never shown in full." placeholder="sk-..."/> : <Note>A self-hosted set needs no key.</Note>}
    </Drawer>
    <Drawer open={!!edit} title={edit ? 'Routing: ' + edit.task : ''} sub="First choice, backup, and tenants that must never fall back" onClose={() => setEdit(null)} footer={<><Btn onClick={() => setEdit(null)}>Cancel</Btn><Btn variant="primary" onClick={saveEdit}>Save routing</Btn></>}>
      <Select label="First choice" value={ef.first} options={names.concat(names.includes(ef.first) ? [] : [ef.first])} onChange={v => { setEf({...ef, first: v}); setEerr(''); }}/>
      <div style={{height: 10}}/>
      <Select label="Backup" value={ef.backup} options={names.concat(names.includes(ef.backup) ? [] : [ef.backup])} onChange={v => { setEf({...ef, backup: v}); setEerr(''); }}/>
      {eerr && <div style={{color: 'var(--wf-bad)', fontSize: 12.5, marginTop: 4}}>{eerr}</div>}
      <div style={{height: 10}}/>
      <Select label="No fall-back for" value={ef.none} options={TENANT_OPTS} onChange={v => setEf({...ef, none: v})}/>
    </Drawer>
  </AppShell>;
}
WFScreen('WF-10', Screen);
})();
