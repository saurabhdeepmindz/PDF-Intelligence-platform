(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Stats, Select, Input, useWF, wfToast} = window;
const {useState} = React;
const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PERIODS = ['Last 6 months', 'Last 3 months'];
const sl = (arr, p) => p === 'Last 3 months' ? arr.slice(3) : arr;
// Graph / Table switch and an export button on every graph (a proposal until the customer confirms it)
function Chart({title, sub, mark, values, unit, color, period, name}) {
  const [view, setView] = useState('graph');
  const v = sl(values, period), m = sl(MONTHS, period), max = Math.max.apply(null, v);
  return <Panel title={<>{title} {mark}</>} sub={sub}
    right={<><span style={{display: 'inline-flex'}}>{['graph', 'table'].map(x => <Btn key={x} small variant={view === x ? 'primary' : undefined} onClick={() => setView(x)}>{x === 'graph' ? 'Graph' : 'Table'}</Btn>)}</span>
      <Btn small icon="download" onClick={() => wfToast('info', 'The figures of "' + name + '" would be downloaded as a spreadsheet.')}>Export</Btn></>}>
    {view === 'graph' ? <div style={{display: 'flex', alignItems: 'flex-end', gap: 6, height: 130}}>{v.map((h, i) => <div key={i} title={m[i] + ': ' + h + unit} style={{flex: 1, textAlign: 'center', fontSize: 11, color: 'var(--wf-muted)'}}><div style={{height: h / max * 100, background: color || 'var(--wf-accent)'}}/>{m[i]}</div>)}</div>
      : <DataTable columns={[{key: 'm', label: 'Month'}, {key: 'v', label: name, align: 'right'}]} rows={v.map((h, i) => ({key: i, m: m[i], v: h + unit}))} cardTitle="m"/>}
    <div style={{fontSize: 12, color: 'var(--wf-muted)', marginTop: 8}}>Graph / Table switch and export: proposal, to be confirmed. Illustrative figures.</div></Panel>;
}
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tab, setTab] = useState(['quality', 'engagement', 'export'].includes(state) ? state : 'processing');
  const [period, setPeriod] = useState('Last 6 months');
  const [tool, setTool] = useState('Open standard export'); const [addr, setAddr] = useState('https://monitor.society.example'); const [err, setErr] = useState('');
  const docs = [40, 55, 62, 80, 95, 70];
  const total = Math.round(sl(docs, period).reduce((a, b) => a + b, 0) * 9.39);
  const steps = [['Validate', '99.4%', '2 s'], ['Read text', '99.1%', '14 s'], ['Text recognition', '96.8%', '85 s'], ['Structure', '94.2%', '3 min']].map((r, i) => ({key: i, s: <b>{r[0]}</b>, ok: r[1], t: r[2]}));
  const saveExp = () => {
    if (!/^https?:\/\/[^\s/]+\.[^\s]+/.test(addr.trim())) return setErr('Enter a full web address, starting with https://');
    setErr(''); wfToast('ok', 'Monitoring export saved. Logs, metrics and traces are sent to ' + addr.trim() + '.');
  };
  const periodSel = tab !== 'export' && <div style={{marginBottom: 12, maxWidth: 220}}><Select label="Period" value={period} options={PERIODS} onChange={setPeriod}/></div>;
  return <AppShell title="Analytics" subtitle="How the platform is working, how good the answers are and how documents are used" active="WF-19" actions={<Btn icon="download" onClick={() => wfToast('info', 'The figures of this tab for "' + period + '" would be downloaded as a spreadsheet.')}>Export figures</Btn>}>
    <Tabs tabs={[{id: 'processing', label: 'Processing'}, {id: 'quality', label: 'Quality'}, {id: 'engagement', label: 'Engagement'}, {id: 'export', label: 'Monitoring export'}]} value={tab} onChange={setTab}/>
    {periodSel}
    {tab === 'processing' && <><Stats items={[{label: 'Documents processed', value: total.toLocaleString('en-US'), mark: <Mark n={1}/>}, {label: 'Success rate', value: '97.6%', tone: 'ok'}, {label: 'Average time', value: '4.2', unit: 'min'}, {label: 'Needing text recognition', value: '31%'}]}/>
      <div style={{display: 'grid', gridTemplateColumns: size === 'desktop' ? '1fr 1fr' : '1fr', gap: 16}}><Chart title="Documents per month" mark={<Mark n={2}/>} sub="By period, tenant, document type and step" values={docs} unit="" period={period} name="Documents"/>
      <Panel pad={false} title="By step" right={<Btn small icon="download" onClick={() => wfToast('info', 'The step figures would be downloaded as a spreadsheet.')}>Export</Btn>}><DataTable columns={[{key: 's', label: 'Step'}, {key: 'ok', label: 'Succeeded', align: 'right'}, {key: 't', label: 'Average time', align: 'right'}]} rows={steps} cardTitle="s"/></Panel></div></>}
    {tab === 'quality' && <><Chart title="Accuracy by document type" mark={<Mark n={3}/>} sub="Confidence, reviewer corrections and the change after a new prompt version or model" values={[70, 72, 78, 82, 88, 91]} unit="%" color="var(--wf-primary)" period={period} name="Accuracy"/><Note>A document type below the level the tenant sets is flagged.</Note></>}
    {tab === 'engagement' && <Ask id="CQ-16"><Chart title="Views, feedback and response times" mark={<Mark n={4} open/>} sub="Per document and section; never includes content a person may not see" values={[20, 28, 35, 33, 50, 60]} unit=" views" color="var(--wf-warn)" period={period} name="Views"/></Ask>}
    {tab === 'export' && <Panel title={<>Send logs, metrics and traces <Mark n={5}/></>} sub="Only the tenant's own data; no document text or secrets" right={<Btn variant="primary" icon="save" onClick={saveExp}>Save</Btn>}>
      <Select label="Monitoring tool" value={tool} options={['Open standard export', 'Prometheus', 'Splunk']} onChange={setTool} style={{marginBottom: 12}}/>
      <Input label="Address" value={addr} onChange={v => { setAddr(v); setErr(''); }} error={err} required/>
      <Note>If an export fails, the platform retries without losing records and reports the failure.</Note></Panel>}
  </AppShell>;
}
WFScreen('WF-19', Screen);
})();
