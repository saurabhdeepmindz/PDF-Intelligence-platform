(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, KV, Check, useWF} = window;
const {Field, Modal} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tab = state === 'sso' ? 'sso' : 'keys';
  const platform = role === 'A3';
  const keys = [['Portal - production', 'Access key', 'Upload, status, results', '31 Dec 2027', 'Today 09:40', 'Active'], ['Portal - testing', 'Access key', 'All operations', 'No expiry', '3 days ago', 'Active'], ['Reporting tool', 'OAuth client', 'Results (read only)', '30 Jun 2027', 'Never', 'Cancelled']]
    .map((k, i) => ({key: i, name: <b>{k[0]}</b>, type: k[1], ops: k[2], exp: k[3], last: k[4], st: <Pill tone={k[5] === 'Active' ? 'ok' : 'neutral'}>{k[5]}</Pill>, act: k[5] === 'Active' ? <Btn small>Cancel key</Btn> : ''}));
  const dlg = state === 'create' ? <Modal title="New application key" actions={<><Btn>Cancel</Btn><Btn variant="primary">Create key</Btn></>}>
      <Field label="Application name" value="Portal - production" mark={<Mark n={4}/>}/><Field label="Method" value="Access key" select mark={<Mark n={5} open/>}/>
      <Field label="Allowed operations" value="Upload, status, results" select mark={<Mark n={6}/>}/><Field label="Expiry date (optional)" value="31 Dec 2027"/></Modal>
    : state === 'created' ? <Modal title="Key created" actions={<Btn variant="primary">I have copied it</Btn>}>
      <Note tone="warn">Copy this key now. It is shown only once and cannot be shown again. <Mark n={7}/></Note>
      <div style={{fontFamily: 'var(--wf-font-mono)', fontSize: 13, padding: 12, background: 'var(--wf-sunken)', border: '1px solid var(--wf-border)', wordBreak: 'break-all'}}>pdfi_live_7c91d2e4a60b4f3c9a1e5d8b02f6a437</div></Modal> : null;
  return <div style={{position: 'relative'}}><AppShell title="Sign-in and Application Keys" subtitle={platform ? 'Keys and sign-in methods of the chosen tenant' : "Your organisation's application keys and single sign-in"} active="WF-08"
    actions={tab === 'keys' ? <Ask id="CQ-06"><Btn icon="plus" variant="primary">New key</Btn></Ask> : <Btn variant="primary" icon="save">Save</Btn>}>
    <Tabs tabs={[{id: 'keys', label: 'Application keys', mark: <Mark n={1}/>}, {id: 'sso', label: 'Single sign-in', mark: <Mark n={2}/>}]} value={tab}/>
    {tab === 'keys' && <Panel pad={false} title="Keys of this tenant" sub="Each key belongs to one tenant and one application"><DataTable columns={[{key: 'name', label: 'Application'}, {key: 'type', label: 'Method', hide: 'mobile'}, {key: 'ops', label: 'Allowed operations', hide: 'tablet'}, {key: 'exp', label: 'Expires', hide: 'tablet'}, {key: 'last', label: <>Last used <Mark n={3}/></>, hide: 'mobile'}, {key: 'st', label: 'Status'}, {key: 'act', label: ''}]} rows={keys} cardTitle="name" cardSub="type"/></Panel>}
    {tab === 'sso' && <Panel title="Sign in with the organisation's own service" sub="People sign in to the console and to embedded screens through this service">
      <Field label="Identity method" value="Single sign-on (OpenID Connect)" select/><Field label="Trusted issuer" value="https://login.society.example"/><Field label="Signing certificate" value="society-signing-2026.pem"/><Field label="User attributes used" value="e-mail, name, role"/>
      <Note>A sign-in proof is accepted only if it is correctly signed, not expired and issued for this tenant. Each sign-in is recorded.</Note></Panel>}
  </AppShell>{dlg}</div>;
}
WFScreen('WF-08', Screen);
})();
