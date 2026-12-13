(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, DataTable, Input, Drawer, useWF, useStore, WFGo, wfToast} = window;
const {useState} = React;
const HIST = [3, 4, 3, 5, 4, 6, 5, 9, 14, 8, 5, 4, 4, 3, 5, 6, 4, 3, 4, 5, 6, 4, 3, 4];
const TH0 = [['th1', 'Text recognition queue', 300, 'waiting'], ['th2', 'Processing queue', 500, 'waiting'], ['th3', 'AI response time', 20, 's']].map(s => ({key: s[0], name: s[1], limit: s[2], unit: s[3]}));
const nowT = () => { const d = new Date(); return 'Today ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [ths, setThs] = useStore('healthThresholds', TH0);
  const [aud, setAud] = useStore('auditNew', []);
  const [n, setN] = useState(state === 'alert' ? 412 : 118);   // text recognition queue now
  const [ai, setAi] = useState(12);
  const [stamp, setStamp] = useState('just now');
  const [edit, setEdit] = useState(null); const [val, setVal] = useState(''); const [err, setErr] = useState('');
  const [view, setView] = useState('graph');
  const [dismissed, setDismissed] = useState(false);
  const limOcr = ths[0].limit, limProc = ths[1].limit, limAi = ths[2].limit;
  const over = n > limOcr;
  const refresh = () => { const d = new Date(); const nn = Math.max(20, n + Math.round((Math.random() - 0.4) * 60)); setN(nn); setAi(Math.max(1, ai + Math.round(Math.random() * 6 - 3))); setStamp(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0')); setDismissed(false); wfToast('ok', 'Refreshed. Figures are sample figures and change a little each time.'); };
  const svc = [['API and SDK gateway', 'Healthy', 'ok', '3', '120 / min'], ['Processing workers', 42 > limProc ? 'Over limit' : 'Healthy', 42 > limProc ? 'bad' : 'ok', '42', '38 / min'], ['Text recognition', over ? 'Over limit' : 'Healthy', over ? 'bad' : 'ok', String(n), '9 / min'], ['AI services', 'Slow', 'warn', String(ai), '14 / min']]
    .map((s, i) => ({key: i, n: <b>{s[0]}</b>, h: <Pill tone={s[2]}>{s[1]}</Pill>, q: s[3], t: s[4]}));
  const openEdit = t => { setEdit(t); setVal(String(t.limit)); setErr(''); };
  const save = () => {
    const v = val.trim();
    if (!/^\d+$/.test(v) || Number(v) < 1) return setErr('Enter a whole number above zero.');
    if (Number(v) > 100000) return setErr('The limit cannot be above 100,000.');
    setThs(ths.map(t => t.key === edit.key ? {...t, limit: Number(v)} : t));
    setAud([{w: nowT(), who: 'Platform administrator', a: 'Changed an alert threshold', i: edit.name + ' ' + edit.limit + ' to ' + v, r: 'Done', t: 'Platform'}].concat(aud));
    setEdit(null); wfToast('ok', 'The limit for ' + edit.name.toLowerCase() + ' is now ' + v + '. The change is recorded in the audit trail.');
  };
  const thRows = ths.map(t => ({key: t.key, n: t.name, v: t.limit + ' ' + (t.unit === 'waiting' ? '' : t.unit), act: <Btn small onClick={() => openEdit(t)}>Edit</Btn>}));
  const histPanel = <Panel title={<>History <Mark n={4}/></>} sub="Last 24 hours of health, so a problem can be traced back. Illustrative figures."
    right={<><span style={{display: 'inline-flex'}}>{['graph', 'table'].map(m => <Btn key={m} small variant={view === m ? 'primary' : undefined} onClick={() => setView(m)}>{m === 'graph' ? 'Graph' : 'Table'}</Btn>)}</span><Btn small icon="download" onClick={() => wfToast('info', 'The 24-hour history would be downloaded as a spreadsheet. Graph / Table switch and export are a proposal.')}>Export</Btn></>}>
    {view === 'graph' ? <div style={{display: 'flex', alignItems: 'flex-end', gap: 4, height: 80}}>{HIST.map((h, i) => <i key={i} title={'Hour ' + (i + 1) + ': ' + h * 10 + ' waiting'} style={{flex: 1, height: h * 5, background: h > 8 ? 'var(--wf-bad)' : 'var(--wf-accent)'}}/>)}</div>
      : <div style={{maxHeight: 220, overflow: 'auto'}}><DataTable columns={[{key: 'h', label: 'Hour'}, {key: 'q', label: 'Waiting', align: 'right'}]} rows={HIST.map((h, i) => ({key: i, h: 'Hour ' + (i + 1), q: h * 10}))} cardTitle="h" pageSize={8}/></div>}</Panel>;
  return <AppShell title="Health and Status" subtitle={'The health of each service, the queues and the alerts. Last refreshed: ' + stamp} active="WF-17" actions={<Btn icon="refresh-cw" onClick={refresh}>Refresh</Btn>}>
    {over && !dismissed && <Note tone="bad">Text recognition: the queue has passed its limit ({n} waiting, limit {limOcr}). <Mark n={3}/> <Btn small onClick={() => { setDismissed(true); wfToast('ok', 'Alert acknowledged. It returns if the queue passes the limit again.'); }}>Acknowledge</Btn> <Btn small onClick={() => WFGo('WF-18')}>Open audit trail</Btn></Note>}
    <Panel pad={false} title={<>Services <Mark n={1}/></>} sub="Health, queue depth and work completed"><DataTable columns={[{key: 'n', label: 'Service'}, {key: 'h', label: 'Health'}, {key: 'q', label: <>Queue depth <Mark n={2}/></>, align: 'right'}, {key: 't', label: 'Work completed', align: 'right', hide: 'mobile'}]} rows={svc} cardTitle="n"/></Panel>
    <Panel pad={false} title="Alert thresholds" sub="An alert is raised when a service or queue passes its limit"><DataTable columns={[{key: 'n', label: 'Watch'}, {key: 'v', label: 'Limit', align: 'right'}, {key: 'act', label: ''}]} rows={thRows} cardTitle="n"/></Panel>
    {histPanel}
    <Drawer open={!!edit} title="Edit alert threshold" sub={edit ? edit.name : ''} onClose={() => setEdit(null)} footer={<><Btn onClick={() => setEdit(null)}>Cancel</Btn><Btn variant="primary" onClick={save}>Save limit</Btn></>}>
      <Input label={'Limit' + (edit && edit.unit !== 'waiting' ? ' (' + edit.unit + ')' : ' (jobs waiting)')} value={val} onChange={v => { setVal(v); setErr(''); }} error={err} required/>
    </Drawer>
  </AppShell>;
}
WFScreen('WF-17', Screen);
})();
