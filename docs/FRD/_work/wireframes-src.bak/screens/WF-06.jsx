(function () {
const {AppShell, Btn, Panel, KV, Pill, Note, Mark, Ask, DataTable, useWF} = window;
const {Field, Radio, Modal} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const keys = [{key: 1, what: 'Encryption key', ref: 'kms-key-kchsl-01', st: <Pill tone="ok">Valid</Pill>, rot: '12 Nov 2026', act: <span style={{display: 'flex', gap: 6}}><Btn small>Test</Btn><Btn small>Withdraw</Btn></span>},
    {key: 2, what: 'AI provider key', ref: 'sk-••••••••3f9a', st: <Pill tone="ok">Valid</Pill>, rot: '02 Oct 2026', act: <span style={{display: 'flex', gap: 6}}><Btn small>Test</Btn><Btn small>Withdraw</Btn></span>}];
  const dlg = state === 'withdraw' ? <Modal title="Withdraw the encryption key?" actions={<><Btn>Cancel</Btn><Btn variant="primary" style={{background: 'var(--wf-bad)'}}>Withdraw key</Btn></>}>
    <Note tone="bad">Stored documents, results and search data protected by this key cannot be read until a key is supplied again. New uploads will be refused. <Mark n={5}/></Note></Modal> : null;
  return <div style={{position: 'relative'}}><AppShell title="Isolation, Keys and Region" subtitle="How the tenant is kept apart, which keys protect it and where its data stays" active="WF-06" crumbs="Tenants / KCHSL (first tenant)">
    <Panel title={<>Isolation tier <Mark n={1}/></>} sub="Chosen when the tenant is created; every feature behaves the same in every tier" right={<Btn small>Plan a move to another tier</Btn>}>
      <div style={{display: 'flex', gap: 12, flexWrap: 'wrap'}}><Radio on title="Shared" text="Own records inside shared stores; the lowest cost."/><Radio title="Dedicated database" text="Own database; shared processing."/><Radio title="Fully dedicated" text="Own deployment of the whole platform."/></div></Panel>
    <Panel title={<>Keys <Mark n={2}/></>} sub="Supplied by the tenant; shown only in masked form and never written to logs" pad={false} right={<Btn small icon="plus">Add key</Btn>}>
      <DataTable columns={[{key: 'what', label: 'Key'}, {key: 'ref', label: 'Reference', mono: true, hide: 'mobile'}, {key: 'st', label: 'Status'}, {key: 'rot', label: 'Last rotated', hide: 'tablet'}, {key: 'act', label: <Mark n={3}/>}]} rows={keys} cardTitle="what" cardSub="ref"/></Panel>
    <Panel title={<>Data region <Mark n={4} open/></>} sub="Storage, processing and AI services outside this location are refused">
      <div style={{display: 'grid', gridTemplateColumns: size === 'mobile' ? '1fr' : '1fr 1fr 1fr', gap: 14}}>
        <Ask id="CQ-05"><Field label="Region" value="India (Mumbai)" select/></Ask><Field label="Applies to" value="Data, processing and AI services" select/><Field label="Where the data sits now" value="Mumbai, 3 stores"/></div>
      <Note>Changing the region is a controlled operation and is recorded in the audit trail.</Note></Panel>
  </AppShell>{dlg}</div>;
}
WFScreen('WF-06', Screen);
})();
