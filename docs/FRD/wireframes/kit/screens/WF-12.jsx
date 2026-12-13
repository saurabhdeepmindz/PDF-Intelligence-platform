(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Stats, FilterBar, Select, Toggle, Drawer, useWF, useStore, WFGo, wfToast, flash, takeFlash} = window;
const {useState} = React;
const COST = [['KCHSL (first tenant)', 'Structure', 1.9, 1240], ['KCHSL (first tenant)', 'Summarise', 0.6, 410], ['Deepmindz Demo', 'Answer a question', 0.2, 95]];
const SETS = [{key: 's1', n: 'Bye-laws set (40 documents)', v: 'v7', a: 94, b: 91}, {key: 's2', n: 'Tender set (25 documents)', v: 'v3', a: 88, b: 88}];
const GUARD = [['Today 10:12', 'KCHSL', 'Instruction hidden in text', 'Blocked, sent to review'], ['Today 09:03', 'KCHSL', 'Personal data masked', 'Masked before sending']];
const PRICES = [['Provider A (cloud)', 'Rs 650'], ['Provider B (cloud)', 'Rs 420'], ['Local model set', 'Rs 0 (own hardware)']];
const result = s => s.a > s.b ? 'Better' : s.a < s.b ? 'Worse' : 'Same';
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tab, setTab] = useState(['cost', 'cache', 'quality', 'guardrails'].includes(state) ? state : 'cost');
  const [tenant, setTenant] = useState('All tenants');
  const [sets, setSets] = useStore('goldens', SETS);
  const [keep, setKeep] = useState('30 days'); const [mark, setMark] = useState(true); const [saved, setSaved] = useState({keep: '30 days', mark: true});
  const [runner, setRunner] = useState(false); const [rs, setRs] = useState('s1');
  const [prices, setPrices] = useState(false);
  const hi = React.useRef(takeFlash()).current;
  const cost = COST.filter(r => tenant === 'All tenants' || r[0].startsWith(tenant)).map((r, i) => ({key: r[0] + r[1], t: r[0], f: r[1], tok: r[2].toFixed(1) + ' M', c: 'Rs ' + r[3].toLocaleString('en-IN'), sort: {t: r[0], f: r[1], c: r[3]}}));
  const tot = COST.filter(r => tenant === 'All tenants' || r[0].startsWith(tenant));
  const run = () => {
    const s = sets.find(x => x.key === rs); const na = Math.min(99, s.a + (s.v === 'v3' ? 2 : 1));
    setSets(sets.map(x => x.key === rs ? {...x, b: x.a, a: na} : x)); flash(rs); setRunner(false); wfToast('ok', s.n + ' was run with prompt ' + s.v + '. Accuracy is now ' + na + '% (was ' + s.a + '%).');
  };
  const sRows = sets.map(r => ({key: r.key, n: <b>{r.n}</b>, v: r.v, a: r.a + '%', b: r.b + '%', r: <Pill tone={result(r) === 'Better' ? 'ok' : result(r) === 'Worse' ? 'bad' : 'neutral'}>{result(r)}</Pill>,
    act: <Btn small onClick={() => { setRs(r.key); run2(r); }}>Run</Btn>}));
  function run2(r) { setRs(r.key); const na = Math.min(99, r.a + 1); setSets(sets.map(x => x.key === r.key ? {...x, b: x.a, a: na} : x)); flash(r.key); wfToast('ok', r.n + ' was run. Accuracy is now ' + na + '%.'); }
  const g = GUARD.map((r, i) => ({key: i, w: r[0], t: r[1], a: r[2], d: r[3], act: <Btn small onClick={() => WFGo('WF-18')}>Audit trail</Btn>}));
  const dirty = keep !== saved.keep || mark !== saved.mark;
  return <AppShell title="AI Cost, Cache and Quality" subtitle="What the AI costs, what is reused and how good the answers are" active="WF-12" actions={<Btn icon="download" onClick={() => wfToast('info', 'The ' + tab + ' report would be downloaded as a spreadsheet.')}>Export</Btn>}>
    <Tabs tabs={[{id: 'cost', label: 'Cost'}, {id: 'cache', label: 'Cache'}, {id: 'quality', label: 'Quality'}, {id: 'guardrails', label: 'Guardrails'}]} value={tab} onChange={setTab}/>
    {tab === 'cost' && <><Stats items={[{label: 'AI use this month', value: tot.reduce((a, r) => a + r[2], 0).toFixed(1), unit: 'M tokens'}, {label: 'Cost this month', value: 'Rs ' + tot.reduce((a, r) => a + r[3], 0).toLocaleString('en-IN')}, {label: 'Answered from cache', value: '22%', onClick: () => setTab('cache'), hint: 'Cache settings'}]}/>
      <FilterBar filters={[{label: 'Tenant', value: tenant, options: ['All tenants', 'KCHSL', 'Deepmindz Demo'], onChange: setTenant}]} right={<Btn small onClick={() => WFGo('WF-16')}>Usage and billing</Btn>}/>
      <Panel pad={false} title={<>By tenant and feature <Mark n={1}/></>} right={<Ask id="CQ-12"><Btn small onClick={() => setPrices(true)}>Price tables <Mark n={2} open/></Btn></Ask>}><DataTable columns={[{key: 't', label: 'Tenant', sortable: true}, {key: 'f', label: 'Feature', sortable: true}, {key: 'tok', label: 'Tokens', align: 'right', hide: 'mobile'}, {key: 'c', label: 'Cost', align: 'right', sortable: true}]} rows={cost} cardTitle="t" cardSub="f" empty="No usage for this tenant."/></Panel></>}
    {tab === 'cache' && <Panel title={<>Reuse of earlier answers <Mark n={3}/></>} sub="An answer is reused only for the same instruction, model and input, and never across tenants" right={<>{dirty && <Pill tone="warn">Unsaved changes</Pill>}<Btn small variant="primary" onClick={() => { setSaved({keep, mark}); wfToast('ok', 'Cache settings saved. Reused answers are kept for ' + keep + '.'); }}>Save</Btn></>}>
      <Select label="Keep a reused answer for" value={keep} options={['7 days', '14 days', '30 days', '90 days']} onChange={setKeep}/><div style={{height: 10}}/>
      <Toggle on={mark} onChange={setMark} label="Mark reused answers in cost and quality reports"/></Panel>}
    {tab === 'quality' && <Panel pad={false} title={<>Golden sets <Mark n={4}/></>} sub="Test documents with their correct answers" right={<Btn small onClick={() => setRunner(true)}>Run a set</Btn>}><DataTable flash={hi} columns={[{key: 'n', label: 'Set'}, {key: 'v', label: 'Prompt version', mono: true, hide: 'mobile'}, {key: 'a', label: 'Accuracy now', align: 'right'}, {key: 'b', label: 'Before', align: 'right', hide: 'mobile'}, {key: 'r', label: 'Result'}, {key: 'act', label: ''}]} rows={sRows} cardTitle="n"/></Panel>}
    {tab === 'guardrails' && <Panel pad={false} title={<>Guardrail actions <Mark n={5}/></>} sub="Each action is recorded and the document is flagged for a person"><DataTable columns={[{key: 'w', label: 'When'}, {key: 't', label: 'Tenant', hide: 'mobile'}, {key: 'a', label: 'What was found'}, {key: 'd', label: 'Action'}, {key: 'act', label: ''}]} rows={g} cardTitle="a" cardSub="w"/></Panel>}
    <Drawer open={runner} title="Run a golden set" sub="The set is run with its current prompt version and the accuracy is compared with before" onClose={() => setRunner(false)} footer={<><Btn onClick={() => setRunner(false)}>Cancel</Btn><Btn variant="primary" onClick={run}>Run now</Btn></>}>
      <Select label="Set" value={rs} options={sets.map(s => ({value: s.key, label: s.n}))} onChange={setRs}/></Drawer>
    <Drawer open={prices} title="Price tables" onClose={() => setPrices(false)} footer={<Btn onClick={() => setPrices(false)}>Close</Btn>}>
      <Note>Proposal: how the platform keeps the price per million tokens is an open question; these figures are illustrative.</Note>
      <DataTable columns={[{key: 'p', label: 'Provider'}, {key: 'c', label: 'Price per million tokens', align: 'right'}]} rows={PRICES.map((r, i) => ({key: i, p: r[0], c: r[1]}))} cardTitle="p"/></Drawer>
  </AppShell>;
}
WFScreen('WF-12', Screen);
})();
