(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Select, Input, Drawer, RowMenu, useWF, useStore, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const TODAY = new Date(2026, 11, 10);
const fmt = d => d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'});
const addMonths = n => { const d = new Date(TODAY); d.setMonth(d.getMonth() + n); return fmt(d); };
const POLICY = ['3 months', '6 months', '12 months', '18 months', '24 months'];
const SEED_V = [{key: 'v1', v: 'v1', status: 'Current', ends: 'No end date', log: ['Added document search', 'Added the feedback calls', 'Paging made consistent']}, {key: 'v0', v: 'v0 (beta)', status: 'Deprecated', ends: '31 Mar 2027', log: ['First beta release', 'Upload and status calls']}];
const SEED_L = [{key: 'Trial', plan: 'Trial', min: '30', day: '2000'}, {key: 'Standard', plan: 'Standard', min: '120', day: '50000'}, {key: 'Enterprise', plan: 'Enterprise', min: 'Agreed', day: 'Agreed'}];
const num = v => /^\d+$/.test(String(v).trim()) && +v > 0;
const show = (v, u) => num(v) ? (+v).toLocaleString('en-IN') + ' / ' + u : v;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tab, setTab] = useState(state === 'limits' ? 'limits' : 'versions');
  const [vers, setVers] = useStore('apiVersions', SEED_V);
  const [lims, setLims] = useStore('apiLimits', SEED_L);
  const [policy, setPolicy] = useStore('apiPolicy', '12 months');
  const hi = React.useRef(takeFlash()).current;
  const [add, setAdd] = useState(false); const [nv, setNv] = useState(''); const [mk, setMk] = useState(true); const [err, setErr] = useState('');
  const [log, setLog] = useState(null);
  const [el, setEl] = useState(null); const [em, setEm] = useState(''); const [ed, setEd] = useState(''); const [eerr, setEerr] = useState({});
  const saveAdd = async () => {
    const name = nv.trim();
    if (!/^v\d+$/i.test(name)) return setErr('Use the form v2, v3 and so on.');
    if (vers.some(x => x.v.toLowerCase().startsWith(name.toLowerCase()))) return setErr('This version already exists.');
    const cur = vers.find(x => x.status === 'Current');
    if (mk && cur) {
      const ok = await wfConfirm({title: 'Make ' + name + ' the current version?', body: cur.v + ' becomes deprecated and stops working on ' + addMonths(parseInt(policy)) + ' (the minimum support period is ' + policy + ').', ok: 'Make current'});
      if (!ok) return;
    }
    const n = {key: name, v: name.toLowerCase(), status: mk ? 'Current' : 'Preview', ends: 'No end date', log: ['First release of ' + name]};
    setVers([n].concat(vers.map(x => mk && x.status === 'Current' ? {...x, status: 'Deprecated', ends: addMonths(parseInt(policy))} : x)));
    flash(name); setAdd(false); setNv(''); setErr(''); wfToast('ok', name.toLowerCase() + ' added' + (mk ? ' as the current version.' : ' as a preview.') + ' The change is recorded in the audit trail.');
  };
  const deprecate = async x => {
    const ok = await wfConfirm({title: 'Deprecate ' + x.v + '?', body: 'Callers are warned on every response and the version stops working on ' + addMonths(parseInt(policy)) + '.', ok: 'Deprecate', danger: true});
    if (!ok) return;
    setVers(vers.map(y => y.key === x.key ? {...y, status: 'Deprecated', ends: addMonths(parseInt(policy))} : y)); flash(x.key); wfToast('ok', x.v + ' is deprecated. It ends on ' + addMonths(parseInt(policy)) + '.');
  };
  const openEdit = l => { setEl(l); setEm(l.min); setEd(l.day); setEerr({}); };
  const saveEdit = () => {
    const e = {}; const ent = el.plan === 'Enterprise';
    if (!(num(em) || (ent && em.trim().toLowerCase() === 'agreed'))) e.min = ent ? 'Enter a whole number or "Agreed".' : 'Enter a whole number above zero.';
    if (!(num(ed) || (ent && ed.trim().toLowerCase() === 'agreed'))) e.day = ent ? 'Enter a whole number or "Agreed".' : 'Enter a whole number above zero.';
    if (!e.min && !e.day && num(em) && num(ed) && +ed < +em) e.day = 'The daily limit cannot be lower than the per-minute limit.';
    setEerr(e); if (Object.keys(e).length) return;
    setLims(lims.map(x => x.key === el.key ? {...x, min: em.trim(), day: ed.trim()} : x)); flash(el.key); setEl(null); wfToast('ok', el.plan + ' limits saved. They apply to new requests at once.');
  };
  const v = vers.map(x => ({key: x.key, v: <b>{x.v}</b>, s: <Pill tone={x.status === 'Current' ? 'ok' : x.status === 'Preview' ? 'info' : 'warn'}>{x.status}</Pill>, e: x.ends, sort: {v: x.v},
    act: <span style={{display: 'inline-flex', gap: 6}}><Btn small onClick={() => setLog(x)}>Change log</Btn>{x.status !== 'Deprecated' && <RowMenu items={[{label: 'Deprecate this version', icon: 'archive', danger: true, onClick: () => deprecate(x)}]}/>}</span>}));
  const l = lims.map(x => ({key: x.key, p: <b>{x.plan}</b>, m: show(x.min, 'min'), d: show(x.day, 'day'), act: <Btn small onClick={() => openEdit(x)}>Edit</Btn>}));
  return <AppShell title="API Versions and Limits" subtitle="Which versions of the interface are live, and the rate limits of each plan" active="WF-21" actions={<Btn variant="primary" icon="plus" onClick={() => { setTab('versions'); setAdd(true); }}>Add a version</Btn>}>
    <Tabs tabs={[{id: 'versions', label: 'Versions', mark: <Mark n={1}/>}, {id: 'limits', label: 'Rate limits', mark: <Mark n={3}/>}]} value={tab} onChange={setTab}/>
    {tab === 'versions' && <><Panel pad={false}><DataTable flash={hi} columns={[{key: 'v', label: 'Version', sortable: true}, {key: 's', label: 'Status'}, {key: 'e', label: <>Ends <Mark n={2}/></>}, {key: 'act', label: ''}]} rows={v} cardTitle="v"/></Panel>
      <Panel title={<>Deprecation policy <Mark n={4} open/></>} sub="How long an old version is kept after a new one is released"><Ask id="CQ-18"><Select label="Minimum support period" value={policy} options={POLICY} onChange={x => { setPolicy(x); wfToast('ok', 'Minimum support period is now ' + x + '. It applies to versions deprecated from now on.'); }}/></Ask></Panel></>}
    {tab === 'limits' && <><Panel pad={false}><DataTable flash={hi} columns={[{key: 'p', label: 'Plan'}, {key: 'm', label: 'Per minute', align: 'right'}, {key: 'd', label: 'Per day', align: 'right', hide: 'mobile'}, {key: 'act', label: ''}]} rows={l} cardTitle="p"/></Panel>
      <Note>Every response shows the limit and what is left. A refused request says when to try again. A repeated request carries a label and is carried out only once. <Mark n={5}/></Note></>}
    <Drawer open={add} title="Add a version" sub="A new version of the interface" onClose={() => setAdd(false)} footer={<><Btn onClick={() => setAdd(false)}>Cancel</Btn><Btn variant="primary" onClick={saveAdd}>Add version</Btn></>}>
      <Input label="Version" value={nv} onChange={x => { setNv(x); setErr(''); }} error={err} required placeholder="v2"/>
      <div style={{display: 'flex', gap: 10, alignItems: 'center', padding: '12px 0', fontSize: 14, cursor: 'pointer'}} onClick={() => setMk(!mk)}><window.Check on={mk} onClick={() => setMk(!mk)}/>Make it the current version (the present one is deprecated)</div></Drawer>
    <Drawer open={!!log} title={log ? 'Change log of ' + log.v : ''} sub="Sample entries" onClose={() => setLog(null)} footer={<Btn onClick={() => setLog(null)}>Close</Btn>}>
      {log && <ul style={{margin: 0, paddingLeft: 18, lineHeight: 1.8, fontSize: 14}}>{log.log.map((x, i) => <li key={i}>{x}</li>)}</ul>}</Drawer>
    <Drawer open={!!el} title={el ? 'Rate limits of ' + el.plan : ''} sub="Applies to every tenant on this plan" onClose={() => setEl(null)} footer={<><Btn onClick={() => setEl(null)}>Cancel</Btn><Btn variant="primary" onClick={saveEdit}>Save limits</Btn></>}>
      <Input label="Requests per minute" value={em} onChange={setEm} error={eerr.min} required style={{marginBottom: 12}}/>
      <Input label="Requests per day" value={ed} onChange={setEd} error={eerr.day} required/></Drawer>
  </AppShell>;
}
WFScreen('WF-21', Screen);
})();
