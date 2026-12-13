(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Stats, useWF} = window;
const {Field, Toggle} = window.WfShared;
const Bar = ({p, c}) => <div style={{height: 10, background: 'var(--wf-sunken)', border: '1px solid var(--wf-border)', minWidth: 80}}><div style={{width: p + '%', height: '100%', background: c || 'var(--wf-primary)'}}/></div>;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tab = state || 'cost';
  const cost = [['KCHSL (first tenant)', 'Structure', '1.9 M', '1,240'], ['KCHSL (first tenant)', 'Summarise', '0.6 M', '410'], ['Deepmindz Demo', 'Answer a question', '0.2 M', '95']].map((r, i) => ({key: i, t: r[0], f: r[1], tok: r[2], c: 'Rs ' + r[3]}));
  const sets = [['Bye-laws set (40 documents)', 'v7', '94%', '91%', 'Better'], ['Tender set (25 documents)', 'v3', '88%', '88%', 'Same']].map((r, i) => ({key: i, n: <b>{r[0]}</b>, v: r[1], a: r[2], b: r[3], r: <Pill tone={r[4] === 'Better' ? 'ok' : 'neutral'}>{r[4]}</Pill>}));
  const g = [['Today 10:12', 'KCHSL', 'Instruction hidden in text', 'Blocked, sent to review'], ['Today 09:03', 'KCHSL', 'Personal data masked', 'Masked before sending']].map((r, i) => ({key: i, w: r[0], t: r[1], a: r[2], d: r[3]}));
  return <AppShell title="AI Cost, Cache and Quality" subtitle="What the AI costs, what is reused and how good the answers are" active="WF-12" actions={<Btn icon="download">Export</Btn>}>
    <Tabs tabs={[{id: 'cost', label: 'Cost'}, {id: 'cache', label: 'Cache'}, {id: 'quality', label: 'Quality'}, {id: 'guardrails', label: 'Guardrails'}]} value={tab}/>
    {tab === 'cost' && <><Stats items={[{label: 'AI use this month', value: '2.7 M', unit: 'tokens'}, {label: 'Cost this month', value: 'Rs 1,745'}, {label: 'Answered from cache', value: '22%'}]}/>
      <Panel pad={false} title={<>By tenant and feature <Mark n={1}/></>} right={<Ask id="CQ-12"><Btn small>Price tables <Mark n={2} open/></Btn></Ask>}><DataTable columns={[{key: 't', label: 'Tenant'}, {key: 'f', label: 'Feature'}, {key: 'tok', label: 'Tokens', align: 'right', hide: 'mobile'}, {key: 'c', label: 'Cost', align: 'right'}]} rows={cost} cardTitle="t" cardSub="f"/></Panel></>}
    {tab === 'cache' && <Panel title={<>Reuse of earlier answers <Mark n={3}/></>} sub="An answer is reused only for the same instruction, model and input, and never across tenants"><Field label="Keep a reused answer for" value="30 days" select/><Toggle on label="Mark reused answers in cost and quality reports"/></Panel>}
    {tab === 'quality' && <Panel pad={false} title={<>Golden sets <Mark n={4}/></>} sub="Test documents with their correct answers" right={<Btn small>Run a set</Btn>}><DataTable columns={[{key: 'n', label: 'Set'}, {key: 'v', label: 'Prompt version', mono: true, hide: 'mobile'}, {key: 'a', label: 'Accuracy now', align: 'right'}, {key: 'b', label: 'Before', align: 'right', hide: 'mobile'}, {key: 'r', label: 'Result'}]} rows={sets} cardTitle="n"/></Panel>}
    {tab === 'guardrails' && <Panel pad={false} title={<>Guardrail actions <Mark n={5}/></>} sub="Each action is recorded and the document is flagged for a person"><DataTable columns={[{key: 'w', label: 'When'}, {key: 't', label: 'Tenant', hide: 'mobile'}, {key: 'a', label: 'What was found'}, {key: 'd', label: 'Action'}]} rows={g} cardTitle="a" cardSub="w"/></Panel>}
  </AppShell>;
}
WFScreen('WF-12', Screen);
})();
