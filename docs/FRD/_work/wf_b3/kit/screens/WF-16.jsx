(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Stats, Select, Drawer, KV, useWF, useStore, wfToast, wfConfirm} = window;
const {useState} = React;
const USAGE = [['KCHSL (first tenant)', '2,418', '61,200', '4,300', '1.9 M', '38 GB', '9,120'], ['Deepmindz Demo', '312', '5,900', '0', '0.2 M', '4 GB', '1,010']];
const STM = [['October 2026', 'Issued', 'Rs 42,800'], ['November 2026', 'Issued', 'Rs 45,150'], ['December 2026', 'Open', 'In progress']];
const LICS = [['Hillview Co-operative (on-premise)', '30 Jun 2027', 'Ingestion, text recognition, AI structuring', '5,000 documents a month'], ['Riverside Societies Federation (on-premise)', '31 Jan 2027', 'Ingestion, text recognition', '1,000 documents a month']];
const nowT = () => { const d = new Date(); return 'Today ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function Screen({wf, role}) {
  const {size, state} = useWF();
  const platform = role === 'A3';
  const [tab, setTab] = useState(state === 'statement' ? 'statement' : state === 'licence' && platform ? 'licence' : 'usage');
  const [aud, setAud] = useStore('auditNew', []);
  const [rec, setRec] = useState(null);
  const [lic, setLic] = useState(LICS[0][0]);
  const who = platform ? 'Platform administrator' : 'Meera';
  const log = (a, i) => setAud([{w: nowT(), who, a, i, r: 'Done', t: platform ? 'Platform' : 'KCHSL'}].concat(aud));
  const data = USAGE.filter((r, i) => platform || i === 0);
  const rows = data.map((r, i) => ({key: i, t: <b>{r[0]}</b>, d: r[1], p: r[2], o: r[3], a: r[4], s: r[5], c: r[6], sort: {t: r[0]}, act: <Btn small onClick={() => setRec(r)}>Records</Btn>}));
  const download = r => { log('Downloaded a statement', r[0]); wfToast('info', 'The statement for ' + r[0] + ' would be downloaded as a spreadsheet. The download is recorded in the audit trail.'); };
  const stm = STM.map((r, i) => ({key: i, m: <b>{r[0]}</b>, s: <Pill tone={r[1] === 'Issued' ? 'ok' : 'info'}>{r[1]}</Pill>, a: r[2], act: r[1] === 'Issued' ? <Btn small icon="download" onClick={() => download(r)}>Download</Btn> : <Btn small onClick={() => wfToast('info', 'The month is still open. Its statement is issued after the month closes; an issued statement never changes.')}>Why not yet?</Btn>}));
  const exportAll = async () => {
    const ok = await wfConfirm({title: platform ? 'Export usage for billing?' : 'Export your usage?', body: platform ? 'One line per tenant for this month is prepared for the billing system.' : "Your organisation's usage for this month is prepared as a spreadsheet.", ok: 'Export'});
    if (!ok) return;
    log(platform ? 'Exported usage for billing' : 'Exported usage', 'December 2026'); wfToast('info', 'The usage figures would be downloaded as a spreadsheet. The export is recorded in the audit trail.');
  };
  const tabs = [{id: 'usage', label: 'Usage', mark: <Mark n={1}/>}, {id: 'statement', label: 'Monthly statements', mark: <Mark n={3}/>}].concat(platform ? [{id: 'licence', label: 'Licences', mark: <Mark n={5}/>}] : []);
  const L = LICS.find(l => l[0] === lic);
  return <AppShell title="Usage and Billing Export" subtitle={platform ? 'Usage of every tenant, statements and licences' : "The tenant's usage and monthly statements"} active="WF-16"
    actions={platform ? <Ask id="CQ-14"><Btn icon="download" variant="primary" onClick={exportAll}>Export for billing <Mark n={4} open/></Btn></Ask> : <Btn icon="download" onClick={exportAll}>Export</Btn>}>
    <Tabs tabs={tabs} value={tab} onChange={setTab}/>
    {tab === 'usage' && <><Stats items={platform ? [{label: 'Documents', value: '2,730'}, {label: 'Pages', value: '67,100'}, {label: 'Storage', value: '42 GB'}] : [{label: 'Documents', value: '2,418'}, {label: 'Pages', value: '61,200'}, {label: 'Storage', value: '38 GB'}]}/>
      <Panel pad={false} title="This month" sub="Every figure can be traced to the records behind it. Sample figures are illustrative." right={<Btn small onClick={() => setRec(data[0])}>Show records <Mark n={2}/></Btn>}><DataTable columns={[{key: 't', label: 'Tenant', sortable: true}, {key: 'd', label: 'Documents', align: 'right'}, {key: 'p', label: 'Pages', align: 'right', hide: 'mobile'}, {key: 'o', label: 'Text recognition pages', align: 'right', hide: 'tablet'}, {key: 'a', label: 'AI tokens', align: 'right', hide: 'tablet'}, {key: 's', label: 'Storage', align: 'right', hide: 'tablet'}, {key: 'c', label: 'Calls', align: 'right', hide: 'mobile'}, {key: 'act', label: ''}]} rows={rows} cardTitle="t"/></Panel></>}
    {tab === 'statement' && <><Panel pad={false}><DataTable columns={[{key: 'm', label: 'Month'}, {key: 's', label: 'Status'}, {key: 'a', label: 'Amount', align: 'right'}, {key: 'act', label: ''}]} rows={stm} cardTitle="m"/></Panel><Note>An issued statement never changes. A correction appears as a separate adjustment.</Note></>}
    {tab === 'licence' && platform && <Panel title="On-premise licences" sub="Allowed features, allowed volume and expiry; checked without an internet connection"><Select label="Installation" value={lic} options={LICS.map(l => l[0])} onChange={setLic} style={{marginBottom: 12}}/>
      <KV cols={3} pairs={[['Expires', L[1]], ['Allowed features', L[2]], ['Allowed volume', L[3]]]}/><div style={{height: 12}}/>
      <Note tone="warn">After expiry, existing documents stay readable but nothing new is processed. A warning is shown well before expiry.</Note></Panel>}
    <Drawer open={!!rec} title={rec ? 'Records behind ' + rec[0] : ''} sub="This month, newest first" onClose={() => setRec(null)} footer={<Btn onClick={() => setRec(null)}>Close</Btn>}>
      {rec && <><DataTable columns={[{key: 'w', label: 'When', mono: true}, {key: 'k', label: 'Record'}, {key: 'n', label: 'Count', align: 'right'}]} rows={[['Today 10:31', 'Document uploaded', '1'], ['Today 09:55', 'Pages processed', '38'], ['Yesterday 17:20', 'Text recognition pages', '12'], ['Yesterday 11:05', 'AI tokens (thousand)', '210']].map((r, i) => ({key: i, w: r[0], k: r[1], n: r[2]}))} cardTitle="k" cardSub="w"/>
        <Note>Total this month: {rec[1]} documents, {rec[2]} pages. Sample records are illustrative.</Note></>}
    </Drawer>
  </AppShell>;
}
WFScreen('WF-16', Screen);
})();
