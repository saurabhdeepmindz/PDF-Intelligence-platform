(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, DataTable, FilterBar, Stats, Select, Input, TextArea, Drawer, RowMenu, useWF, useStore, useRoute, parseRoute, wfToast, flash, takeFlash} = window;
const {useState} = React;
const {USERS} = window.WfSeed;
const TS = {brand: {name: 'KCHSL Document Portal', logo: 'kchsl-logo.png', color: '#00646B'}, limits: {file: '100', pages: '500', batch: '50'},
  types: [{key: 'ty1', name: 'Suggestion', on: true}, {key: 'ty2', name: 'Question', on: true}, {key: 'ty3', name: 'Concern', on: true}, {key: 'ty4', name: 'General Comment', on: true}, {key: 'ty5', name: 'Query', on: false}],
  statuses: [{key: 'st1', name: 'Pending', note: 'First status'}, {key: 'st2', name: 'Reviewed', note: ''}, {key: 'st3', name: 'Resolved', note: 'Closes the item'}]};
const TODAY = new Date(2026, 11, 10);
const iso = n => { const d = new Date(TODAY); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const SECS = [{key: 's1', doc: 'Bye-laws 2026', sec: '4. Voting rights'}, {key: 's2', doc: 'Bye-laws 2026', sec: '2. Membership'}, {key: 's3', doc: 'Audit report FY25', sec: 'Summary'}];
const WHO = ['Rahul', 'Meena', 'Anil', 'Priya', 'Farah', 'Kiran', 'Sanjay', 'Divya', 'Nikhil'];
const TY = ['Concern', 'Question', 'Suggestion', 'General Comment'];
const MSG = ['The quorum figure looks different from the last version', 'Does this apply to tenants as well?', 'Please explain the notice period', 'The heading numbers do not match the contents page', 'Can the voting age be stated clearly?', 'Is a proxy vote allowed?', 'The table is cut off on a phone', 'Please add an example', 'The date format is inconsistent'];
const SEED = (() => { const out = []; const cnt = {s1: 9, s2: 5, s3: 2}; let n = 0;
  SECS.forEach(s => { for (let i = 0; i < cnt[s.key]; i++, n++) out.push({key: 'F-' + (200 + n), sec: s.key, type: TY[(n * 3 + (n ? 1 : 0)) % 4], from: WHO[n % 9], text: MSG[n % 9], status: n === 0 ? 'Pending' : n === 1 ? 'Reviewed' : (n % 16 < 10 ? 'Pending' : 'Reviewed'), owner: '', due: n === 4 ? iso(-3) : n === 7 ? iso(-1) : '', ago: n * 2, replies: []}); });
  out[0].type = 'Concern'; out[1].type = 'Question'; out[4].owner = 'Imran Qureshi'; out[7].owner = 'Meera Shah'; out[4].status = 'Pending'; out[7].status = 'Pending'; return out; })();
const AGO = {'Any': 999, 'Last 7 days': 7, 'Last 30 days': 30};
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [route, go] = useRoute();
  const pr = parseRoute(route);
  const secKey = pr.view === 'view' ? pr.code : (state === 'items' && !route ? 's1' : '');
  const [items, setItems] = useStore('feedback', SEED);
  const [ts] = useStore('tenantSettings', TS);
  const types = ts.types.filter(t => t.on).map(t => t.name);
  const statuses = ts.statuses.map(s => s.name);
  const [q, setQ] = useState(''); const [fs, setFs] = useState('Any'); const [ft, setFt] = useState('Any'); const [fp, setFp] = useState('Any'); const [fd, setFd] = useState('Any'); const [late, setLate] = useState(false);
  const hi = React.useRef(takeFlash()).current;
  const [rep, setRep] = useState(null); const [txt, setTxt] = useState(''); const [rs, setRs] = useState(''); const [terr, setTerr] = useState('');
  const [asg, setAsg] = useState(null); const [ao, setAo] = useState(''); const [ad, setAd] = useState(''); const [aerr, setAerr] = useState({});
  const isLate = x => x.due && x.due < iso(0) && x.status !== 'Resolved';
  const match = x => (fs === 'Any' || x.status === fs) && (ft === 'Any' || x.type === ft) && (fp === 'Any' || x.from === fp) && x.ago <= AGO[fd === 'Any' ? 'Any' : fd] && (!late || isLate(x)) && (!q || (x.text + x.from + x.key).toLowerCase().includes(q.toLowerCase()));
  const shown = items.filter(match);
  const upd = (key, patch) => setItems(items.map(x => x.key === key ? {...x, ...patch} : x));
  const sendReply = () => {
    if (!txt.trim()) return setTerr('Write a reply.');
    upd(rep.key, {status: rs, replies: rep.replies.concat([txt.trim()])}); flash(rep.key); setRep(null); setTxt(''); wfToast('ok', 'Reply sent to ' + rep.from + (rs !== rep.status ? '. Status is now ' + rs + '.' : '.') + ' It is recorded with who and when.');
  };
  const saveAsg = () => {
    const e = {}; if (!ao) e.o = 'Choose an owner.'; if (!ad) e.d = 'Choose a due date.'; else if (ad < iso(0)) e.d = 'The due date cannot be in the past.';
    setAerr(e); if (Object.keys(e).length) return;
    upd(asg.key, {owner: ao, due: ad}); flash(asg.key); setAsg(null); wfToast('ok', ao + ' now owns ' + asg.key + ', due ' + ad + '. They are told by notification.');
  };
  const setStatus = (x, s) => { upd(x.key, {status: s}); flash(x.key); wfToast('ok', x.key + ' is now ' + s + '. The change keeps who and when.'); };
  const exportIt = () => wfToast('info', shown.length + ' feedback item' + (shown.length === 1 ? '' : 's') + ' (with the filters applied) would be downloaded as a spreadsheet.');
  const open = items.filter(x => x.status !== 'Resolved'); const clear = () => { setFs('Any'); setFt('Any'); setFp('Any'); setFd('Any'); setLate(false); setQ(''); };
  const nf = (fs !== 'Any') + (ft !== 'Any') + (fp !== 'Any') + (fd !== 'Any') + late;
  const people = ['Any'].concat(Array.from(new Set(items.map(x => x.from))));
  const rowsOf = list => list.map(x => ({key: x.key, ty: x.type, u: x.from, m: <span>{x.text}{x.owner && <span style={{display: 'block', fontSize: 12.5, color: isLate(x) ? 'var(--wf-bad)' : 'var(--wf-muted)'}}>Owner {x.owner}{x.due ? ', due ' + x.due : ''}{isLate(x) ? ' (past due)' : ''}</span>}</span>, s: <Pill tone={x.status === 'Pending' ? 'warn' : x.status === 'Resolved' ? 'ok' : 'info'}>{x.status}</Pill>, sort: {ty: x.type, u: x.from, s: x.status},
    act: <span style={{display: 'inline-flex', gap: 6}}><Btn small onClick={() => { setRep(x); setTxt(''); setTerr(''); setRs(x.status); }}>Reply</Btn><RowMenu items={statuses.filter(s => s !== x.status).map(s => ({label: 'Mark as ' + s, icon: 'check', onClick: () => setStatus(x, s)})).concat([{label: 'Assign an owner', icon: 'user-plus', onClick: () => { setAsg(x); setAo(x.owner); setAd(x.due); setAerr({}); }}])}/></span>}));
  const sec = SECS.map(s => ({...s, n: shown.filter(x => x.sec === s.key).length})).filter(s => s.n > 0).map(s => ({key: s.key, d: <b>{s.doc}</b>, s: s.sec, c: <b>{s.n}</b>, sort: {d: s.doc, c: s.n}, act: <Btn small onClick={() => go('view/' + s.key)}>Open</Btn>}));
  const cur = SECS.find(s => s.key === secKey);
  return <AppShell title="Feedback Console" subtitle="Feedback from readers, grouped by document and section" active="WF-25" actions={<Ask id="CQ-22"><Btn icon="download" onClick={exportIt}>Export</Btn></Ask>}>
    <Stats items={[{label: 'Open', value: String(open.length), onClick: () => { clear(); }, hint: 'Show everything'}, {label: 'Pending', value: String(items.filter(x => x.status === 'Pending').length), tone: 'warn', onClick: () => { clear(); setFs('Pending'); }, hint: 'Show pending'}, {label: 'Past due date', value: String(items.filter(isLate).length), tone: 'bad', mark: <Mark n={4} open/>, onClick: () => { clear(); setLate(true); }, hint: 'Show past due'}]}/>
    <FilterBar search="Search the feedback" query={q} onSearch={setQ} right={<Mark n={2}/>} count={nf}
      filters={[{label: 'Status', value: fs, options: ['Any'].concat(statuses), onChange: setFs}, {label: 'Type', value: ft, options: ['Any'].concat(types), onChange: setFt}, {label: 'Person', value: fp, options: people, onChange: setFp}, {label: 'Date', value: fd, options: ['Any', 'Last 7 days', 'Last 30 days'], onChange: setFd}]}/>
    {late && <Note>Showing only items past their due date. <Btn small onClick={() => setLate(false)}>Show all</Btn></Note>}
    {cur ? <Panel pad={false} title={cur.doc + ', ' + cur.sec} sub="Feedback in this section, oldest first" right={<Btn small icon="arrow-left" onClick={() => go('')}>All sections</Btn>}><DataTable flash={hi} pageSize={6} columns={[{key: 'ty', label: 'Type', sortable: true}, {key: 'u', label: 'From', sortable: true}, {key: 'm', label: 'Feedback', hide: 'mobile'}, {key: 's', label: <>Status <Mark n={3}/></>, sortable: true}, {key: 'act', label: ''}]} rows={rowsOf(shown.filter(x => x.sec === cur.key).sort((a, b) => b.ago - a.ago))} cardTitle="m" empty="No feedback matches the filters."/></Panel> :
    <Panel pad={false} title={<>By document and section <Mark n={1}/></>} sub="Busy sections stand out"><DataTable columns={[{key: 'd', label: 'Document', sortable: true}, {key: 's', label: 'Section'}, {key: 'c', label: 'Items', align: 'right', sortable: true}, {key: 'act', label: ''}]} rows={sec} cardTitle="d" cardSub="s" empty="No feedback matches the filters."/></Panel>}
    <Note>Only the feedback of your own organisation is shown. Authors of anonymous feedback stay hidden. <Mark n={5}/></Note>
    <Drawer open={!!rep} title={rep ? 'Reply to ' + rep.from : ''} sub={rep ? rep.type + ', ' + rep.key : ''} onClose={() => setRep(null)} footer={<><Btn onClick={() => setRep(null)}>Cancel</Btn><Btn variant="primary" onClick={sendReply}>Send reply</Btn></>}>
      {rep && <><div style={{background: 'var(--wf-sunken)', padding: 12, fontSize: 14, marginBottom: 12}}>{rep.text}</div>
        {rep.replies.map((r, i) => <div key={i} style={{fontSize: 13.5, padding: '6px 0', borderBottom: '1px solid var(--wf-border-soft)'}}><b>You:</b> {r}</div>)}
        <TextArea label="Your reply" value={txt} onChange={v => { setTxt(v); setTerr(''); }} required style={{marginTop: 10}}/>{terr && <div style={{color: 'var(--wf-bad)', fontSize: 12.5}}>{terr}</div>}
        <Select label="Status after the reply" value={rs} options={statuses} onChange={setRs} style={{marginTop: 12}}/></>}</Drawer>
    <Drawer open={!!asg} title="Assign an owner" sub={asg ? asg.key + ': ' + asg.text : ''} onClose={() => setAsg(null)} footer={<><Btn onClick={() => setAsg(null)}>Cancel</Btn><Btn variant="primary" onClick={saveAsg}>Assign</Btn></>}>
      <Select label="Owner" value={ao} options={USERS.map(u => u.name)} onChange={v => { setAo(v); setAerr({...aerr, o: ''}); }} placeholder="Choose a person"/>{aerr.o && <div style={{color: 'var(--wf-bad)', fontSize: 12.5}}>{aerr.o}</div>}
      <Input label="Due date" type="date" value={ad} onChange={v => { setAd(v); setAerr({...aerr, d: ''}); }} error={aerr.d} required style={{marginTop: 12}}/></Drawer>
  </AppShell>;
}
WFScreen('WF-25', Screen);
})();
