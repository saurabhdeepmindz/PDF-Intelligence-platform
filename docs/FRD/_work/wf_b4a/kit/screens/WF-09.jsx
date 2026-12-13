(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, KV, DataTable, useWF} = window;
const {Field, Modal} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const dlg = state === 'warning' ? <Modal title="This list would block you" actions={<><Btn>Back</Btn><Btn variant="primary">Save anyway</Btn></>}>
    <Note tone="warn">Your current address 203.0.113.24 is not in this list. If you save it you will lose access to the console. <Mark n={5}/></Note></Modal> : null;
  const addrs = [['203.0.113.0/24', 'Head office', 'Console and API'], ['198.51.100.17', 'Portal server', 'API only']].map((a, i) => ({key: i, a: a[0], n: a[1], s: a[2], act: <Btn small>Remove</Btn>}));
  return <div style={{position: 'relative'}}><AppShell title="Security Settings" subtitle="Encryption, secure links and network access" active="WF-09" actions={<Btn variant="primary" icon="save">Save</Btn>}>
    <Panel title={<>Encryption <Mark n={1}/></>} sub="Data in transit and at rest is always encrypted; keys are never shown in logs, screens or exports"><div style={{display: 'grid', gridTemplateColumns: size === 'mobile' ? '1fr' : '1fr 1fr 1fr', gap: 14}}>
      <Field label="Key rotation period" value="Every 12 months" select/><Field label="Key source" value="Platform managed" select/><KV pairs={[['Last rotation', '12 Nov 2026'], ['Status', 'Encrypted'], ['Key identifier', 'kid-2026-11', true]]} cols={1}/></div></Panel>
    <Panel title={<>Secure links <Mark n={2} open/></>} sub="Signed links for download and preview that expire"><Ask id="CQ-07"><div style={{display: 'grid', gridTemplateColumns: size === 'mobile' ? '1fr' : '1fr 1fr', gap: 14}}><Field label="Default lifetime" value="15 minutes" select/><Field label="Longest lifetime allowed" value="24 hours" select/></div></Ask>
      <Note>A link works for one item only. An expired or changed link is refused and says which. An authorised person can cancel a link early. <Mark n={3}/></Note></Panel>
    <Panel title={<>Network allow-list <Mark n={4}/></>} sub="Requests from other addresses are refused even when the sign-in proof is valid" right={<Btn small icon="plus">Add address</Btn>} pad={false}>
      <DataTable columns={[{key: 'a', label: 'Address or range', mono: true}, {key: 'n', label: 'Note', hide: 'mobile'}, {key: 's', label: 'Applies to'}, {key: 'act', label: ''}]} rows={addrs} cardTitle="a" cardSub="n"/></Panel>
  </AppShell>{dlg}</div>;
}
WFScreen('WF-09', Screen);
})();
