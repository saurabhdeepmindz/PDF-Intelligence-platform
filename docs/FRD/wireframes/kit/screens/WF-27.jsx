(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Select, RowMenu, useWF, useStore, WFGo, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const {DOCS} = window.WfSeed;
const KEEP = ['1 year', '3 years', '5 years', '7 years', '10 years'];
const RESTORE = ['7 days', '14 days', '30 days', '60 days'];
const BIN_SEED = [{key: 'D-1030', title: 'Draft notice', type: 'Circular', status: 'Failed', note: 'Removed by an administrator', hold: false, deleted: 'Deleted 2 Dec', left: 28}, {key: 'D-0999', title: 'Old register', type: 'Register', status: 'Published', note: 'Version 1', hold: false, deleted: 'Deleted 20 Nov', left: 16}];
const TODAY = new Date(2026, 11, 10);
// The removal date of a sample document is worked out from its number (illustrative: the real date comes from its retention clock).
const offset = d => (parseInt(d.key.replace(/\D/g, ''), 10) * 7) % 60;
const dateOf = d => { const x = new Date(TODAY); x.setDate(x.getDate() + offset(d)); return x.toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'}); };
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tab, setTab] = useState(state === 'bin' ? 'bin' : state === 'due' ? 'due' : 'policy');
  const [docs, setDocs] = useStore('docs', DOCS);
  const [bin, setBin] = useStore('bin', BIN_SEED);
  const [pol, setPol] = useStore('retention', {keep: '7 years', restore: '30 days'});
  const [draft, setDraft] = useState(pol);
  const hi = React.useRef(takeFlash()).current;
  const dirty = draft.keep !== pol.keep || draft.restore !== pol.restore;
  const savePol = async () => {
    if (parseInt(draft.keep) < parseInt(pol.keep)) { const ok = await wfConfirm({title: 'Shorten the retention period?', body: 'Documents older than ' + draft.keep + ' will be listed as due to be removed. Documents on hold stay.', ok: 'Shorten', danger: true}); if (!ok) return; }
    setPol(draft); wfToast('ok', 'Retention policy saved. The change is recorded in the audit trail.');
  };
  const hold = d => { setDocs(docs.map(x => x.key === d.key ? {...x, hold: !x.hold} : x)); flash(d.key); wfToast('ok', d.hold ? d.key + ' released from legal hold. It follows the retention period again.' : d.key + ' is on legal hold. It will not be removed by any route.'); };
  const restore = d => { const {deleted, left, ...doc} = d; setBin(bin.filter(x => x.key !== d.key)); setDocs([doc].concat(docs)); flash(d.key); wfToast('ok', d.key + ' restored. It is back in Documents.'); };
  const purge = async d => {
    if (d.hold) return wfToast('warn', d.key + ' is on legal hold and cannot be removed for good. Release the hold first.');
    if (!(await wfConfirm({title: 'Remove for good?', body: d.title + ' will be erased and cannot be restored.', ok: 'Remove for good', danger: true}))) return;
    setBin(bin.filter(x => x.key !== d.key)); wfToast('ok', d.key + ' was removed for good. The removal is recorded in the audit trail.');
  };
  const dueList = docs.filter(d => offset(d) <= 30).sort((a, b) => offset(a) - offset(b));
  const due = dueList.map(d => ({key: d.key, id: d.key, t: <b>{d.title}</b>, d: dateOf(d), h: d.hold ? <Pill tone="warn">Legal hold</Pill> : '', sort: {id: d.key}, act: <Btn small onClick={() => hold(d)}>{d.hold ? 'Release hold' : 'Put on hold'}</Btn>}));
  const b = bin.map(d => ({key: d.key, id: d.key, t: <b>{d.title}</b>, d: d.deleted || 'Deleted today', l: (d.left != null ? d.left : parseInt(pol.restore)) + ' days left', sort: {id: d.key},
    act: <span style={{display: 'inline-flex', gap: 6}}><Btn small icon="rotate-ccw" onClick={() => restore(d)}>Restore</Btn><RowMenu items={[{label: 'Remove for good', icon: 'trash-2', danger: true, onClick: () => purge(d)}]}/></span>}));
  return <AppShell title="Retention and Recycle Bin" subtitle="How long documents are kept, what is about to be removed and what can be brought back" active="WF-27" actions={tab === 'policy' ? <Btn variant="primary" onClick={savePol} disabled={!dirty}>Save policy</Btn> : <Btn onClick={() => WFGo('WF-24')}>Open documents</Btn>}>
    <Tabs tabs={[{id: 'policy', label: 'Retention policy', mark: <Mark n={1}/>}, {id: 'due', label: 'Due to be removed', count: dueList.length, mark: <Mark n={2}/>}, {id: 'bin', label: 'Recycle bin', count: bin.length, mark: <Mark n={4}/>}]} value={tab} onChange={setTab}/>
    {tab === 'policy' && <Panel title="Retention policy" sub="Documents are removed automatically when this period ends"><Ask id="CQ-24"><div style={{display: 'grid', gap: 12, maxWidth: 360}}><Select label="Keep documents for" value={draft.keep} options={KEEP} onChange={v => setDraft({...draft, keep: v})}/><Select label="Restore period in the recycle bin" value={draft.restore} options={RESTORE} onChange={v => setDraft({...draft, restore: v})}/></div></Ask>
      <div style={{marginTop: 12}}><Btn variant="primary" onClick={savePol} disabled={!dirty}>Save policy</Btn>{dirty && <span style={{marginLeft: 10, fontSize: 13, color: 'var(--wf-muted)'}}>Not saved yet</span>}</div>
      <Note>A document on legal hold is never removed, by any route. Every removal and every hold is recorded in the audit trail. <Mark n={5}/></Note></Panel>}
    {tab === 'due' && <Panel pad={false} title="Due in the next 30 days" sub="Review before the date; put a document on hold to keep it"><DataTable flash={hi} columns={[{key: 'id', label: 'No.', mono: true, sortable: true}, {key: 't', label: 'Title'}, {key: 'd', label: 'Removed on'}, {key: 'h', label: <>Hold <Mark n={3}/></>}, {key: 'act', label: ''}]} rows={due} cardTitle="t" cardSub="d" empty="Nothing is due to be removed in the next 30 days."/></Panel>}
    {tab === 'bin' && <><Panel pad={false}><DataTable flash={hi} columns={[{key: 'id', label: 'No.', mono: true, sortable: true}, {key: 't', label: 'Title'}, {key: 'd', label: 'Deleted'}, {key: 'l', label: 'Can be restored for', hide: 'mobile'}, {key: 'act', label: ''}]} rows={b} cardTitle="t" cardSub="d" empty="The recycle bin is empty."/></Panel><Note>Documents in the bin do not appear in lists or searches. A document on legal hold cannot be removed for good.</Note></>}
  </AppShell>;
}
WFScreen('WF-27', Screen);
})();
