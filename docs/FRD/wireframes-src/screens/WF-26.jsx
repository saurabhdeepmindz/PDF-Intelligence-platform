(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Select, Input, TextArea, Toggle, Check, Drawer, RowMenu, useWF, useStore, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const EVENTS = ['Published', 'Failed', 'Needs review', 'Feedback reply'];
const SEED_W = [{key: 'w1', url: 'https://portal.society.example/hooks', events: ['All events'], status: 'Working', paused: false}, {key: 'w2', url: 'https://erp.society.example/in', events: ['Published', 'Failed'], status: 'Failing', paused: false}];
const SEED_D = [{key: 'x1', w: 'w1', at: 'Today 09:12', ev: 'Published', code: '200', ok: true}, {key: 'x2', w: 'w1', at: 'Yesterday 17:40', ev: 'Failed', code: '200', ok: true},
  {key: 'x3', w: 'w2', at: 'Today 08:55', ev: 'Failed', code: '503', ok: false}, {key: 'x4', w: 'w2', at: 'Yesterday 11:03', ev: 'Published', code: '504', ok: false}, {key: 'x5', w: 'w2', at: '8 Dec 14:20', ev: 'Published', code: '200', ok: true}];
const SEED_C = {Email: true, 'In-app': true, SMS: false, WhatsApp: false, Teams: false, Slack: false};
const SEED_T = [{key: 'm1', name: 'Document published', hist: 'Edited by Sunita, 2 Dec', text: {English: {subject: 'Your document is published', body: 'Hello, {name}. {document} is now published.'}, Hindi: {subject: 'Standard wording', body: 'Standard wording'}}},
  {key: 'm2', name: 'Feedback reply', hist: 'Standard wording', text: {English: {subject: 'A reply to your feedback', body: 'Hello, {name}. There is a reply to your feedback on {document}.'}, Hindi: {subject: 'Standard wording', body: 'Standard wording'}}}];
const secret = () => 'whsec_' + Array.from({length: 24}, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join('');
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tab, setTab] = useState(['webhooks', 'channels', 'templates'].includes(state) ? state : 'webhooks');
  const [hooks, setHooks] = useStore('webhooks', SEED_W);
  const [dels, setDels] = useStore('webhookDeliveries', SEED_D);
  const [chan, setChan] = useStore('channels', SEED_C);
  const [tpl, setTpl] = useStore('wordings', SEED_T);
  const hi = React.useRef(takeFlash()).current;
  const [add, setAdd] = useState(false); const [url, setUrl] = useState(''); const [evs, setEvs] = useState(['Published']); const [err, setErr] = useState({}); const [sec, setSec] = useState('');
  const [dv, setDv] = useState(null);
  const [et, setEt] = useState(null); const [lang, setLang] = useState('English'); const [sub, setSub] = useState(''); const [body, setBody] = useState(''); const [terr, setTerr] = useState({});
  const toggleEv = e => setEvs(evs.includes(e) ? evs.filter(x => x !== e) : evs.concat([e]));
  const saveHook = () => {
    const e = {}; if (!/^https:\/\/[^\s/]+\.[^\s/]+/.test(url.trim())) e.url = 'Enter an address that starts with https://'; else if (hooks.some(h => h.url.toLowerCase() === url.trim().toLowerCase())) e.url = 'This address is already added.';
    if (!evs.length) e.ev = 'Choose at least one event.';
    setErr(e); if (Object.keys(e).length) return;
    const key = 'w' + (hooks.length + 1 + Math.floor(Math.random() * 1000)); setHooks(hooks.concat([{key, url: url.trim(), events: evs, status: 'No delivery yet', paused: false}])); flash(key); setSec(secret());
  };
  const closeAdd = () => { setAdd(false); setSec(''); setUrl(''); setEvs(['Published']); setErr({}); };
  const resend = x => { setDels(dels.map(d => d.key === x.key ? {...d, code: '200', ok: true, at: 'Just now'} : d)); setHooks(hooks.map(h => h.key === x.w && dels.filter(d => d.w === h.key && !d.ok && d.key !== x.key).length === 0 ? {...h, status: 'Working'} : h)); wfToast('ok', 'The ' + x.ev + ' event was sent again and the address answered 200.'); };
  const delHook = async h => { if (!(await wfConfirm({title: 'Delete this webhook?', body: h.url + ' stops receiving events. Its delivery history is removed.', ok: 'Delete', danger: true}))) return; setHooks(hooks.filter(x => x.key !== h.key)); setDels(dels.filter(d => d.w !== h.key)); wfToast('ok', 'Webhook deleted.'); };
  const openEt = (t, l) => { setEt(t); setLang(l); setSub(t.text[l].subject); setBody(t.text[l].body); setTerr({}); };
  const saveEt = () => {
    const e = {}; if (!sub.trim()) e.s = 'Enter the subject.'; if (!body.trim()) e.b = 'Enter the message.'; setTerr(e); if (Object.keys(e).length) return;
    setTpl(tpl.map(t => t.key === et.key ? {...t, hist: 'Edited by you, today', text: {...t.text, [lang]: {subject: sub.trim(), body: body.trim()}}} : t)); flash(et.key); setEt(null); wfToast('ok', 'Wording saved for ' + lang + '. The change is recorded in the audit trail.');
  };
  const w = hooks.map(h => ({key: h.key, a: <b>{h.url}</b>, e: h.events.join(', '), s: <Pill tone={h.paused ? 'neutral' : h.status === 'Working' ? 'ok' : h.status === 'Failing' ? 'bad' : 'info'}>{h.paused ? 'Paused' : h.status}</Pill>, sort: {a: h.url},
    act: <span style={{display: 'inline-flex', gap: 6}}><Btn small onClick={() => setDv(h)}>Deliveries</Btn><RowMenu items={[{label: 'Send a test event', icon: 'send', onClick: () => wfToast(h.paused ? 'warn' : 'ok', h.paused ? 'This webhook is paused. Resume it first.' : 'A test event was sent to ' + h.url + '.')}, {label: h.paused ? 'Resume' : 'Pause', icon: 'pause', onClick: () => { setHooks(hooks.map(x => x.key === h.key ? {...x, paused: !x.paused} : x)); wfToast('ok', h.paused ? 'Webhook resumed.' : 'Webhook paused. Events are not sent until you resume it.'); }}, {label: 'Delete', icon: 'trash-2', danger: true, onClick: () => delHook(h)}]}/></span>}));
  const tp = tpl.map(t => ({key: t.key, n: <b>{t.name}</b>, h: t.hist, act: <Btn small onClick={() => openEt(t, 'English')}>Edit wording</Btn>}));
  const dvRows = dv ? dels.filter(d => d.w === dv.key).map(d => ({key: d.key, at: d.at, ev: d.ev, r: <Pill tone={d.ok ? 'ok' : 'bad'}>{d.ok ? 'Delivered (' + d.code + ')' : 'Failed (' + d.code + ')'}</Pill>, act: d.ok ? '' : <Btn small icon="refresh-cw" onClick={() => resend(d)}>Re-send</Btn>})) : [];
  return <AppShell title="Notifications and Webhooks" subtitle="How your applications and people are told when something happens" active="WF-26" actions={<Ask id="CQ-23"><Btn variant="primary" icon="plus" onClick={() => { setTab('webhooks'); setAdd(true); }}>Add webhook</Btn></Ask>}>
    <Tabs tabs={[{id: 'webhooks', label: 'Webhooks', mark: <Mark n={1}/>}, {id: 'channels', label: 'Channels', mark: <Mark n={3}/>}, {id: 'templates', label: 'Wording', mark: <Mark n={5}/>}]} value={tab} onChange={setTab}/>
    {tab === 'webhooks' && <><Panel pad={false}><DataTable flash={hi} columns={[{key: 'a', label: 'Address', sortable: true}, {key: 'e', label: 'Events', hide: 'mobile'}, {key: 's', label: <>Last delivery <Mark n={2}/></>}, {key: 'act', label: ''}]} rows={w} cardTitle="a" empty="No webhooks yet. Add one."/></Panel><Note>Each call is signed. The signing secret is shown only once, when it is created. A failed delivery can be sent again.</Note></>}
    {tab === 'channels' && <Panel title="Channels" sub="Switch a channel on or off for your organisation; the credentials stay secret">{Object.keys(chan).map(c => <Toggle key={c} on={chan[c]} label={c} onChange={v => { setChan({...chan, [c]: v}); wfToast('ok', c + (v ? ' is on for your organisation.' : ' is off. No messages go out through it.')); }}/>)}<Note><Mark n={4}/> For each event you can choose that the platform sends the message, or that your own application is handed the event and sends it.</Note></Panel>}
    {tab === 'templates' && <Panel pad={false} title="Wording of messages" sub="In each language; a standard wording is used until you change it"><DataTable flash={hi} columns={[{key: 'n', label: 'Message'}, {key: 'h', label: 'History'}, {key: 'act', label: ''}]} rows={tp} cardTitle="n"/></Panel>}
    <Drawer open={add} title={sec ? 'Webhook added' : 'Add webhook'} sub={sec ? 'Copy the signing secret now' : 'Your application is called when these events happen'} onClose={closeAdd} footer={sec ? <Btn variant="primary" onClick={closeAdd}>I have copied the secret</Btn> : <><Btn onClick={closeAdd}>Cancel</Btn><Btn variant="primary" onClick={saveHook}>Add webhook</Btn></>}>
      {sec ? <><Note>This secret is shown only once. After you close this panel it cannot be shown again; you would have to create a new one.</Note>
        <div data-secret style={{fontFamily: 'var(--wf-font-mono)', background: 'var(--wf-sunken)', border: '1px solid var(--wf-border-strong)', padding: 12, margin: '12px 0', wordBreak: 'break-all'}}>{sec}</div>
        <Btn icon="copy" onClick={() => wfToast('ok', 'The signing secret was copied.')}>Copy</Btn></> :
      <><Input label="Address" value={url} onChange={v => { setUrl(v); setErr({...err, url: ''}); }} error={err.url} required placeholder="https://your-app.example/hooks"/>
        <div style={{fontSize: 13, color: 'var(--wf-muted)', margin: '14px 0 6px'}}>Events</div>
        {EVENTS.map(e => <div key={e} style={{display: 'flex', gap: 10, alignItems: 'center', padding: '6px 0', fontSize: 14, cursor: 'pointer'}} onClick={() => toggleEv(e)}><Check on={evs.includes(e)} onClick={() => toggleEv(e)}/>{e}</div>)}
        {err.ev && <div style={{color: 'var(--wf-bad)', fontSize: 12.5}}>{err.ev}</div>}</>}</Drawer>
    <Drawer open={!!dv} width={560} title="Deliveries" sub={dv ? dv.url : ''} onClose={() => setDv(null)} footer={<Btn onClick={() => setDv(null)}>Close</Btn>}>
      <DataTable columns={[{key: 'at', label: 'When'}, {key: 'ev', label: 'Event'}, {key: 'r', label: 'Result'}, {key: 'act', label: ''}]} rows={dvRows} cardTitle="ev" cardSub="at" empty="No deliveries yet."/></Drawer>
    <Drawer open={!!et} title={et ? 'Wording: ' + et.name : ''} sub="Use {name} and {document} where they should be filled in" onClose={() => setEt(null)} footer={<><Btn onClick={() => setEt(null)}>Cancel</Btn><Btn variant="primary" onClick={saveEt}>Save wording</Btn></>}>
      {et && <><Select label="Language" value={lang} options={['English', 'Hindi']} onChange={l => openEt(et, l)} style={{marginBottom: 12}}/>
        <Input label="Subject" value={sub} onChange={v => { setSub(v); setTerr({...terr, s: ''}); }} error={terr.s} required style={{marginBottom: 12}}/>
        <TextArea label="Message" rows={5} value={body} onChange={v => { setBody(v); setTerr({...terr, b: ''}); }} required/>{terr.b && <div style={{color: 'var(--wf-bad)', fontSize: 12.5}}>{terr.b}</div>}
        <div style={{marginTop: 12}}><Btn small onClick={() => { setSub('Standard wording'); setBody('Standard wording'); wfToast('info', 'The standard wording is filled in. Save to use it.'); }}>Use the standard wording</Btn></div></>}</Drawer>
  </AppShell>;
}
WFScreen('WF-26', Screen);
})();
