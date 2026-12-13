(function () {
const {AppShell, Btn, Panel, Stats, FilterBar, Pill, Note, Mark, Ask, DataTable, Tabs, useWF} = window;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const platform = role === 'A3';
  const st = {Running: 'info', Queued: 'neutral', Failed: 'bad', Completed: 'ok'};
  const all = [['J-20936', 'Bye-laws 2026.pdf', 'Structure', 62, 'Running', 'KCHSL'], ['J-20935', 'Notice - AGM.pdf', 'Queued', 0, 'Queued', 'Deepmindz Demo'], ['J-20931', 'Accounts FY25.pdf', 'Validate', 10, 'Failed', 'KCHSL'], ['J-20927', 'Scan 441.pdf', 'Text recognition', 40, 'Failed', 'KCHSL'], ['J-20920', 'Minutes Nov.pdf', 'Publish', 100, 'Completed', 'KCHSL']];
  const failed = state === 'failed';
  const rows = all.filter(r => !failed || r[4] === 'Failed').map((r, i) => ({key: i, id: <b>{r[0]}</b>, doc: r[1], step: r[2], prog: r[3] + '%', st: <Pill tone={st[r[4]]}>{r[4]}</Pill>, ten: r[5],
    why: r[4] === 'Failed' ? (r[0] === 'J-20931' ? 'The file is password protected' : 'The page quality was too low') : '-', act: r[4] === 'Failed' ? <Btn small>Re-run</Btn> : ''}));
  const log = [['Validate', '10:01:02', '10:01:04', 'Passed', ''], ['Read text', '10:01:04', '10:01:19', 'Passed', ''], ['Text recognition', '10:01:19', '10:02:44', 'Failed', 'Page 7 quality too low (attempt 3 of 3)']];
  return <AppShell title="Jobs and Logs" subtitle={platform ? 'Background jobs of every tenant' : "The tenant's background jobs and their processing log"} active="WF-14" actions={<Btn icon="refresh-cw">Refresh</Btn>}>
    <Stats items={[{label: 'Waiting', value: 42, mark: <Mark n={1}/>}, {label: 'Running', value: 18}, {label: 'Failed', value: 2, tone: 'bad'}]}/>
    <Tabs tabs={[{id: 'jobs', label: 'Jobs'}, {id: 'log', label: 'Processing log', mark: <Mark n={4}/>}]} value={state === 'detail' ? 'log' : 'jobs'}/>
    {state !== 'detail' && <><FilterBar search filters={[{label: 'Status', value: failed ? 'Failed' : 'All'}, {label: 'Pipeline', value: 'All'}].concat(platform ? [{label: 'Tenant', value: 'All'}] : [])}/>
      <Panel pad={false}><DataTable columns={[{key: 'id', label: <>Job <Mark n={2}/></>, mono: true}, {key: 'doc', label: 'Document', hide: 'mobile'}].concat(platform ? [{key: 'ten', label: 'Tenant', hide: 'tablet'}] : []).concat([{key: 'step', label: 'Current step', hide: 'tablet'}, {key: 'prog', label: 'Progress', align: 'right', hide: 'mobile'}, {key: 'st', label: 'Status'}]).concat(failed ? [{key: 'why', label: 'Reason', wide: true}] : []).concat([{key: 'act', label: <Mark n={3}/>}])} rows={rows} cardTitle="id" cardSub="doc"/></Panel>
      {failed && <Ask id="CQ-09"><Note tone="warn">A job is retried automatically, waiting longer after each attempt. After the last attempt it is declared failed and the tenant administrator is told. A job can be re-run by hand a limited number of times, and every re-run is recorded. <Mark n={5} open/></Note></Ask>}</>}
    {state === 'detail' && <Panel title="Job J-20927: Scan 441.pdf" sub="Step-by-step log, read only" pad={false} right={<Btn small>Re-run</Btn>}>
      <DataTable columns={[{key: 's', label: 'Step'}, {key: 'a', label: 'Started', mono: true, hide: 'mobile'}, {key: 'b', label: 'Ended', mono: true, hide: 'mobile'}, {key: 'r', label: 'Result'}, {key: 'e', label: 'Error detail', wide: true}]} rows={log.map((l, i) => ({key: i, s: l[0], a: l[1], b: l[2], r: <Pill tone={l[3] === 'Passed' ? 'ok' : 'bad'}>{l[3]}</Pill>, e: l[4] || '-'}))} cardTitle="s"/></Panel>}
  </AppShell>;
}
WFScreen('WF-14', Screen);
})();
