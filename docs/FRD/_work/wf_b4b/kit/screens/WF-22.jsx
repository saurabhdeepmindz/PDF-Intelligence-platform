(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Select, Input, Drawer, Check, RowMenu, useWF, useStore, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const {TENANTS} = window.WfShared;
const ALLOW = ['Allowed for all', 'Only tenants that allow it', 'Not enabled'];
const SEED_E = [{key: 'e1', name: 'Offline text recognition', kind: 'Offline', allow: 'Allowed for all', def: true, tenants: []}, {key: 'e2', name: 'Cloud engine A', kind: 'Cloud', allow: 'Only tenants that allow it', def: false, tenants: ['t1']}, {key: 'e3', name: 'Cloud engine B', kind: 'Cloud', allow: 'Not enabled', def: false, tenants: []}];
const SEED_S = [{key: 's1', name: 'Local disk', kind: 'Local disk', ok: true, st: 'Connected', used: 'Demo environment'}, {key: 's2', name: 'S3-compatible storage', kind: 'S3-compatible', ok: true, st: 'Connected', used: 'Hosted platform'}, {key: 's3', name: 'Network folder', kind: 'Network folder', ok: false, st: 'Not set up', used: '-'}];
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tab, setTab] = useState(state === 'storage' ? 'storage' : 'engines');
  const [eng, setEng] = useStore('engines', SEED_E);
  const [sto, setSto] = useStore('storageBackends', SEED_S);
  const hi = React.useRef(takeFlash()).current;
  const [ed, setEd] = useState(null); const [f, setF] = useState({}); const [ferr, setFerr] = useState('');
  const [ad, setAd] = useState(null); const [a, setA] = useState({name: '', kind: 'Offline', used: ''}); const [aerr, setAerr] = useState({});
  const [busy, setBusy] = useState(null);
  const openEdit = e => { setEd(e); setF({allow: e.allow, def: e.def, tenants: e.tenants}); setFerr(''); };
  const saveEdit = () => {
    if (f.def && f.allow === 'Not enabled') return setFerr('The default engine must be allowed. Choose another allowance or do not make it the default.');
    if (f.def && f.allow !== 'Allowed for all' && ed.kind === 'Cloud') return setFerr('A cloud engine cannot be the default: the default must work for every tenant.');
    if (!f.def && ed.def) return setFerr('Choose another engine as the default instead; there must always be one.');
    setEng(eng.map(x => x.key === ed.key ? {...x, allow: f.allow, tenants: f.allow === 'Only tenants that allow it' ? f.tenants : [], def: f.def} : (f.def ? {...x, def: false} : x)));
    flash(ed.key); setEd(null); wfToast('ok', ed.name + ' saved. The change is recorded in the audit trail.');
  };
  const addItem = () => {
    const e = {}; const list = ad === 'engine' ? eng : sto;
    if (!a.name.trim()) e.name = 'Enter a name.'; else if (list.some(x => x.name.toLowerCase() === a.name.trim().toLowerCase())) e.name = 'A ' + (ad === 'engine' ? 'engine' : 'back end') + ' with this name exists.';
    setAerr(e); if (Object.keys(e).length) return;
    if (ad === 'engine') { const key = 'e' + (eng.length + 1); setEng(eng.concat([{key, name: a.name.trim(), kind: a.kind, allow: 'Not enabled', def: false, tenants: []}])); flash(key); wfToast('ok', a.name.trim() + ' added. It is not enabled until you allow it.'); }
    else { const key = 's' + (sto.length + 1); setSto(sto.concat([{key, name: a.name.trim(), kind: a.kind, ok: true, st: 'Not tested', used: a.used.trim() || '-'}])); flash(key); wfToast('ok', a.name.trim() + ' added. Test the connection before using it.'); }
    setAd(null); setA({name: '', kind: 'Offline', used: ''});
  };
  const test = s => {
    setBusy(s.key); wfToast('info', 'Testing ' + s.name + ' ...');
    setTimeout(() => {
      setBusy(null);
      if (s.ok) { setSto(sto.map(x => x.key === s.key ? {...x, st: 'Connected'} : x)); wfToast('ok', s.name + ': connection works. A test file was written and read back.'); }
      else { setSto(sto.map(x => x.key === s.key ? {...x, st: 'Not reachable'} : x)); wfToast('bad', s.name + ': could not connect. Check the address and the access details, then test again.'); }
    }, 700);
  };
  const e = eng.map(x => ({key: x.key, n: <b>{x.name}</b>, k: <Pill tone={x.kind === 'Offline' ? 'ok' : 'info'} dot={false}>{x.kind}</Pill>, a: x.allow + (x.allow === 'Only tenants that allow it' ? ' (' + x.tenants.length + ')' : ''), d: x.def ? <Pill tone="ok" dot={false}>Default</Pill> : '', sort: {n: x.name},
    act: <span style={{display: 'inline-flex', gap: 6}}><Btn small onClick={() => openEdit(x)}>Edit</Btn>{!x.def && <RowMenu items={[{label: 'Make the default', icon: 'star', onClick: () => { if (x.allow === 'Not enabled' || x.kind === 'Cloud') return wfToast('warn', x.name + ' cannot be the default: the default must be allowed for every tenant.'); setEng(eng.map(y => ({...y, def: y.key === x.key}))); flash(x.key); wfToast('ok', x.name + ' is now the default engine.'); }}]}/>}</span>}));
  const s = sto.map(x => ({key: x.key, n: <b>{x.name}</b>, s: <Pill tone={x.st === 'Connected' ? 'ok' : x.st === 'Not reachable' ? 'bad' : x.st === 'Not tested' ? 'info' : 'neutral'}>{x.st}</Pill>, u: x.used, act: <Btn small disabled={busy === x.key} onClick={() => test(x)}>{busy === x.key ? 'Testing...' : 'Test connection'}</Btn>}));
  return <AppShell title="Engines and Storage" subtitle="Which text-recognition engines and storage back ends the platform may use" active="WF-22" actions={<Btn variant="primary" icon="plus" onClick={() => { setAd(tab === 'engines' ? 'engine' : 'storage'); setA({name: '', kind: tab === 'engines' ? 'Offline' : 'Local disk', used: ''}); setAerr({}); }}>{tab === 'engines' ? 'Add an engine' : 'Add a back end'}</Btn>}>
    <Tabs tabs={[{id: 'engines', label: 'Text-recognition engines', mark: <Mark n={1}/>}, {id: 'storage', label: 'Storage back ends', mark: <Mark n={3}/>}]} value={tab} onChange={setTab}/>
    {tab === 'engines' && <><Panel pad={false}><DataTable flash={hi} columns={[{key: 'n', label: 'Engine', sortable: true}, {key: 'k', label: 'Kind'}, {key: 'a', label: <>Allowed <Mark n={2}/></>, hide: 'mobile'}, {key: 'd', label: 'Default', hide: 'tablet'}, {key: 'act', label: ''}]} rows={e} cardTitle="n" cardSub="a"/></Panel><Note>A cloud engine is used only when the tenant has allowed it, and an offline engine always stays available. The engine that read each page is recorded.</Note></>}
    {tab === 'storage' && <><Panel pad={false}><DataTable flash={hi} columns={[{key: 'n', label: 'Back end'}, {key: 's', label: <>Status <Mark n={4}/></>}, {key: 'u', label: 'Used by', hide: 'mobile'}, {key: 'act', label: ''}]} rows={s} cardTitle="n"/></Panel>
      <Ask id="CQ-19"><Note>Which clouds and storage the customer will run on is still to be agreed. <Mark n={5} open/></Note></Ask></>}
    <Drawer open={!!ed} title={ed ? ed.name : ''} sub="Who may use this engine" onClose={() => setEd(null)} footer={<><Btn onClick={() => setEd(null)}>Cancel</Btn><Btn variant="primary" onClick={saveEdit}>Save</Btn></>}>
      <Select label="Allowed" value={f.allow} options={ALLOW} onChange={v => { setF({...f, allow: v}); setFerr(''); }}/>
      {f.allow === 'Only tenants that allow it' && <div style={{marginTop: 12}}><div style={{fontSize: 13, color: 'var(--wf-muted)', marginBottom: 6}}>Tenants that allow this engine</div>
        {TENANTS.map(t => <div key={t.key} style={{display: 'flex', gap: 10, alignItems: 'center', padding: '6px 0', fontSize: 14, cursor: 'pointer'}} onClick={() => setF({...f, tenants: f.tenants.includes(t.key) ? f.tenants.filter(k => k !== t.key) : f.tenants.concat([t.key])})}><Check on={f.tenants && f.tenants.includes(t.key)} onClick={() => setF({...f, tenants: f.tenants.includes(t.key) ? f.tenants.filter(k => k !== t.key) : f.tenants.concat([t.key])})}/>{t.name}</div>)}</div>}
      <div style={{display: 'flex', gap: 10, alignItems: 'center', padding: '14px 0 4px', fontSize: 14, cursor: 'pointer'}} onClick={() => setF({...f, def: !f.def})}><Check on={f.def} onClick={() => setF({...f, def: !f.def})}/>Make this the default engine</div>
      {ferr && <div style={{color: 'var(--wf-bad)', fontSize: 13, marginTop: 8}}>{ferr}</div>}</Drawer>
    <Drawer open={!!ad} title={ad === 'engine' ? 'Add an engine' : 'Add a storage back end'} onClose={() => setAd(null)} footer={<><Btn onClick={() => setAd(null)}>Cancel</Btn><Btn variant="primary" onClick={addItem}>Add</Btn></>}>
      <Input label="Name" value={a.name} onChange={v => setA({...a, name: v})} error={aerr.name} required style={{marginBottom: 12}}/>
      <Select label="Kind" value={a.kind} options={ad === 'engine' ? ['Offline', 'Cloud'] : ['Local disk', 'S3-compatible', 'Network folder']} onChange={v => setA({...a, kind: v})}/>
      {ad !== 'engine' && <Input label="Used by" value={a.used} onChange={v => setA({...a, used: v})} hint="For example: Hosted platform" style={{marginTop: 12}}/>}
      <Note>Access details are entered in the real console and kept secret; they are not shown here.</Note></Drawer>
  </AppShell>;
}
WFScreen('WF-22', Screen);
})();
