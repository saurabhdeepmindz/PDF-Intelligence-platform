(function () {
const {AppShell, Btn, Panel, DataTable, FilterBar, Pill, Tabs, Note, Mark, Ask, Ic, useWF, Check} = window;
const {Modal, Field} = window.WfShared;
const ROLES = [['Platform Admin', 'Standard', 'All platform rights', 3, 'Platform'], ['Tenant Admin', 'Standard', 'Manage the tenant\'s users, settings and limits', 6, 'Tenant'], ['Reviewer', 'Standard', 'Review and correct results', 12, 'Tenant'],
  ['Publisher', 'Standard', 'Approve and publish documents', 4, 'Tenant'], ['Viewer', 'Standard', 'Read published documents', 85, 'Tenant'], ['Contributor', 'Standard', 'Upload documents and give feedback', 31, 'Tenant'], ['Section Reviewer', 'Custom', 'Review chapters 1 to 5 only', 2, 'Tenant']];
function Screen({wf, role}) {
  const {size, state} = useWF();
  const platform = role === 'A3';
  const tab = state === 'roles' || state === 'role-edit' ? 'roles' : state === 'mapping' ? 'mapping' : 'users';
  const tabs = [{id: 'users', label: 'Users', mark: <Mark n={1}/>}, {id: 'roles', label: 'Roles', mark: <Mark n={2}/>}, {id: 'mapping', label: 'Host role mapping', mark: <Mark n={3}/>}];
  const users = [['Meera Shah', 'meera.shah@society.example', 'Tenant Admin', 'Active', 'Today 09:12'], ['Imran Qureshi', 'imran@society.example', 'Reviewer', 'Active', 'Yesterday'], ['Sunita Rao', 'sunita@society.example', 'Publisher', 'Invited', '-']]
    .map((u, i) => ({key: i, name: <b>{u[0]}</b>, email: u[1], role: u[2], status: <Pill tone={u[3] === 'Active' ? 'ok' : 'info'}>{u[3]}</Pill>, last: u[4], act: <Btn small>Change role</Btn>}));
  const roles = ROLES.map((r, i) => ({key: i, name: <b>{r[0]}</b>, type: <Pill tone={r[1] === 'Custom' ? 'info' : 'neutral'} dot={false}>{r[1]}</Pill>, rights: r[2], users: r[3], scope: r[4], act: r[1] === 'Custom' ? <Btn small>Edit</Btn> : <Btn small>View</Btn>}));
  const maps = [['Administrator', 'Tenant Admin, Publisher'], ['Member', 'Viewer, Contributor'], ['Committee Reviewer', 'Reviewer']].map((r, i) => ({key: i, host: <b>{r[0]}</b>, plat: r[1], act: <Btn small>Edit</Btn>}));
  const dlg = state === 'role-edit' ? <Modal title="Custom role: Section Reviewer" actions={<><Btn>Cancel</Btn><Btn variant="primary">Save role</Btn></>}>
    <Field label="Role name" value="Section Reviewer"/>
    <div style={{fontSize: 13, color: 'var(--wf-muted)', marginBottom: 6}}>Rights (you can only give rights you hold yourself) <Mark n={5}/></div>
    {[['Read documents', true], ['Review and correct results', true], ['Approve for publishing', false], ['Manage users', false]].map(([l, on], i) => <div key={i} style={{display: 'flex', gap: 10, alignItems: 'center', padding: '6px 0'}}><Check on={on}/><span style={{fontSize: 14}}>{l}</span></div>)}</Modal> : null;
  return <div style={{position: 'relative'}}><AppShell title="Users and Roles" subtitle={platform ? 'Platform users and roles of every tenant' : "Your organisation's users, roles and the mapping of your application's roles"} active="WF-07"
    actions={tab === 'users' ? <Btn icon="user-plus" variant="primary">Add user</Btn> : tab === 'roles' ? <Btn icon="plus" variant="primary">New custom role</Btn> : <Btn icon="plus" variant="primary">Add mapping</Btn>}>
    {platform && <Panel pad style={{marginBottom: 12}}><div style={{display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap'}}><span style={{fontSize: 13, color: 'var(--wf-muted)'}}>Viewing:</span><Ask id="CQ-03"><b>KCHSL (first tenant)</b></Ask><Btn small>Change tenant</Btn><Mark n={4} open/></div></Panel>}
    <Tabs tabs={tabs} value={tab}/>
    {tab === 'users' && <><FilterBar search filters={[{label: 'Role', value: 'All'}, {label: 'Status', value: 'All'}]}/><Panel pad={false}><DataTable columns={[{key: 'name', label: 'Name'}, {key: 'email', label: 'E-mail', hide: 'mobile'}, {key: 'role', label: 'Role'}, {key: 'status', label: 'Status', hide: 'tablet'}, {key: 'last', label: 'Last sign-in', hide: 'tablet'}, {key: 'act', label: ''}]} rows={users} cardTitle="name" cardSub="email"/></Panel></>}
    {tab === 'roles' && <Panel pad={false}><DataTable columns={[{key: 'name', label: 'Role'}, {key: 'type', label: 'Type', hide: 'mobile'}, {key: 'rights', label: 'Rights', hide: 'tablet'}, {key: 'users', label: 'Users', align: 'right'}, {key: 'scope', label: 'Scope', hide: 'tablet'}, {key: 'act', label: ''}]} rows={roles} cardTitle="name"/></Panel>}
    {tab === 'mapping' && <><Note>A person who arrives with a role that is not listed here gets only the minimum rights and the event is recorded. A changed mapping takes effect at each person's next sign-in. <Mark n={6}/></Note><Panel pad={false}><DataTable columns={[{key: 'host', label: "Role in your application"}, {key: 'plat', label: 'Platform roles'}, {key: 'act', label: ''}]} rows={maps} cardTitle="host"/></Panel></>}
  </AppShell>{dlg}</div>;
}
WFScreen('WF-07', Screen);
})();
