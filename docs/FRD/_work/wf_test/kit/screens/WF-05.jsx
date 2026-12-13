(function () {
const {AppShell, Btn, Panel, KV, Pill, Note, Mark, Ask, Select, DataTable, useWF} = window;
const {Field, Toggle, Def} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const hist = [['Today 10:42', 'Imran (platform admin)', 'Largest file', '100 MB', '150 MB'], ['Yesterday', 'Imran (platform admin)', 'Retention period', 'Platform default', '7 years']].map((r, i) => ({key: i, when: r[0], who: r[1], what: r[2], old: r[3], now: r[4]}));
  return <AppShell title="Tenant Configuration" subtitle="Limits, modules, pipelines, AI models, retention and branding of one tenant" active="WF-05" crumbs="Tenants / KCHSL (first tenant)"
    actions={<><Btn>Change history</Btn><Btn variant="primary" icon="save">Save changes</Btn></>}>
    {state === 'history' ? <Panel title={<>Change history <Mark n={5}/></>} sub="Who changed what, when, with the old and new value" pad={false}>
      <DataTable columns={[{key: 'when', label: 'When'}, {key: 'who', label: 'Changed by'}, {key: 'what', label: 'Setting'}, {key: 'old', label: 'Old value'}, {key: 'now', label: 'New value'}]} rows={hist} cardTitle="what" cardSub="when"/></Panel> : <>
    <Note>A change applies to new work from the moment it is saved. Work already finished is not changed. Settings the tenant has not chosen show the platform default. <Mark n={3}/></Note>
    <div style={{display: 'grid', gridTemplateColumns: size === 'desktop' ? '1fr 1fr' : '1fr', gap: 16}}>
      <Panel title={<>Limits <Mark n={1}/></>} sub="Per tenant, within its plan">
        <Field label="Largest file" value="150 MB"/><Field label="Most pages in one file" value="1,000" hint={<Def/>}/><Field label="Most files in one batch" value="200"/></Panel>
      <Panel title={<>Enabled modules <Mark n={2}/></>}>
        <Toggle on label="Ingestion and upload"/><Toggle on label="Text recognition"/><Toggle on label="AI structuring"/><Toggle label="Semantic search" hint="Not on this plan"/><Toggle label="Redaction and signing"/></Panel>
      <Panel title="Pipelines and AI models"><Field label="Default pipeline" value="Extract and AI structure" select/><Field label="AI model set" value="Platform default" select/></Panel>
      <Panel title={<>Retention and branding <Mark n={4}/></>}><Field label="Retention period" value="7 years" select/><Field label="Product name shown to the tenant's users" value="KCHSL Documents"/><Field label="Logo" value="kchsl-logo.png"/></Panel></div>
    <Panel title={<>Who may change what <Mark n={6} open/></>} sub="Choose which settings the tenant administrator may change themselves"><Ask id="CQ-04"><div><Toggle on label="Limits within the plan"/><Toggle on label="Branding"/><Toggle label="Enabled modules"/><Toggle label="Retention period"/></div></Ask></Panel></>}
  </AppShell>;
}
WFScreen('WF-05', Screen);
})();
