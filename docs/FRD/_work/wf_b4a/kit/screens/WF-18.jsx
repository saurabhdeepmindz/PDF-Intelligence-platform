(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, DataTable, FilterBar, Drawer, KV, useWF, useStore, wfToast} = window;
const {useState} = React;
const BASE = [['Today 10:42', 'Imran', 'Changed a limit', 'Largest file 100 MB to 150 MB', 'Done', 'KCHSL'], ['Today 10:31', 'Portal - production', 'Uploaded a document', 'D-1042', 'Done', 'KCHSL'], ['Today 09:55', 'Sunita', 'Published a document', 'D-0990 v2', 'Done', 'KCHSL'], ['Today 09:12', 'Unknown', 'Tried to reach another tenant', 'tnt_90d4c3', 'Refused', 'Deepmindz Demo']]
  .map(r => ({w: r[0], who: r[1], a: r[2], i: r[3], r: r[4], t: r[5]}));
const nowT = () => { const d = new Date(); return 'Today ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function Screen({wf, role}) {
  const {size, state} = useWF();
  const platform = role === 'A3';
  const [added, setAdded] = useStore('auditNew', []);   // rows written by the other screens
  const [q, setQ] = useState(''); const [who, setWho] = useState('Any'); const [act, setAct] = useState('Any');
  const [res, setRes] = useState(state === 'filtered' ? 'Refused' : 'Any'); const [from, setFrom] = useState('1 Dec 2026');
  const [sel, setSel] = useState(null);
  // a tenant administrator sees only their own organisation; rows written by platform screens are platform-level
  const all = added.concat(BASE).filter(r => platform || r.t === 'KCHSL');
  const uniq = k => ['Any'].concat(Array.from(new Set(all.map(r => r[k]))));
  const rec = all.filter(r => (who === 'Any' || r.who === who) && (act === 'Any' || r.a === act) && (res === 'Any' || r.r === res) && (!q || (r.who + r.a + r.i + r.t).toLowerCase().includes(q.toLowerCase())));
  const rows = rec.map((r, i) => ({key: r.w + r.a + r.i + i, w: r.w, who: r.who, a: <b>{r.a}</b>, i: r.i, r: <Pill tone={r.r === 'Done' ? 'ok' : 'bad'}>{r.r}</Pill>, t: r.t, act: <Btn small onClick={() => setSel(r)}>View</Btn>, sort: {who: r.who}}));
  const exportIt = () => {
    setAdded([{w: nowT(), who: platform ? 'Platform administrator' : 'Meera', a: 'Exported the audit trail', i: rec.length + ' records', r: 'Done', t: platform ? 'Platform' : 'KCHSL'}].concat(added));
    wfToast('info', rec.length + ' records would be downloaded as a spreadsheet, as filtered. The export is itself recorded here.');
  };
  const clear = () => { setQ(''); setWho('Any'); setAct('Any'); setRes('Any'); setFrom('1 Dec 2026'); };
  const nf = (who !== 'Any') + (act !== 'Any') + (res !== 'Any');
  return <AppShell title="Audit Trail" subtitle={platform ? 'Who did what and when, for every tenant' : "Who did what and when in your organisation"} active="WF-18" actions={<Ask id="CQ-15"><Btn icon="download" onClick={exportIt}>Export <Mark n={5} open/></Btn></Ask>}>
    <Note icon="lock">Records cannot be changed or deleted by anyone, including administrators. There is no edit or delete action on this screen. <Mark n={1}/></Note>
    <FilterBar search="Search the records" query={q} onSearch={setQ} count={nf} right={<><Btn small onClick={clear}>Clear filters</Btn><Mark n={2}/></>}
      filters={[{label: 'Person or application', value: who, options: uniq('who'), onChange: setWho}, {label: 'Action', value: act, options: uniq('a'), onChange: setAct}, {label: 'Result', value: res, options: ['Any', 'Done', 'Refused'], onChange: setRes}, {label: 'From', value: from, options: ['1 Dec 2026', 'Today'], onChange: setFrom}]}/>
    <Panel pad={false}><DataTable pageSize={8} columns={[{key: 'w', label: 'When', mono: true}, {key: 'who', label: <>Who <Mark n={3}/></>, sortable: true}, {key: 'a', label: 'Action'}, {key: 'i', label: 'Item', hide: 'mobile'}, {key: 'r', label: 'Result'}].concat(platform ? [{key: 't', label: <>Tenant <Mark n={4}/></>, hide: 'tablet'}] : []).concat([{key: 'act', label: ''}])} rows={rows} cardTitle="a" cardSub="w" empty="No records match. Change the filters."/></Panel>
    <Note>Records written by actions on the other console screens appear here as you use them. Sample records are illustrative.</Note>
    <Drawer open={!!sel} title="Audit record" sub="Read only" onClose={() => setSel(null)} footer={<Btn onClick={() => setSel(null)}>Close</Btn>}>
      {sel && <><KV cols={1} pairs={[['When', sel.w, true], ['Who', sel.who], ['Action', sel.a], ['Item', sel.i], ['Result', sel.r], ['Tenant', sel.t]]}/><div style={{height: 12}}/><Note icon="lock">This record cannot be edited or deleted.</Note></>}
    </Drawer>
  </AppShell>;
}
WFScreen('WF-18', Screen);
})();
