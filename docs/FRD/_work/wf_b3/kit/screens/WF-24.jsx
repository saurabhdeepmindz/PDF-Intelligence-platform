(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, DataTable, FilterBar, Select, Input, Drawer, RowMenu, useWF, useStore, useRoute, parseRoute, WFGo, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const {DOCS, DOC_TYPES, DOC_STATUSES} = window.WfSeed;
const TONE = {Waiting: 'neutral', Processing: 'info', 'Needs review': 'warn', Published: 'ok', Failed: 'bad'};
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [route, go] = useRoute();
  const params = parseRoute(route).params;
  const [docs, setDocs] = useStore('docs', DOCS);
  const [bin, setBin] = useStore('bin', []);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState(params.status || (state === 'failed' ? 'Failed' : 'Any'));
  const [type, setType] = useState('Any');
  const [up, setUp] = useState(false);
  const [title, setTitle] = useState(''); const [dtype, setDtype] = useState('Bye-laws'); const [err, setErr] = useState('');
  const hi = React.useRef(takeFlash()).current;
  React.useEffect(() => { if (params.status) setStatus(params.status); }, [route]);
  const rows0 = docs.filter(d => (status === 'Any' || d.status === status) && (type === 'Any' || d.type === type) && (!q || (d.title + d.key).toLowerCase().includes(q.toLowerCase())));
  const rerun = d => { setDocs(docs.map(x => x.key === d.key ? {...x, status: 'Processing', note: 'Run again, step 1 of 6'} : x)); wfToast('ok', d.key + ' is being run again. The re-run is recorded in the audit trail.'); };
  const hold = d => { setDocs(docs.map(x => x.key === d.key ? {...x, hold: !x.hold} : x)); wfToast('ok', d.hold ? d.key + ' released from legal hold.' : d.key + ' is on legal hold. It cannot be removed by any route.'); };
  const del = async d => {
    if (d.hold) return wfToast('warn', d.key + ' is on legal hold and cannot be moved to the recycle bin. Release the hold first.');
    const ok = await wfConfirm({title: 'Move to the recycle bin?', body: d.title + ' leaves every list and search, and can be restored within the restore period.', ok: 'Move to recycle bin', danger: true});
    if (!ok) return;
    setDocs(docs.filter(x => x.key !== d.key)); setBin(bin.concat([{...d, deleted: 'Today'}])); wfToast('ok', d.key + ' moved to the recycle bin.');
  };
  const save = () => {
    if (!title.trim()) return setErr('Enter a title.');
    const key = 'D-' + (1043 + docs.length);
    setDocs([{key, title: title.trim(), type: dtype, status: 'Waiting', note: 'Waiting in the queue', hold: false}].concat(docs));
    flash(key); setUp(false); setTitle(''); setErr(''); setStatus('Any'); setType('Any'); wfToast('ok', key + ' uploaded. It is waiting to be processed.');
  };
  const rows = rows0.map(d => ({key: d.key, id: d.key, t: <b>{d.title}</b>, ty: d.type, s: <span><Pill tone={TONE[d.status]}>{d.status}</Pill>{d.hold && <Pill tone="warn" dot={false}>Hold</Pill>}</span>, n: d.note, sort: {t: d.title, s: d.status, id: d.key},
    act: <span style={{display: 'inline-flex', gap: 6}}>{d.status === 'Failed' ? <Btn small icon="refresh-cw" onClick={() => rerun(d)}>Re-run</Btn> : <Btn small onClick={() => WFGo('WF-28')}>Open</Btn>}
      <RowMenu items={[{label: d.hold ? 'Release legal hold' : 'Put on legal hold', icon: 'lock', onClick: () => hold(d)}, {label: 'Move to recycle bin', icon: 'trash-2', danger: true, onClick: () => del(d)}]}/></span>}));
  return <AppShell title="Documents" subtitle="Every document of your organisation, where it is in processing and what can be done with it" active="WF-24" actions={<Btn variant="primary" icon="upload" onClick={() => setUp(true)}>Upload documents</Btn>}>
    <FilterBar search="Search by title or number" query={q} onSearch={setQ} right={<Mark n={1}/>} count={(status !== 'Any' ? 1 : 0) + (type !== 'Any' ? 1 : 0)}
      filters={[{label: 'Status', value: status, options: ['Any'].concat(DOC_STATUSES), onChange: setStatus}, {label: 'Type', value: type, options: ['Any'].concat(DOC_TYPES), onChange: setType}]}/>
    <Panel pad={false}><DataTable pageSize={6} flash={hi} columns={[{key: 'id', label: 'No.', mono: true, sortable: true}, {key: 't', label: 'Title', sortable: true}, {key: 'ty', label: 'Type', hide: 'mobile'}, {key: 's', label: <>Status <Mark n={2}/></>, sortable: true}, {key: 'n', label: <>Where it is <Mark n={3}/></>, hide: 'tablet'}, {key: 'act', label: <>Action <Mark n={4}/></>}]}
      rows={rows} cardTitle="t" cardSub="id" empty="No documents match. Change the filters or search."/></Panel>
    <Ask id="CQ-21"><Note>More actions on a document: put on legal hold, move to the recycle bin (the menu at the end of each row). <Mark n={5} open/> Sample documents are illustrative.</Note></Ask>
    <Drawer open={up} title="Upload documents" sub="The file is checked, stored and queued for processing" onClose={() => setUp(false)} footer={<><Btn onClick={() => setUp(false)}>Cancel</Btn><Btn variant="primary" onClick={save}>Upload</Btn></>}>
      <Input label="Title" value={title} onChange={v => { setTitle(v); setErr(''); }} error={err} required placeholder="For example: Society bye-laws 2027"/>
      <Select label="Type" value={dtype} options={DOC_TYPES} onChange={setDtype}/>
      <Note>In the real console a file is chosen from the computer; here only the title and type are asked.</Note>
    </Drawer>
  </AppShell>;
}
WFScreen('WF-24', Screen);
})();
