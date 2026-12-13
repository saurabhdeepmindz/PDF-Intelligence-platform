(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Input, Select, TextArea, Toggle, Drawer, RowMenu, useWF, useStore, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const G0 = [['Getting started', 'Version 1.0', 'Published'], ['Send a document and follow its status', 'Version 1.0', 'Published'], ['Webhooks and events', 'Version 1.0', 'Draft']].map((r, i) => ({key: 'g' + i, title: r[0], ver: r[1], status: r[2], text: ''}));
const S0 = [['sandbox-01', 'Reset every night', 12], ['sandbox-02', 'Reset every night', 3]].map((r, i) => ({key: 's' + i, name: r[0], reset: r[1], dev: r[2], last: 'Last night 02:00'}));
const nowT = () => { const d = new Date(); return 'Today ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tab, setTab] = useState(state === 'sandbox' ? 'sandbox' : 'guides');
  const [gs, setGs] = useStore('devGuides', G0);
  const [sb, setSb] = useStore('devSandbox', S0);
  const [pub, setPub] = useStore('devPortalPublic', false);
  const [aud, setAud] = useStore('auditNew', []);
  const [dr, setDr] = useState(null); const [err, setErr] = useState({});
  const hi = React.useRef(takeFlash()).current;
  const log = (a, i) => setAud([{w: nowT(), who: 'Platform administrator', a, i, r: 'Done', t: 'Platform'}].concat(aud));
  const setF = (k, v) => { setDr({...dr, [k]: v}); setErr({...err, [k]: ''}); };
  const open = g => { setErr({}); setDr(g ? {...g} : {key: null, title: '', ver: 'Version 1.0', status: 'Draft', text: ''}); };
  const save = () => {
    const e = {};
    if (!dr.title.trim()) e.title = 'Enter the guide title.'; else if (gs.some(g => g.key !== dr.key && g.title.toLowerCase() === dr.title.trim().toLowerCase())) e.title = 'A guide with this title exists.';
    if (dr.status === 'Published' && !dr.text.trim() && !dr.key) e.text = 'A guide needs some text before it can be published.';
    setErr(e); if (Object.keys(e).length) return;
    const key = dr.key || 'g' + (gs.length + 1); const row = {...dr, key, title: dr.title.trim()};
    setGs(dr.key ? gs.map(g => g.key === key ? row : g) : gs.concat([row]));
    log(dr.key ? 'Changed a guide' : 'Created a guide', row.title + ' (' + row.status + ')'); flash(key); setDr(null); wfToast('ok', 'The guide "' + row.title + '" is saved as ' + row.status.toLowerCase() + '.');
  };
  const toggle = g => { const to = g.status === 'Published' ? 'Draft' : 'Published'; setGs(gs.map(x => x.key === g.key ? {...x, status: to} : x)); log(to === 'Published' ? 'Published a guide' : 'Unpublished a guide', g.title); flash(g.key); wfToast('ok', '"' + g.title + '" is now ' + (to === 'Published' ? 'published and visible in the portal.' : 'a draft and hidden from the portal.')); };
  const del = async g => { const ok = await wfConfirm({title: 'Delete this guide?', body: g.title + ' is removed from the portal and cannot be restored.', ok: 'Delete guide', danger: true}); if (!ok) return; setGs(gs.filter(x => x.key !== g.key)); log('Deleted a guide', g.title); wfToast('ok', 'Guide deleted.'); };
  const reset = async s => {
    const ok = await wfConfirm({title: 'Reset ' + s.name + ' now?', body: 'All practice data in this tenant is erased and the sample data is loaded again. ' + s.dev + ' developer(s) using it will lose their work.', ok: 'Reset now', danger: true});
    if (!ok) return; setSb(sb.map(x => x.key === s.key ? {...x, last: nowT()} : x)); log('Reset a practice tenant', s.name); flash(s.key); wfToast('ok', s.name + ' was reset. The reset is recorded in the audit trail.');
  };
  const access = async v => {
    if (v) { const ok = await wfConfirm({title: 'Make the guides public?', body: 'Anyone on the internet can then read the guides, without signing in.', ok: 'Make public', danger: true}); if (!ok) return; }
    setPub(v); log('Changed who may see the portal', v ? 'Public' : 'Signed-in customers only'); wfToast('ok', v ? 'The guides are now public.' : 'Only signed-in customers can read the guides.');
  };
  const gRows = gs.map(g => ({key: g.key, n: <b>{g.title}</b>, v: g.ver, s: <Pill tone={g.status === 'Published' ? 'ok' : 'warn'}>{g.status}</Pill>, sort: {n: g.title},
    act: <span style={{display: 'inline-flex', gap: 6, alignItems: 'center'}}><Toggle on={g.status === 'Published'} onChange={() => toggle(g)} label={size === 'mobile' ? '' : 'Published'}/><Btn small onClick={() => open(g)}>Edit</Btn><RowMenu items={[{label: 'Delete guide', icon: 'trash-2', danger: true, onClick: () => del(g)}]}/></span>}));
  const sRows = sb.map(s => ({key: s.key, n: <b>{s.name}</b>, r: s.reset + ' (' + s.last + ')', u: s.dev + ' developers', act: <Btn small icon="refresh-cw" onClick={() => reset(s)}>Reset now</Btn>}));
  return <AppShell title="Developer Portal" subtitle="Guides, the reference and the practice tenants for developers" active="WF-20" actions={tab === 'guides' ? <Btn variant="primary" icon="plus" onClick={() => open(null)}>New guide</Btn> : null}>
    <Tabs tabs={[{id: 'guides', label: 'Guides and reference', mark: <Mark n={1}/>}, {id: 'sandbox', label: 'Sandbox', mark: <Mark n={3}/>}]} value={tab} onChange={setTab}/>
    {tab === 'guides' && <><Panel pad={false}><DataTable flash={hi} columns={[{key: 'n', label: 'Guide', sortable: true}, {key: 'v', label: <>Applies to <Mark n={2}/></>, hide: 'mobile'}, {key: 's', label: 'Status'}, {key: 'act', label: ''}]} rows={gRows} cardTitle="n" cardSub="v"/></Panel><Note>The reference is built from the published interface description, so it never disagrees with the platform. Code samples are shown for each SDK.</Note></>}
    {tab === 'sandbox' && <><Panel pad={false}><DataTable flash={hi} columns={[{key: 'n', label: 'Practice tenant'}, {key: 'r', label: 'Reset'}, {key: 'u', label: 'In use by', hide: 'mobile'}, {key: 'act', label: ''}]} rows={sRows} cardTitle="n"/></Panel>
      <Panel title={<>Who may see the portal <Mark n={4} open/></>}><Ask id="CQ-17"><Toggle on={pub} onChange={access} label="Public (anyone can read the guides)"/><br/><Toggle on={!pub} onChange={v => access(!v)} label="Signed-in customers only"/></Ask></Panel></>}
    <Drawer open={!!dr} title={dr && dr.key ? 'Edit guide' : 'New guide'} sub="Shown in the developer portal once published" onClose={() => setDr(null)} footer={<><Btn onClick={() => setDr(null)}>Cancel</Btn><Btn variant="primary" onClick={save}>Save guide</Btn></>}>
      {dr && <><Input label="Title" value={dr.title} onChange={v => setF('title', v)} error={err.title} required/>
        <Select label="Applies to" value={dr.ver} options={['Version 1.0', 'Version 1.1']} onChange={v => setF('ver', v)}/>
        <TextArea label="Text" value={dr.text} onChange={v => setF('text', v)} rows={5}/>
        {err.text && <div style={{color: 'var(--wf-bad)', fontSize: 12.5}}>{err.text}</div>}
        <Select label="Status" value={dr.status} options={['Draft', 'Published']} onChange={v => setF('status', v)}/></>}
    </Drawer>
  </AppShell>;
}
WFScreen('WF-20', Screen);
})();
