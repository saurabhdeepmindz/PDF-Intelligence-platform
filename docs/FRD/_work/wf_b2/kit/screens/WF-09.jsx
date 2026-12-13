(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, KV, DataTable, Input, Select, Drawer, useWF, useStore, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const {Modal} = window.WfShared;
const LIFE = {'5 minutes': 5, '15 minutes': 15, '1 hour': 60, '24 hours': 1440, '7 days': 10080};
const ME = '203.0.113.24';
const toNum = ip => ip.split('.').reduce((a, b) => a * 256 + Number(b), 0);
const covers = (entry, ip) => { const [a, bits] = entry.split('/'); const b = bits == null ? 32 : Number(bits); const sh = Math.pow(2, 32 - b); return Math.floor(toNum(a) / sh) === Math.floor(toNum(ip) / sh); };
const validAddr = s => { const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/.exec(s); return !!m && m.slice(1, 5).every(x => Number(x) < 256) && (m[5] == null || Number(m[5]) <= 32); };
const SEED = {rot: 'Every 12 months', src: 'Platform managed', def: '15 minutes', max: '24 hours', addrs: [{key: 'a1', a: '203.0.113.0/24', n: 'Head office', s: 'Console and API'}, {key: 'a2', a: '198.51.100.17', n: 'Portal server', s: 'API only'}]};
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [saved, setSaved] = useStore('security', SEED);
  const [c, setC] = useState(state === 'warning' ? {...saved, addrs: saved.addrs.filter(x => x.key !== 'a1')} : saved);
  const [warn, setWarn] = useState(state === 'warning');
  const [drawer, setDrawer] = useState(false);
  const [f, setF] = useState({a: '', n: '', s: 'Console and API'}); const [errs, setErrs] = useState({});
  const hi = React.useRef(takeFlash()).current;
  const dirty = JSON.stringify(c) !== JSON.stringify(saved);
  const set = (k, v) => setC({...c, [k]: v});
  const commit = () => { setSaved(c); setWarn(false); wfToast('ok', 'Security settings saved. The change is recorded in the audit trail.'); };
  const save = () => {
    if (LIFE[c.def] > LIFE[c.max]) return wfToast('warn', 'The default lifetime of a link cannot be longer than the longest lifetime allowed.');
    if (!dirty) return wfToast('info', 'Nothing has changed.');
    if (!c.addrs.some(x => covers(x.a, ME)) && c.addrs.length) return setWarn(true);
    commit();
  };
  const addAddr = () => {
    const e = {}; const a = f.a.trim();
    if (!validAddr(a)) e.a = 'Enter an address such as 198.51.100.17 or a range such as 203.0.113.0/24.'; else if (c.addrs.some(x => x.a === a)) e.a = 'This address is already in the list.';
    setErrs(e); if (Object.keys(e).length) return;
    const key = 'a' + Date.now(); setC({...c, addrs: c.addrs.concat([{key, a, n: f.n.trim() || '-', s: f.s}])}); flash(key);
    setDrawer(false); setF({a: '', n: '', s: 'Console and API'}); wfToast('ok', a + ' added. Save to apply the list.');
  };
  const remove = async x => { if (await wfConfirm({title: 'Remove ' + x.a + '?', body: 'Requests from this address will be refused once you save.', ok: 'Remove', danger: true})) { setC({...c, addrs: c.addrs.filter(y => y.key !== x.key)}); wfToast('ok', x.a + ' removed. Save to apply the list.'); } };
  const addrs = c.addrs.map(x => ({key: x.key, a: x.a, n: x.n, s: x.s, act: <Btn small onClick={() => remove(x)}>Remove</Btn>}));
  return <div style={{position: 'relative'}}><AppShell title="Security Settings" subtitle="Encryption, secure links and network access" active="WF-09" actions={<>{dirty && <Btn onClick={() => { setC(saved); wfToast('info', 'Your unsaved changes are discarded.'); }}>Discard changes</Btn>}<Btn variant="primary" icon="save" onClick={save}>Save</Btn></>}>
    <Panel title={<>Encryption <Mark n={1}/></>} sub="Data in transit and at rest is always encrypted; keys are never shown in logs, screens or exports"><div style={{display: 'grid', gridTemplateColumns: size === 'mobile' ? '1fr' : '1fr 1fr 1fr', gap: 14}}>
      <Select label="Key rotation period" value={c.rot} options={['Every 3 months', 'Every 6 months', 'Every 12 months']} onChange={v => set('rot', v)}/><Select label="Key source" value={c.src} options={['Platform managed', 'Supplied by the tenant']} onChange={v => set('src', v)}/><KV pairs={[['Last rotation', '12 Nov 2026'], ['Status', 'Encrypted'], ['Key identifier', 'kid-2026-11', true]]} cols={1}/></div></Panel>
    <Panel title={<>Secure links <Mark n={2} open/></>} sub="Signed links for download and preview that expire"><Ask id="CQ-07"><div style={{display: 'grid', gridTemplateColumns: size === 'mobile' ? '1fr' : '1fr 1fr', gap: 14}}><Select label="Default lifetime" value={c.def} options={Object.keys(LIFE)} onChange={v => set('def', v)}/><Select label="Longest lifetime allowed" value={c.max} options={Object.keys(LIFE)} onChange={v => set('max', v)}/></div></Ask>
      <Note>A link works for one item only. An expired or changed link is refused and says which. An authorised person can cancel a link early. <Mark n={3}/></Note></Panel>
    <Panel title={<>Network allow-list <Mark n={4}/></>} sub="Requests from other addresses are refused even when the sign-in proof is valid" right={<Btn small icon="plus" onClick={() => setDrawer(true)}>Add address</Btn>} pad={false}>
      <DataTable flash={hi} empty="The list is empty, so requests from any address are accepted." columns={[{key: 'a', label: 'Address or range', mono: true}, {key: 'n', label: 'Note', hide: 'mobile'}, {key: 's', label: 'Applies to'}, {key: 'act', label: ''}]} rows={addrs} cardTitle="a" cardSub="n"/></Panel>
    <Drawer open={drawer} title="Add address" sub="A single address or a range" onClose={() => { setDrawer(false); setErrs({}); }} footer={<><Btn onClick={() => { setDrawer(false); setErrs({}); }}>Cancel</Btn><Btn variant="primary" onClick={addAddr}>Add address</Btn></>}>
      <div style={{display: 'grid', gap: 12}}><Input label="Address or range" value={f.a} onChange={v => setF({...f, a: v})} error={errs.a} required mono placeholder="203.0.113.0/24"/><Input label="Note" value={f.n} onChange={v => setF({...f, n: v})}/><Select label="Applies to" value={f.s} options={['Console and API', 'API only', 'Console only']} onChange={v => setF({...f, s: v})}/></div></Drawer>
  </AppShell>
    {warn && <Modal title="This list would block you" actions={<><Btn onClick={() => setWarn(false)}>Back</Btn><Btn variant="primary" onClick={commit}>Save anyway</Btn></>}>
      <Note tone="warn">Your current address {ME} is not in this list. If you save it you will lose access to the console. <Mark n={5}/></Note></Modal>}
  </div>;
}
WFScreen('WF-09', Screen);
})();
