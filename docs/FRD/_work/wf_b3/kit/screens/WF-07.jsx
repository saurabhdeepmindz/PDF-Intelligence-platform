(function () {
const {AppShell, Btn, Panel, DataTable, FilterBar, Pill, Tabs, Note, Mark, Ask, Ic, Select, Input, Drawer, RowMenu, Check, useWF, useStore, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const {Field} = window.WfShared;
const {USERS, ROLES} = window.WfSeed;
const RIGHTS = [['Read documents', true], ['Review and correct results', true], ['Approve for publishing', false], ['Manage users', false]];
function Screen({wf, role}) {
  const {size, state} = useWF();
  const platform = role === 'A3';
  const [tab, setTab] = useState(state === 'roles' || state === 'role-edit' ? 'roles' : state === 'mapping' ? 'mapping' : 'users');
  const [users, setUsers] = useStore('users', USERS);
  const [roles, setRoles] = useStore('roles', ROLES.map((r, i) => ({key: 'r' + i, name: r[0], type: r[1], rights: r[2], users: r[3], scope: r[4]})));
  const [q, setQ] = useState(''); const [fr, setFr] = useState('All'); const [fs, setFs] = useState('All');
  const [drawer, setDrawer] = useState(null);                  // 'add' | {user} | 'role'
  const [f, setF] = useState({name: '', email: '', role: 'Viewer'}); const [errs, setErrs] = useState({});
  const [rn, setRn] = useState(state === 'role-edit' ? 'Section Reviewer' : ''); const [rr, setRr] = useState(RIGHTS.map(r => r[1]));
  const hi = React.useRef(takeFlash()).current;
  React.useEffect(() => { if (state === 'role-edit') setDrawer('role'); }, []);
  const roleNames = roles.map(r => r.name).filter(n => platform || n !== 'Platform Admin');
  const addUser = () => {
    const e = {}; if (!f.name.trim()) e.name = 'Enter the name.'; if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) e.email = 'Enter a valid e-mail address.'; else if (users.some(u => u.email.toLowerCase() === f.email.toLowerCase())) e.email = 'This e-mail address already has a user.';
    setErrs(e); if (Object.keys(e).length) return;
    const key = 'u' + (users.length + 1); setUsers(users.concat([{key, name: f.name.trim(), email: f.email.trim(), role: f.role, status: 'Invited', last: '-'}]));
    flash(key); setDrawer(null); setF({name: '', email: '', role: 'Viewer'}); wfToast('ok', 'Invitation sent to ' + f.email.trim() + '. The change is recorded in the audit trail.');
  };
  const [chg, setChg] = useState(null); const [chgRole, setChgRole] = useState('');
  const changeRole = u => { setChg(u); setChgRole(u.role); };
  const saveChange = () => { setUsers(users.map(x => x.key === chg.key ? {...x, role: chgRole} : x)); flash(chg.key); wfToast('ok', chg.name + ' is now ' + chgRole + '. It applies at the next sign-in and is recorded in the audit trail.'); setChg(null); };
  const saveRole = () => {
    if (!rn.trim()) return wfToast('warn', 'Enter a role name.');
    if (roles.some(r => r.name.toLowerCase() === rn.trim().toLowerCase())) return wfToast('warn', 'A role with this name exists.');
    setRoles(roles.concat([{key: 'r' + roles.length, name: rn.trim(), type: 'Custom', rights: RIGHTS.filter((x, i) => rr[i]).map(x => x[0]).join(', '), users: 0, scope: 'Tenant'}])); setDrawer(null); setRn(''); wfToast('ok', 'Role saved.');
  };
  const uRows = users.filter(u => (fr === 'All' || u.role === fr) && (fs === 'All' || u.status === fs) && (!q || (u.name + u.email).toLowerCase().includes(q.toLowerCase())))
    .map(u => ({key: u.key, name: <b>{u.name}</b>, email: u.email, role: u.role, status: <Pill tone={u.status === 'Active' ? 'ok' : u.status === 'Suspended' ? 'bad' : 'info'}>{u.status}</Pill>, last: u.last, sort: {name: u.name, role: u.role},
      act: <span style={{display: 'inline-flex', gap: 6}}><Btn small onClick={() => changeRole(u)}>Change role</Btn><RowMenu items={[u.status === 'Invited' && {label: 'Send the invitation again', icon: 'mail', onClick: () => wfToast('ok', 'Invitation sent again to ' + u.email + '.')}, {label: u.status === 'Suspended' ? 'Allow access again' : 'Suspend access', icon: 'ban', danger: u.status !== 'Suspended', onClick: () => { setUsers(users.map(x => x.key === u.key ? {...x, status: u.status === 'Suspended' ? 'Active' : 'Suspended'} : x)); wfToast('ok', u.name + (u.status === 'Suspended' ? ' can sign in again.' : ' can no longer sign in.')); }}]}/></span>}));
  const rRows = roles.map(r => ({key: r.key, name: <b>{r.name}</b>, type: <Pill tone={r.type === 'Custom' ? 'info' : 'neutral'} dot={false}>{r.type}</Pill>, rights: r.rights, users: r.users, scope: r.scope, sort: {name: r.name}, act: r.type === 'Custom' ? <Btn small onClick={() => wfToast('info', 'Editing a custom role works as in New custom role.')}>Edit</Btn> : <Btn small onClick={() => wfToast('info', r.name + ': ' + r.rights + '. A standard role cannot be changed.')}>View</Btn>}));
  const maps = [['Administrator', 'Tenant Admin, Publisher'], ['Member', 'Viewer, Contributor'], ['Committee Reviewer', 'Reviewer']].map((r, i) => ({key: i, host: <b>{r[0]}</b>, plat: r[1], act: <Btn small>Edit</Btn>}));
  const tabs = [{id: 'users', label: 'Users', mark: <Mark n={1}/>}, {id: 'roles', label: 'Roles', mark: <Mark n={2}/>}, {id: 'mapping', label: 'Host role mapping', mark: <Mark n={3}/>}];
  return <AppShell title="Users and Roles" subtitle={platform ? 'Platform users and roles of every tenant' : "Your organisation's users, roles and the mapping of your application's roles"} active="WF-07"
    actions={tab === 'users' ? <Btn icon="user-plus" variant="primary" onClick={() => setDrawer('add')}>Add user</Btn> : tab === 'roles' ? <Btn icon="plus" variant="primary" onClick={() => setDrawer('role')}>New custom role</Btn> : <Btn icon="plus" variant="primary" onClick={() => wfToast('info', 'Adding a mapping is not wired up in this pilot.')}>Add mapping</Btn>}>
    {platform && <Panel pad style={{marginBottom: 12}}><div style={{display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap'}}><span style={{fontSize: 13, color: 'var(--wf-muted)'}}>Viewing:</span><Ask id="CQ-03"><b>KCHSL (first tenant)</b></Ask><Btn small onClick={() => wfToast('info', 'Choosing another tenant is not wired up in this pilot.')}>Change tenant</Btn><Mark n={4} open/></div></Panel>}
    <Tabs tabs={tabs} value={tab} onChange={setTab}/>
    {tab === 'users' && <><FilterBar search="Search by name or e-mail" query={q} onSearch={setQ} filters={[{label: 'Role', value: fr, options: ['All'].concat(roleNames), onChange: setFr}, {label: 'Status', value: fs, options: ['All', 'Active', 'Invited', 'Suspended'], onChange: setFs}]}/><Panel pad={false}><DataTable pageSize={8} flash={hi} columns={[{key: 'name', label: 'Name', sortable: true}, {key: 'email', label: 'E-mail', hide: 'mobile'}, {key: 'role', label: 'Role', sortable: true}, {key: 'status', label: 'Status', hide: 'tablet'}, {key: 'last', label: 'Last sign-in', hide: 'tablet'}, {key: 'act', label: ''}]} rows={uRows} cardTitle="name" cardSub="email" empty="No users match."/></Panel></>}
    {tab === 'roles' && <Panel pad={false}><DataTable columns={[{key: 'name', label: 'Role', sortable: true}, {key: 'type', label: 'Type', hide: 'mobile'}, {key: 'rights', label: 'Rights', hide: 'tablet'}, {key: 'users', label: 'Users', align: 'right'}, {key: 'scope', label: 'Scope', hide: 'tablet'}, {key: 'act', label: ''}]} rows={rRows} cardTitle="name"/></Panel>}
    {tab === 'mapping' && <><Note>A person who arrives with a role that is not listed here gets only the minimum rights and the event is recorded. A changed mapping takes effect at each person's next sign-in. <Mark n={6}/></Note><Panel pad={false}><DataTable columns={[{key: 'host', label: "Role in your application"}, {key: 'plat', label: 'Platform roles'}, {key: 'act', label: ''}]} rows={maps} cardTitle="host"/></Panel></>}
    <Drawer open={drawer === 'add'} title="Add user" sub="The person gets an invitation by e-mail" onClose={() => setDrawer(null)} footer={<><Btn onClick={() => setDrawer(null)}>Cancel</Btn><Btn variant="primary" onClick={addUser}>Send invitation</Btn></>}>
      <Input label="Name" value={f.name} onChange={v => setF({...f, name: v})} error={errs.name} required/>
      <Input label="E-mail" value={f.email} onChange={v => setF({...f, email: v})} error={errs.email} required placeholder="name@organisation.example"/>
      <Select label="Role" value={f.role} options={roleNames} onChange={v => setF({...f, role: v})}/></Drawer>
    <Drawer open={drawer === 'role'} title="Custom role" sub="You can only give rights you hold yourself" onClose={() => setDrawer(null)} footer={<><Btn onClick={() => setDrawer(null)}>Cancel</Btn><Btn variant="primary" onClick={saveRole}>Save role</Btn></>}>
      <Input label="Role name" value={rn} onChange={setRn} required/>
      <div style={{fontSize: 13, color: 'var(--wf-muted)', margin: '4px 0 6px'}}>Rights <Mark n={5}/></div>
      {RIGHTS.map(([l], i) => <div key={i} style={{display: 'flex', gap: 10, alignItems: 'center', padding: '6px 0', cursor: 'pointer', fontSize: 14}}><Check on={rr[i]} onClick={() => setRr(rr.map((x, j) => j === i ? !x : x))}/>{l}</div>)}</Drawer>
    <Drawer open={!!chg} title={chg ? 'Change the role of ' + chg.name : ''} sub="The new role applies at the next sign-in" onClose={() => setChg(null)} footer={<><Btn onClick={() => setChg(null)}>Cancel</Btn><Btn variant="primary" onClick={saveChange}>Change role</Btn></>}>
      <Select label="Role" value={chgRole} options={roleNames} onChange={setChgRole}/></Drawer>
  </AppShell>;
}
WFScreen('WF-07', Screen);
})();
