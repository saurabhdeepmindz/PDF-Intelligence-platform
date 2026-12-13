(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Stats, useWF} = window;
const {Field} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const alert = state === 'alert';
  const svc = [['API and SDK gateway', 'Healthy', 'ok', '3', '120 / min'], ['Processing workers', 'Healthy', 'ok', '42', '38 / min'], ['Text recognition', alert ? 'Over limit' : 'Healthy', alert ? 'bad' : 'ok', alert ? '412' : '118', '9 / min'], ['AI services', 'Slow', 'warn', '12', '14 / min']]
    .map((s, i) => ({key: i, n: <b>{s[0]}</b>, h: <Pill tone={s[2]}>{s[1]}</Pill>, q: s[3], t: s[4]}));
  const th = [['Text recognition queue', '300'], ['Processing queue', '500'], ['AI response time', '20 s']].map((s, i) => ({key: i, n: s[0], v: s[1], act: <Btn small>Edit</Btn>}));
  return <AppShell title="Health and Status" subtitle="The health of each service, the queues and the alerts" active="WF-17" actions={<Btn icon="refresh-cw">Refresh</Btn>}>
    {alert && <Note tone="bad">Text recognition: the queue has passed its limit (412 waiting, limit 300). <Mark n={3}/></Note>}
    <Panel pad={false} title={<>Services <Mark n={1}/></>} sub="Health, queue depth and work completed"><DataTable columns={[{key: 'n', label: 'Service'}, {key: 'h', label: 'Health'}, {key: 'q', label: <>Queue depth <Mark n={2}/></>, align: 'right'}, {key: 't', label: 'Work completed', align: 'right', hide: 'mobile'}]} rows={svc} cardTitle="n"/></Panel>
    {state === 'thresholds' ? <Panel pad={false} title="Alert thresholds" sub="An alert is raised when a service or queue passes its limit"><DataTable columns={[{key: 'n', label: 'Watch'}, {key: 'v', label: 'Limit', align: 'right'}, {key: 'act', label: ''}]} rows={th} cardTitle="n"/></Panel> :
    <Panel title={<>History <Mark n={4}/></>} sub="Last 24 hours of health, so a problem can be traced back"><div style={{display: 'flex', alignItems: 'flex-end', gap: 4, height: 80}}>{[3, 4, 3, 5, 4, 6, 5, 9, 14, 8, 5, 4, 4, 3, 5, 6, 4, 3, 4, 5, 6, 4, 3, 4].map((h, i) => <i key={i} style={{flex: 1, height: h * 5, background: h > 8 ? 'var(--wf-bad)' : 'var(--wf-accent)'}}/>)}</div></Panel>}
  </AppShell>;
}
WFScreen('WF-17', Screen);
})();
