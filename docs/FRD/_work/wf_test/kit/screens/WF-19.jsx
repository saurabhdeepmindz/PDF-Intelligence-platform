(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Stats, useWF} = window;
const {Field} = window.WfShared;
const Bars = ({v, c}) => <div style={{display: 'flex', alignItems: 'flex-end', gap: 6, height: 110}}>{v.map((h, i) => <div key={i} style={{flex: 1, textAlign: 'center', fontSize: 11, color: 'var(--wf-muted)'}}><div style={{height: h, background: c || 'var(--wf-accent)'}}/>{['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]}</div>)}</div>;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tab = state || 'processing';
  const steps = [['Validate', '99.4%', '2 s'], ['Read text', '99.1%', '14 s'], ['Text recognition', '96.8%', '85 s'], ['Structure', '94.2%', '3 min']].map((r, i) => ({key: i, s: <b>{r[0]}</b>, ok: r[1], t: r[2]}));
  return <AppShell title="Analytics" subtitle="How the platform is working, how good the answers are and how documents are used" active="WF-19" actions={<Btn icon="download">Export figures</Btn>}>
    <Tabs tabs={[{id: 'processing', label: 'Processing'}, {id: 'quality', label: 'Quality'}, {id: 'engagement', label: 'Engagement'}, {id: 'export', label: 'Monitoring export'}]} value={tab}/>
    {tab === 'processing' && <><Stats items={[{label: 'Documents processed', value: '3,774', mark: <Mark n={1}/>}, {label: 'Success rate', value: '97.6%', tone: 'ok'}, {label: 'Average time', value: '4.2', unit: 'min'}, {label: 'Needing text recognition', value: '31%'}]}/>
      <div style={{display: 'grid', gridTemplateColumns: size === 'desktop' ? '1fr 1fr' : '1fr', gap: 16}}><Panel title={<>Documents per month <Mark n={2}/></>} sub="By period, tenant, document type and step"><Bars v={[40, 55, 62, 80, 95, 70]}/></Panel>
      <Panel pad={false} title="By step"><DataTable columns={[{key: 's', label: 'Step'}, {key: 'ok', label: 'Succeeded', align: 'right'}, {key: 't', label: 'Average time', align: 'right'}]} rows={steps} cardTitle="s"/></Panel></div></>}
    {tab === 'quality' && <Panel title={<>Accuracy by document type <Mark n={3}/></>} sub="Confidence, reviewer corrections and the change after a new prompt version or model"><Bars v={[70, 72, 78, 82, 88, 91]} c="var(--wf-primary)"/><Note>A document type below the level the tenant sets is flagged.</Note></Panel>}
    {tab === 'engagement' && <Panel title={<>Views, feedback and response times <Mark n={4} open/></>} sub="Per document and section; never includes content a person may not see"><Ask id="CQ-16"><Bars v={[20, 28, 35, 33, 50, 60]} c="var(--wf-warn)"/></Ask></Panel>}
    {tab === 'export' && <Panel title={<>Send logs, metrics and traces <Mark n={5}/></>} sub="Only the tenant's own data; no document text or secrets"><Field label="Monitoring tool" value="Open standard export" select/><Field label="Address" value="https://monitor.society.example"/><Note>If an export fails, the platform retries without losing records and reports the failure.</Note></Panel>}
  </AppShell>;
}
WFScreen('WF-19', Screen);
})();
