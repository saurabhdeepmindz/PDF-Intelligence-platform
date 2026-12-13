(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, useWF} = window;
const {Field, Toggle} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tab = state === 'sandbox' ? 'sandbox' : 'guides';
  const g = [['Getting started', 'Version 1.0', 'Published'], ['Send a document and follow its status', 'Version 1.0', 'Published'], ['Webhooks and events', 'Version 1.0', 'Draft']].map((r, i) => ({key: i, n: <b>{r[0]}</b>, v: r[1], s: <Pill tone={r[2] === 'Published' ? 'ok' : 'warn'}>{r[2]}</Pill>, act: <Btn small>Edit</Btn>}));
  const sb = [['sandbox-01', 'Reset every night', '12 developers'], ['sandbox-02', 'Reset every night', '3 developers']].map((r, i) => ({key: i, n: <b>{r[0]}</b>, r: r[1], u: r[2], act: <Btn small>Reset now</Btn>}));
  return <AppShell title="Developer Portal" subtitle="Guides, the reference and the practice tenants for developers" active="WF-20" actions={<Btn variant="primary" icon="plus">New guide</Btn>}>
    <Tabs tabs={[{id: 'guides', label: 'Guides and reference', mark: <Mark n={1}/>}, {id: 'sandbox', label: 'Sandbox', mark: <Mark n={3}/>}]} value={tab}/>
    {tab === 'guides' && <><Panel pad={false}><DataTable columns={[{key: 'n', label: 'Guide'}, {key: 'v', label: <>Applies to <Mark n={2}/></>, hide: 'mobile'}, {key: 's', label: 'Status'}, {key: 'act', label: ''}]} rows={g} cardTitle="n" cardSub="v"/></Panel><Note>The reference is built from the published interface description, so it never disagrees with the platform. Code samples are shown for each SDK.</Note></>}
    {tab === 'sandbox' && <><Panel pad={false}><DataTable columns={[{key: 'n', label: 'Practice tenant'}, {key: 'r', label: 'Reset'}, {key: 'u', label: 'In use by', hide: 'mobile'}, {key: 'act', label: ''}]} rows={sb} cardTitle="n"/></Panel>
      <Panel title={<>Who may see the portal <Mark n={4} open/></>}><Ask id="CQ-17"><Toggle label="Public (anyone can read the guides)"/><Toggle on label="Signed-in customers only"/></Ask></Panel></>}
  </AppShell>;
}
WFScreen('WF-20', Screen);
})();
