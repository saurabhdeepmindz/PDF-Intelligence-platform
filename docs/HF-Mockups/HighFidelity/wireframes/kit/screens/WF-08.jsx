(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Input, Select, Drawer, useWF, useStore, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const OPS = ['Upload, status, results', 'All operations', 'Results (read only)', 'Upload only'];
const SEED = [['Portal - production', 'Access key', 'Upload, status, results', '31 Dec 2027', 'Today 09:40', 'Active', 'pdfi_••••f3a1'], ['Portal - testing', 'Access key', 'All operations', 'No expiry', '3 days ago', 'Active', 'pdfi_••••09bc'], ['Reporting tool', 'OAuth client', 'Results (read only)', '30 Jun 2027', 'Never', 'Cancelled', 'client_••••77d2']]
  .map((k, i) => ({key: 'k' + i, name: k[0], type: k[1], ops: k[2], exp: k[3], last: k[4], st: k[5], mask: k[6]}));
const SECRET = 'pdfi_live_7c91d2e4a60b4f3c9a1e5d8b02f6a437';
const rand = () => Array.from({length: 32}, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
function Screen({wf, role}) {
  const {size, state} = useWF();
  const platform = role === 'A3';
  const [tab, setTab] = useState(state === 'sso' ? 'sso' : 'keys');
  const [keys, setKeys] = useStore('appkeys', SEED);
  const [drawer, setDrawer] = useState(state === 'create');
  const [secret, setSecret] = useState(state === 'created' ? {name: 'Portal - production', value: SECRET} : null);
  const [f, setF] = useState({name: state === 'create' ? 'Portal - production' : '', type: 'Access key', ops: OPS[0], exp: state === 'create' ? '31 Dec 2027' : ''});
  const [errs, setErrs] = useState({});
  const [sso, setSso] = useStore('signin_sso', {method: 'Single sign-on (OpenID Connect)', issuer: 'https://login.society.example', cert: 'society-signing-2026.pem', attrs: 'e-mail, name, role'});
  const [sf, setSf] = useState(sso); const [serr, setSerr] = useState({});
  const hi = React.useRef(takeFlash()).current;
  const closeForm = () => { setDrawer(false); setErrs({}); };
  const create = () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Enter the application name.'; else if (keys.some(k => k.name.toLowerCase() === f.name.trim().toLowerCase() && k.st === 'Active')) e.name = 'This application already has an active key.';
    if (f.exp.trim() && isNaN(Date.parse(f.exp))) e.exp = 'Enter a date such as 31 Dec 2027, or leave it empty.'; else if (f.exp.trim() && Date.parse(f.exp) < Date.now()) e.exp = 'The expiry date must be in the future.';
    setErrs(e); if (Object.keys(e).length) return;
    const value = (f.type === 'Access key' ? 'pdfi_live_' : 'client_secret_') + rand(); const key = 'k' + Date.now();
    setKeys([{key, name: f.name.trim(), type: f.type, ops: f.ops, exp: f.exp.trim() || 'No expiry', last: 'Never', st: 'Active', mask: value.slice(0, f.type === 'Access key' ? 5 : 7) + '••••' + value.slice(-4)}].concat(keys));
    flash(key); setDrawer(false); setSecret({name: f.name.trim(), value}); setF({name: '', type: 'Access key', ops: OPS[0], exp: ''});
  };
  const cancelKey = async k => {
    if (!await wfConfirm({title: 'Cancel the key of ' + k.name + '?', body: 'The application can no longer use this key. This cannot be undone; create a new key instead.', ok: 'Cancel key', danger: true})) return;
    setKeys(keys.map(x => x.key === k.key ? {...x, st: 'Cancelled'} : x)); flash(k.key); wfToast('ok', 'The key of ' + k.name + ' is cancelled. The change is recorded in the audit trail.');
  };
  const rows = keys.map(k => ({key: k.key, name: <b>{k.name}</b>, type: <>{k.type}<div style={{fontSize: 12, color: 'var(--wf-muted)', fontFamily: 'var(--wf-font-mono)'}}>{k.mask}</div></>, ops: k.ops, exp: k.exp, last: k.last, st: <Pill tone={k.st === 'Active' ? 'ok' : 'neutral'}>{k.st}</Pill>, sort: {name: k.name},
    act: k.st === 'Active' ? <Btn small onClick={() => cancelKey(k)}>Cancel key</Btn> : ''}));
  const saveSso = () => {
    const e = {}; if (!/^https:\/\/\S+\.\S+/.test(sf.issuer)) e.issuer = 'Enter the issuer address, starting with https://.'; if (!sf.cert.trim()) e.cert = 'Enter the signing certificate file name.'; if (!sf.attrs.trim()) e.attrs = 'Enter the attributes to use.';
    setSerr(e); if (Object.keys(e).length) return wfToast('warn', 'Check the highlighted fields.');
    setSso(sf); wfToast('ok', 'Single sign-in settings saved. People use them at their next sign-in.');
  };
  return <AppShell title="Sign-in and Application Keys" subtitle={platform ? 'Keys and sign-in methods of the chosen tenant' : "Your organisation's application keys and single sign-in"} active="WF-08"
    actions={tab === 'keys' ? <Ask id="CQ-06"><Btn icon="plus" variant="primary" onClick={() => setDrawer(true)}>New key</Btn></Ask> : <Btn variant="primary" icon="save" onClick={saveSso}>Save</Btn>}>
    <Tabs tabs={[{id: 'keys', label: 'Application keys', mark: <Mark n={1}/>}, {id: 'sso', label: 'Single sign-in', mark: <Mark n={2}/>}]} value={tab} onChange={setTab}/>
    {tab === 'keys' && <Panel pad={false} title="Keys of this tenant" sub="Each key belongs to one tenant and one application. A key is shown in full only once, when it is created"><DataTable flash={hi} pageSize={8} empty="No keys yet." columns={[{key: 'name', label: 'Application', sortable: true}, {key: 'type', label: 'Method', hide: 'mobile'}, {key: 'ops', label: 'Allowed operations', hide: 'tablet'}, {key: 'exp', label: 'Expires', hide: 'tablet'}, {key: 'last', label: <>Last used <Mark n={3}/></>, hide: 'mobile'}, {key: 'st', label: 'Status'}, {key: 'act', label: ''}]} rows={rows} cardTitle="name" cardSub="type"/></Panel>}
    {tab === 'sso' && <Panel title="Sign in with the organisation's own service" sub="People sign in to the console and to embedded screens through this service">
      <div style={{display: 'grid', gap: 12, maxWidth: 560}}>
        <Select label="Identity method" value={sf.method} options={['Single sign-on (OpenID Connect)', 'Single sign-on (SAML)']} onChange={v => setSf({...sf, method: v})}/>
        <Input label="Trusted issuer" value={sf.issuer} onChange={v => setSf({...sf, issuer: v})} error={serr.issuer}/>
        <Input label="Signing certificate" value={sf.cert} onChange={v => setSf({...sf, cert: v})} error={serr.cert} hint="Type a file name. The real product uploads the certificate."/>
        <Input label="User attributes used" value={sf.attrs} onChange={v => setSf({...sf, attrs: v})} error={serr.attrs}/>
        <div><Btn small onClick={() => wfToast('ok', 'A test sign-in with ' + sf.issuer + ' would be tried and the result shown here.')}>Test the connection</Btn></div></div>
      <Note>A sign-in proof is accepted only if it is correctly signed, not expired and issued for this tenant. Each sign-in is recorded.</Note></Panel>}
    <Drawer open={drawer} title="New application key" sub="Each key belongs to one application" onClose={closeForm} footer={<><Btn onClick={closeForm}>Cancel</Btn><Btn variant="primary" onClick={create}>Create key</Btn></>}>
      <div style={{display: 'grid', gap: 12}}>
        <Input label="Application name" value={f.name} onChange={v => setF({...f, name: v})} error={errs.name} required mark={<Mark n={4}/>}/>
        <Select label="Method" value={f.type} options={['Access key', 'OAuth client']} onChange={v => setF({...f, type: v})} mark={<Mark n={5} open/>}/>
        <Select label="Allowed operations" value={f.ops} options={OPS} onChange={v => setF({...f, ops: v})} mark={<Mark n={6}/>}/>
        <Input label="Expiry date (optional)" value={f.exp} onChange={v => setF({...f, exp: v})} error={errs.exp} placeholder="31 Dec 2027"/></div></Drawer>
    <Drawer open={!!secret} title="Key created" sub={secret ? 'For ' + secret.name : ''} onClose={() => setSecret(null)} footer={<Btn variant="primary" onClick={() => { setSecret(null); wfToast('ok', 'Done. From now on the key is shown only in masked form.'); }}>I have copied it</Btn>}>
      <Note tone="warn">Copy this key now. It is shown only once and cannot be shown again. <Mark n={7}/></Note>
      <div style={{fontFamily: 'var(--wf-font-mono)', fontSize: 13, padding: 12, background: 'var(--wf-sunken)', border: '1px solid var(--wf-border)', wordBreak: 'break-all'}}>{secret && secret.value}</div>
      <div style={{marginTop: 10}}><Btn small icon="copy" onClick={() => wfToast('info', 'The key would be copied to your clipboard.')}>Copy</Btn></div></Drawer>
  </AppShell>;
}
WFScreen('WF-08', Screen);
})();
