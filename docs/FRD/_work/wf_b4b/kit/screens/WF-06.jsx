(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, DataTable, Input, Select, Drawer, useWF, useStore, WFGo, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const {TENANTS, Radio} = window.WfShared;
const TIERS = [['Shared', 'Own records inside shared stores; the lowest cost.'], ['Dedicated database', 'Own database; shared processing.'], ['Fully dedicated', 'Own deployment of the whole platform.']];
const tierOf = t => t === 'Dedicated' ? 'Dedicated database' : t;
const KEYSEED = {t1: [{key: 'k1', what: 'Encryption key', ref: 'kms-key-kchsl-01', st: 'Valid', rot: '12 Nov 2026'}, {key: 'k2', what: 'AI provider key', ref: 'sk-••••••••3f9a', st: 'Valid', rot: '02 Oct 2026'}]};
const REGIONS = ['India (Mumbai)', 'India (Hyderabad)', 'European Union (Frankfurt)'];
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tenants, setTenants] = useStore('tenants', TENANTS);
  const [curKey] = useStore('tenants_current', 't1');
  const t = tenants.find(x => x.key === curKey) || tenants[0];
  const [allKeys, setAllKeys] = useStore('tenantkeys', KEYSEED);
  const keys = allKeys[t.key] || [];
  const setKeys = v => setAllKeys({...allKeys, [t.key]: v});
  const [regs, setRegs] = useStore('tenantregion', {});
  const region = regs[t.key] || 'India (Mumbai)';
  const [scope, setScope] = useState('Data, processing and AI services');
  const [moves, setMoves] = useStore('tenantmoves', {});
  const [drawer, setDrawer] = useState(null);
  const [kf, setKf] = useState({what: 'Encryption key', ref: '', secret: ''}); const [errs, setErrs] = useState({});
  const [target, setTarget] = useState('Dedicated database');
  const hi = React.useRef(takeFlash()).current;
  const tier = tierOf(t.tier);
  React.useEffect(() => { if (state === 'withdraw') withdraw(keys[0]); }, []);
  const addKey = () => {
    const e = {}; if (!kf.ref.trim()) e.ref = 'Enter a reference for the key.'; else if (keys.some(k => k.ref === kf.ref.trim())) e.ref = 'A key with this reference exists.'; if (!kf.secret.trim()) e.secret = 'Paste the key value.';
    setErrs(e); if (Object.keys(e).length) return;
    const key = 'k' + Date.now(); setKeys(keys.concat([{key, what: kf.what, ref: kf.ref.trim(), st: 'Valid', rot: 'Today'}]));
    flash(key); setDrawer(null); setKf({what: 'Encryption key', ref: '', secret: ''}); wfToast('ok', 'Key added. It is shown only in masked form and is never written to logs.');
  };
  const test = k => wfToast(k.st === 'Withdrawn' ? 'warn' : 'ok', k.st === 'Withdrawn' ? k.ref + ' is withdrawn, so it cannot be tested.' : k.ref + ' was tested and works.');
  const withdraw = async k => {
    if (!k) return;
    if (!await wfConfirm({title: 'Withdraw the ' + k.what.toLowerCase() + '?', body: 'Stored documents, results and search data protected by this key cannot be read until a key is supplied again. New uploads will be refused.', ok: 'Withdraw key', danger: true})) return;
    setKeys(keys.map(x => x.key === k.key ? {...x, st: 'Withdrawn'} : x)); flash(k.key); wfToast('ok', 'Key withdrawn. The change is recorded in the audit trail.');
  };
  const supply = k => { setKeys(keys.map(x => x.key === k.key ? {...x, st: 'Valid', rot: 'Today'} : x)); flash(k.key); wfToast('ok', 'Key supplied again and tested.'); };
  const rows = keys.map(k => ({key: k.key, what: k.what, ref: k.ref, st: <Pill tone={k.st === 'Valid' ? 'ok' : 'bad'}>{k.st}</Pill>, rot: k.rot,
    act: <span style={{display: 'inline-flex', gap: 6}}><Btn small onClick={() => test(k)}>Test</Btn>{k.st === 'Withdrawn' ? <Btn small onClick={() => supply(k)}>Supply again</Btn> : <Btn small onClick={() => withdraw(k)}>Withdraw</Btn>}</span>}));
  const pickTier = n => { if (n !== tier) wfToast('info', 'The tier is chosen when the tenant is created. Use "Plan a move to another tier" to change it.'); };
  const planMove = () => {
    if (target === tier) return wfToast('warn', 'Choose a different tier from the current one.');
    setMoves({...moves, [t.key]: target}); setDrawer(null); wfToast('ok', 'A move to "' + target + '" is planned. The platform team is told and it is recorded in the audit trail.');
  };
  const changeRegion = async v => {
    if (v === region) return;
    if (await wfConfirm({title: 'Change the data region to ' + v + '?', body: 'Changing the region is a controlled operation: the data is moved in the background and the change is recorded in the audit trail.', ok: 'Change region'})) { setRegs({...regs, [t.key]: v}); wfToast('ok', 'Region change to ' + v + ' started.'); }
  };
  return <AppShell title="Isolation, Keys and Region" subtitle={'How ' + t.name + ' is kept apart, which keys protect it and where its data stays'} active="WF-06" crumbs={<><a href="#" onClick={e => { e.preventDefault(); WFGo('WF-04'); }}>Tenants</a> / <a href="#" onClick={e => { e.preventDefault(); WFGo('WF-05'); }}>{t.name}</a></>}>
    <Panel title={<>Isolation tier <Mark n={1}/></>} sub="Chosen when the tenant is created; every feature behaves the same in every tier" right={<Btn small onClick={() => { setTarget(TIERS.map(x => x[0]).find(x => x !== tier)); setDrawer('move'); }}>Plan a move to another tier</Btn>}>
      <div style={{display: 'flex', gap: 12, flexWrap: 'wrap'}}>{TIERS.map(([n, d]) => <div key={n} onClick={() => pickTier(n)} style={{cursor: 'pointer', flex: 1, display: 'flex'}}><Radio on={n === tier} title={n} text={d}/></div>)}</div>
      {moves[t.key] && <div style={{marginTop: 10}}><Note>A move to "{moves[t.key]}" is planned. <Btn small onClick={async () => { if (await wfConfirm({title: 'Cancel the planned move?', ok: 'Cancel the move'})) { const m = {...moves}; delete m[t.key]; setMoves(m); wfToast('ok', 'The planned move is cancelled.'); } }}>Cancel the move</Btn></Note></div>}</Panel>
    <Panel title={<>Keys <Mark n={2}/></>} sub="Supplied by the tenant; shown only in masked form and never written to logs" pad={false} right={<Btn small icon="plus" onClick={() => setDrawer('key')}>Add key</Btn>}>
      <DataTable flash={hi} empty="No keys have been added." columns={[{key: 'what', label: 'Key'}, {key: 'ref', label: 'Reference', mono: true, hide: 'mobile'}, {key: 'st', label: 'Status'}, {key: 'rot', label: 'Last rotated', hide: 'tablet'}, {key: 'act', label: <Mark n={3}/>}]} rows={rows} cardTitle="what" cardSub="ref"/></Panel>
    <Panel title={<>Data region <Mark n={4} open/></>} sub="Storage, processing and AI services outside this location are refused">
      <div style={{display: 'grid', gridTemplateColumns: size === 'mobile' ? '1fr' : '1fr 1fr 1fr', gap: 14}}>
        <Ask id="CQ-05"><Select label="Region" value={region} options={REGIONS} onChange={changeRegion}/></Ask>
        <Select label="Applies to" value={scope} options={['Data, processing and AI services', 'Data only']} onChange={v => { setScope(v); wfToast('ok', 'Applies to: ' + v + '.'); }}/>
        <Input label="Where the data sits now" value={region.split(' (')[1].replace(')', '') + ', 3 stores'} readOnly/></div>
      <Note>Changing the region is a controlled operation and is recorded in the audit trail.</Note></Panel>
    <Drawer open={drawer === 'key'} title="Add key" sub="The value is shown only once, then masked" onClose={() => { setDrawer(null); setErrs({}); }} footer={<><Btn onClick={() => { setDrawer(null); setErrs({}); }}>Cancel</Btn><Btn variant="primary" onClick={addKey}>Add key</Btn></>}>
      <Select label="Key type" value={kf.what} options={['Encryption key', 'AI provider key']} onChange={v => setKf({...kf, what: v})}/>
      <Input label="Reference" value={kf.ref} onChange={v => setKf({...kf, ref: v})} error={errs.ref} required mono/>
      <Input label="Key value" type="password" value={kf.secret} onChange={v => setKf({...kf, secret: v})} error={errs.secret} required/></Drawer>
    <Drawer open={drawer === 'move'} title="Plan a move to another tier" sub="Features behave the same in every tier" onClose={() => setDrawer(null)} footer={<><Btn onClick={() => setDrawer(null)}>Cancel</Btn><Btn variant="primary" onClick={planMove}>Plan the move</Btn></>}>
      <Input label="Current tier" value={tier} readOnly/><div style={{height: 10}}/><Select label="Move to" value={target} options={TIERS.map(x => x[0])} onChange={setTarget}/></Drawer>
  </AppShell>;
}
WFScreen('WF-06', Screen);
})();
