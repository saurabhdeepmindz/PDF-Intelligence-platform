(function () {
const {AppShell, Btn, Panel, Note, Mark, Ask, Select, Input, Toggle, DataTable, Pill, useWF, useStore, WFGo, wfToast, wfConfirm} = window;
const {useState} = React;
const {TENANTS, Def} = window.WfShared;
const DEF = {file: '100 MB', pages: '1,000', batch: '200', mods: [true, true, true, false, false], pipe: 'Extract and AI structure', model: 'Platform default', ret: '7 years', product: 'Documents', logo: 'No logo', del: [true, true, false, false]};
const MODS = ['Ingestion and upload', 'Text recognition', 'AI structuring', 'Semantic search', 'Redaction and signing'];
const DELS = ['Limits within the plan', 'Branding', 'Enabled modules', 'Retention period'];
const LAB = {file: 'Largest file', pages: 'Most pages in one file', batch: 'Most files in one batch', pipe: 'Default pipeline', model: 'AI model set', ret: 'Retention period', product: 'Product name', logo: 'Logo'};
const SEED = {t1: {cfg: {...DEF, file: '150 MB', product: 'KCHSL Documents', logo: 'kchsl-logo.png'}, hist: [['Today 10:42', 'Imran (platform admin)', 'Largest file', '100 MB', '150 MB'], ['Yesterday', 'Imran (platform admin)', 'Retention period', 'Platform default', '7 years']]}};
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tenants] = useStore('tenants', TENANTS);
  const [curKey] = useStore('tenants_current', 't1');
  const [store, setStore] = useStore('tenantcfg', SEED);
  const t = tenants.find(x => x.key === curKey) || tenants[0];
  const saved = (store[t.key] || {cfg: {...DEF, product: t.name}, hist: []});
  const [c, setC] = useState(saved.cfg);
  const [view, setView] = useState(state === 'history' ? 'history' : 'form');
  const [errs, setErrs] = useState({});
  const set = (k, v) => setC({...c, [k]: v});
  const dirty = JSON.stringify(c) !== JSON.stringify(saved.cfg);
  const save = () => {
    const e = {};
    ['file', 'pages', 'batch'].forEach(k => { if (!String(c[k]).trim()) e[k] = 'Enter a value.'; else if (!/\d/.test(c[k])) e[k] = 'Enter a number.'; });
    if (!c.product.trim()) e.product = 'Enter a product name.';
    setErrs(e); if (Object.keys(e).length) return wfToast('warn', 'Check the highlighted settings.');
    if (!dirty) return wfToast('info', 'Nothing has changed.');
    const changes = [];
    Object.keys(LAB).forEach(k => { if (c[k] !== saved.cfg[k]) changes.push(['Now', 'You (platform admin)', LAB[k], saved.cfg[k], c[k]]); });
    c.mods.forEach((m, i) => { if (m !== saved.cfg.mods[i]) changes.push(['Now', 'You (platform admin)', 'Module: ' + MODS[i], saved.cfg.mods[i] ? 'On' : 'Off', m ? 'On' : 'Off']); });
    c.del.forEach((m, i) => { if (m !== saved.cfg.del[i]) changes.push(['Now', 'You (platform admin)', 'Tenant may change: ' + DELS[i], saved.cfg.del[i] ? 'Yes' : 'No', m ? 'Yes' : 'No']); });
    setStore({...store, [t.key]: {cfg: c, hist: changes.concat(saved.hist)}});
    wfToast('ok', 'Saved. It applies to new work from now on. ' + changes.length + ' change' + (changes.length === 1 ? '' : 's') + ' recorded in the change history.');
  };
  const reset = async () => { if (await wfConfirm({title: 'Discard your unsaved changes?', ok: 'Discard', danger: true})) { setC(saved.cfg); setErrs({}); } };
  const hist = saved.hist.map((r, i) => ({key: i, when: r[0], who: r[1], what: r[2], old: String(r[3]), now: String(r[4])}));
  const modTog = i => { if (i === 3 && !c.mods[3]) return wfToast('info', 'Semantic search is not on this plan. Change the plan in Plans and Quotas first.'); set('mods', c.mods.map((m, j) => j === i ? !m : m)); };
  const isDef = k => c[k] === DEF[k] ? <Def/> : null;
  return <AppShell title="Tenant Configuration" subtitle={'Limits, modules, pipelines, AI models, retention and branding of ' + t.name} active="WF-05" crumbs={<><a href="#" onClick={e => { e.preventDefault(); WFGo('WF-04'); }}>Tenants</a> / {t.name}</>}
    actions={<>{view === 'history' ? <Btn onClick={() => setView('form')}>Back to settings</Btn> : <Btn onClick={() => setView('history')}>Change history</Btn>}{view === 'form' && dirty && <Btn onClick={reset}>Discard changes</Btn>}{view === 'form' && <Btn variant="primary" icon="save" onClick={save}>Save changes</Btn>}</>}>
    {view === 'history' ? <Panel title={<>Change history <Mark n={5}/></>} sub="Who changed what, when, with the old and new value" pad={false}>
      <DataTable empty="No changes yet." pageSize={10} columns={[{key: 'when', label: 'When'}, {key: 'who', label: 'Changed by'}, {key: 'what', label: 'Setting'}, {key: 'old', label: 'Old value'}, {key: 'now', label: 'New value'}]} rows={hist} cardTitle="what" cardSub="when"/></Panel> : <>
    <Note>A change applies to new work from the moment it is saved. Work already finished is not changed. Settings the tenant has not chosen show the platform default. <Mark n={3}/> {t.status === 'suspended' && <b>This tenant is suspended.</b>}</Note>
    <div style={{display: 'grid', gridTemplateColumns: size === 'desktop' ? '1fr 1fr' : '1fr', gap: 16}}>
      <Panel title={<>Limits <Mark n={1}/></>} sub="Per tenant, within its plan"><div style={{display: 'grid', gap: 12}}>
        <Input label="Largest file" value={c.file} onChange={v => set('file', v)} error={errs.file} hint={isDef('file')}/><Input label="Most pages in one file" value={c.pages} onChange={v => set('pages', v)} error={errs.pages} hint={isDef('pages')}/><Input label="Most files in one batch" value={c.batch} onChange={v => set('batch', v)} error={errs.batch} hint={isDef('batch')}/>
        <div><Btn small onClick={() => WFGo('WF-15')}>See the plan and quotas</Btn></div></div></Panel>
      <Panel title={<>Enabled modules <Mark n={2}/></>}><div style={{display: 'grid', gap: 4}}>{MODS.map((m, i) => <Toggle key={i} on={c.mods[i]} label={m + (i === 3 ? ' (not on this plan)' : '')} onChange={() => modTog(i)}/>)}</div></Panel>
      <Panel title="Pipelines and AI models"><div style={{display: 'grid', gap: 12}}>
        <Select label="Default pipeline" value={c.pipe} options={['Extract and AI structure', 'Extract only', 'Extract, AI structure and index']} onChange={v => set('pipe', v)}/>
        <Select label="AI model set" value={c.model} options={['Platform default', 'Lower cost', 'Highest accuracy']} onChange={v => set('model', v)}/>
        <div style={{display: 'flex', gap: 8, flexWrap: 'wrap'}}><Btn small onClick={() => WFGo('WF-13')}>Open Pipelines and Profiles</Btn><Btn small onClick={() => WFGo('WF-10')}>Open AI Providers</Btn></div></div></Panel>
      <Panel title={<>Retention and branding <Mark n={4}/></>}><div style={{display: 'grid', gap: 12}}>
        <Select label="Retention period" value={c.ret} options={['3 years', '5 years', '7 years', '10 years']} onChange={v => set('ret', v)}/>
        <Input label="Product name shown to the tenant's users" value={c.product} onChange={v => set('product', v)} error={errs.product}/>
        <Input label="Logo" value={c.logo} onChange={v => set('logo', v)} hint="Type a file name. The real product uploads the image."/></div></Panel></div>
    <Panel title={<>Who may change what <Mark n={6} open/></>} sub="Choose which settings the tenant administrator may change themselves"><Ask id="CQ-04"><div style={{display: 'grid', gap: 4}}>{DELS.map((d, i) => <Toggle key={i} on={c.del[i]} label={d} onChange={() => set('del', c.del.map((m, j) => j === i ? !m : m))}/>)}</div></Ask></Panel></>}
  </AppShell>;
}
WFScreen('WF-05', Screen);
})();
