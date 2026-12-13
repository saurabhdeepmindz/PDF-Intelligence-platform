(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, useWF} = window;
const {Field, Toggle} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const tab = state || 'webhooks';
  const w = [['https://portal.society.example/hooks', 'All events', 'Working'], ['https://erp.society.example/in', 'Published, Failed', 'Failing']].map((r, i) => ({key: i, a: <b>{r[0]}</b>, e: r[1], s: <Pill tone={r[2] === 'Working' ? 'ok' : 'bad'}>{r[2]}</Pill>, act: <Btn small>Deliveries</Btn>}));
  const ch = [['Email', true], ['In-app', true], ['SMS', false], ['WhatsApp', false], ['Teams', false], ['Slack', false]];
  const tp = [['Document published', 'Edited by Sunita, 2 Dec'], ['Feedback reply', 'Standard wording']].map((r, i) => ({key: i, n: <b>{r[0]}</b>, h: r[1], act: <Btn small>Edit wording</Btn>}));
  return <AppShell title="Notifications and Webhooks" subtitle="How your applications and people are told when something happens" active="WF-26" actions={<Ask id="CQ-23"><Btn variant="primary" icon="plus">Add</Btn></Ask>}>
    <Tabs tabs={[{id: 'webhooks', label: 'Webhooks', mark: <Mark n={1}/>}, {id: 'channels', label: 'Channels', mark: <Mark n={3}/>}, {id: 'templates', label: 'Wording', mark: <Mark n={5}/>}]} value={tab}/>
    {tab === 'webhooks' && <><Panel pad={false}><DataTable columns={[{key: 'a', label: 'Address'}, {key: 'e', label: 'Events', hide: 'mobile'}, {key: 's', label: <>Last delivery <Mark n={2}/></>}, {key: 'act', label: ''}]} rows={w} cardTitle="a"/></Panel><Note>Each call is signed. The signing secret is shown only once, when it is created. A failed delivery can be sent again.</Note></>}
    {tab === 'channels' && <Panel title="Channels" sub="Switch a channel on or off for your organisation; the credentials stay secret">{ch.map(c => <Toggle key={c[0]} on={c[1]} label={c[0]}/>)}<Note><Mark n={4}/> For each event you can choose that the platform sends the message, or that your own application is handed the event and sends it.</Note></Panel>}
    {tab === 'templates' && <Panel pad={false} title="Wording of messages" sub="In each language; a standard wording is used until you change it"><DataTable columns={[{key: 'n', label: 'Message'}, {key: 'h', label: 'History'}, {key: 'act', label: ''}]} rows={tp} cardTitle="n"/></Panel>}
  </AppShell>;
}
WFScreen('WF-26', Screen);
})();
