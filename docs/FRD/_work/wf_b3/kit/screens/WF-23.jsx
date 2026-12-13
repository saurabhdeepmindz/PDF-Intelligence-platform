(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Select, Input, Drawer, RowMenu, useWF, useStore, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const SEED = {
  brand: {name: 'KCHSL Document Portal', logo: 'kchsl-logo.png', color: '#00646B'},
  limits: {file: '100', pages: '500', batch: '50'},
  types: [{key: 'ty1', name: 'Suggestion', on: true}, {key: 'ty2', name: 'Question', on: true}, {key: 'ty3', name: 'Concern', on: true}, {key: 'ty4', name: 'General Comment', on: true}, {key: 'ty5', name: 'Query', on: false}],
  statuses: [{key: 'st1', name: 'Pending', note: 'First status'}, {key: 'st2', name: 'Reviewed', note: ''}, {key: 'st3', name: 'Resolved', note: 'Closes the item'}]};
const LIM = [['file', 'Largest file', 'MB', 150], ['pages', 'Most pages in a file', 'pages', 800], ['batch', 'Files in one batch', 'files', 100]];
const HEX = /^#[0-9a-fA-F]{6}$/;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tab, setTab] = useState(state || 'branding');
  const [saved, setSaved] = useStore('tenantSettings', SEED);
  const [d, setD] = useState(saved);                 // the draft, kept until Save changes
  const [errs, setErrs] = useState({});
  const hi = React.useRef(takeFlash()).current;
  const [dr, setDr] = useState(null); const [nm, setNm] = useState(''); const [nt, setNt] = useState(''); const [nerr, setNerr] = useState('');
  const dirty = JSON.stringify(d) !== JSON.stringify(saved);
  const setBrand = (k, v) => setD({...d, brand: {...d.brand, [k]: v}});
  const validate = () => {
    const e = {};
    if (!d.brand.name.trim()) e.name = 'Enter the product name.';
    if (!HEX.test(d.brand.color)) e.color = 'Use a colour like #00646B (a # and six letters or digits).';
    if (d.brand.logo && !/\.(png|svg)$/i.test(d.brand.logo)) e.logo = 'The logo must be a PNG or SVG file.';
    LIM.forEach(([k, n, u, max]) => { const v = d.limits[k]; if (!/^\d+$/.test(v) || +v < 1) e[k] = 'Enter a whole number above zero.'; else if (+v > max) e[k] = 'The plan allows at most ' + max + ' ' + u + '.'; });
    return e;
  };
  const save = () => {
    const e = validate(); setErrs(e);
    if (Object.keys(e).length) { if (e.name || e.color || e.logo) setTab('branding'); else setTab('limits'); return wfToast('warn', 'Some values need attention. Nothing was saved.'); }
    setSaved(d); wfToast('ok', 'Changes saved. They are recorded in the audit trail with your name.');
  };
  const openDr = (kind, item) => { setDr({kind, item}); setNm(item ? item.name : ''); setNt(item ? item.note || '' : ''); setNerr(''); };
  const saveDr = () => {
    const list = dr.kind === 'type' ? d.types : d.statuses; const name = nm.trim();
    if (!name) return setNerr('Enter a name.');
    if (list.some(x => x.name.toLowerCase() === name.toLowerCase() && (!dr.item || x.key !== dr.item.key))) return setNerr('This name is already used.');
    const k = dr.item ? dr.item.key : (dr.kind === 'type' ? 'ty' : 'st') + (list.length + 1 + Math.floor(Math.random() * 1000));
    if (dr.kind === 'type') setD({...d, types: dr.item ? d.types.map(x => x.key === k ? {...x, name} : x) : d.types.concat([{key: k, name, on: true}])});
    else setD({...d, statuses: dr.item ? d.statuses.map(x => x.key === k ? {...x, name, note: nt} : x) : d.statuses.concat([{key: k, name, note: nt}])});
    flash(k); setDr(null); wfToast('ok', (dr.kind === 'type' ? 'Type' : 'Status') + ' "' + name + '" ' + (dr.item ? 'updated' : 'added') + '. Choose Save changes to keep it.');
  };
  const toggleType = async t => {
    if (t.on) { const ok = await wfConfirm({title: 'Retire "' + t.name + '"?', body: 'It can no longer be chosen for new feedback. Older feedback keeps its type, and you can bring it back later.', ok: 'Retire', danger: true}); if (!ok) return; }
    setD({...d, types: d.types.map(x => x.key === t.key ? {...x, on: !x.on} : x)}); flash(t.key); wfToast('ok', '"' + t.name + '" ' + (t.on ? 'retired.' : 'is back in use.') + ' Choose Save changes to keep it.');
  };
  const ft = d.types.map(t => ({key: t.key, n: <b>{t.name}</b>, s: <Pill tone={t.on ? 'ok' : 'neutral'}>{t.on ? 'In use' : 'Retired'}</Pill>, act: <span style={{display: 'inline-flex', gap: 6}}><Btn small onClick={() => openDr('type', t)}>Rename</Btn><Btn small onClick={() => toggleType(t)}>{t.on ? 'Retire' : 'Bring back'}</Btn></span>}));
  const fs = d.statuses.map(s => ({key: s.key, n: <b>{s.name}</b>, d: s.note, act: <Btn small onClick={() => openDr('status', s)}>Edit</Btn>}));
  const lim = LIM.map(([k, n, u, max]) => ({key: k, n, v: <span style={{display: 'inline-block', width: 130}}><Input value={d.limits[k]} error={errs[k] ? ' ' : ''} onChange={v => { setD({...d, limits: {...d.limits, [k]: v}}); setErrs({...errs, [k]: ''}); }} style={{minWidth: 0}}/></span>, m: max + ' ' + u, sort: {}, err: errs[k]}));
  const br = d.brand; const ok = HEX.test(br.color);
  return <AppShell title="Tenant Settings and Branding" subtitle="How the console and the screens of your organisation look and which choices are yours" active="WF-23" actions={<><Btn variant="primary" onClick={save}>Save changes{dirty ? ' *' : ''}</Btn></>}>
    <Tabs tabs={[{id: 'branding', label: 'Branding', mark: <Mark n={1}/>}, {id: 'limits', label: 'Limits', mark: <Mark n={2}/>}, {id: 'types', label: 'Feedback types', mark: <Mark n={3}/>}, {id: 'statuses', label: 'Feedback statuses', mark: <Mark n={4}/>}]} value={tab} onChange={setTab}/>
    {tab === 'branding' && <Panel title="Your organisation's look" sub="Shown to your users in the console and in the viewer">
      <div style={{display: 'grid', gridTemplateColumns: size === 'mobile' ? '1fr' : '1fr 1fr', gap: 20}}>
        <Ask id="CQ-20"><div style={{display: 'grid', gap: 12}}>
          <Input label="Product name" value={br.name} onChange={v => { setBrand('name', v); setErrs({...errs, name: ''}); }} error={errs.name} required/>
          <Input label="Logo" value={br.logo} onChange={v => setBrand('logo', v)} error={errs.logo} hint="PNG or SVG, up to 1 MB. In the real console a file is chosen from the computer."/>
          <div><Input label="Main colour" value={br.color} onChange={v => setBrand('color', v)} error={errs.color} mono/>
            <input type="color" aria-label="Pick a colour" value={ok ? br.color : '#00646B'} onChange={e => setBrand('color', e.target.value.toUpperCase())} style={{marginTop: 6, width: 48, height: 32, border: '1px solid var(--wf-border-strong)', background: 'none', padding: 0}}/></div></div></Ask>
        <div><div style={{fontSize: 12.5, color: 'var(--wf-muted)', marginBottom: 4}}>Preview (not saved yet)</div>
          <div data-preview style={{border: '1px solid var(--wf-border)', background: 'var(--wf-surface)'}}>
            <div style={{background: ok ? br.color : '#999', color: '#fff', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10, font: '700 16px var(--wf-font-display)'}}><span style={{width: 26, height: 26, background: 'rgba(255,255,255,.85)', color: ok ? br.color : '#999', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11}}>logo</span>{br.name || 'Product name'}</div>
            <div style={{padding: 14, fontSize: 13.5}}>A sample screen of your organisation.<div style={{marginTop: 10}}><span style={{display: 'inline-block', background: ok ? br.color : '#999', color: '#fff', padding: '7px 14px', fontSize: 13.5}}>Primary button</span></div></div></div></div></div>
      <Note>A preview shows the change before it is saved. <Mark n={5} open/></Note></Panel>}
    {tab === 'limits' && <><Panel pad={false} title="Limits of your plan" sub="You can see them; you can change them only up to what the plan allows"><DataTable columns={[{key: 'n', label: 'Limit'}, {key: 'v', label: 'Now', align: 'right'}, {key: 'm', label: 'Most the plan allows', align: 'right'}]} rows={lim} cardTitle="n"/>
        {LIM.filter(l => errs[l[0]]).map(l => <div key={l[0]} style={{padding: '6px 16px', color: 'var(--wf-bad)', fontSize: 13}}>{l[1]}: {errs[l[0]]}</div>)}</Panel><Note>Every change is recorded in the audit trail with your name.</Note></>}
    {tab === 'types' && <Panel pad={false} title="Feedback types" sub="A type that is no longer wanted is retired, so older feedback keeps its type" right={<Btn small icon="plus" onClick={() => openDr('type')}>Add a type</Btn>}><DataTable flash={hi} columns={[{key: 'n', label: 'Type'}, {key: 's', label: 'Status'}, {key: 'act', label: ''}]} rows={ft} cardTitle="n"/></Panel>}
    {tab === 'statuses' && <Panel pad={false} title="Feedback statuses" sub="Every status change keeps who, when and an optional note" right={<Btn small icon="plus" onClick={() => openDr('status')}>Add a status</Btn>}><DataTable flash={hi} columns={[{key: 'n', label: 'Status'}, {key: 'd', label: 'Note'}, {key: 'act', label: ''}]} rows={fs} cardTitle="n"/></Panel>}
    {dirty && <Note>You have changes that are not saved yet. Choose Save changes to keep them.</Note>}
    <Drawer open={!!dr} title={dr ? (dr.item ? 'Edit ' : 'Add ') + (dr.kind === 'type' ? 'a feedback type' : 'a feedback status') : ''} onClose={() => setDr(null)} footer={<><Btn onClick={() => setDr(null)}>Cancel</Btn><Btn variant="primary" onClick={saveDr}>{dr && dr.item ? 'Save' : 'Add'}</Btn></>}>
      <Input label="Name" value={nm} onChange={v => { setNm(v); setNerr(''); }} error={nerr} required/>
      {dr && dr.kind === 'status' && <Input label="Note" value={nt} onChange={setNt} hint="For example: Closes the item" style={{marginTop: 12}}/>}</Drawer>
  </AppShell>;
}
WFScreen('WF-23', Screen);
})();
