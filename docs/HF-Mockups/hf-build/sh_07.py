"""sh_07.py - WF-07 Users and Roles, shared by both IAs (platform view with the tenant picker, tenant view for its own organisation).
make() is called from the thin module p07.py of each IA folder."""
import hfkit
from hfkit import *
from hfx import *

TENANTS = ['Platform (own staff)', 'KCHSL (first tenant)', 'Deepmindz Demo', 'Riverside Societies Federation', 'Hillview Co-operative']
RIGHTS = [('Read documents', True), ('Review and correct results', True), ('Approve for publishing', False), ('Manage users', False)]
STD = [('Platform Admin', 'All platform rights', 3, 'Platform', False), ('Tenant Admin', "Manage the tenant's users, settings and limits", 6, 'Tenant', True),
       ('Reviewer', 'Review and correct results', 12, 'Tenant', True), ('Publisher', 'Approve and publish documents', 4, 'Tenant', True),
       ('Viewer', 'Read published documents', 85, 'Tenant', True), ('Contributor', 'Upload documents and give feedback', 31, 'Tenant', True)]
USERS = {
    'KCHSL (first tenant)': [('Meera Shah', 'meera.shah@society.example', 'Tenant Admin', 'Active', 'Today 09:12'), ('Imran Qureshi', 'imran@society.example', 'Reviewer', 'Active', 'Yesterday'),
                             ('Sunita Rao', 'sunita@society.example', 'Publisher', 'Invited', '-'), ('Rahul Desai', 'rahul@society.example', 'Contributor', 'Active', '3 days ago'),
                             ('Priya Nair', 'priya@society.example', 'Viewer', 'Suspended', '2 Dec 2026')],
    'Platform (own staff)': [('Anil Kapoor', 'anil.kapoor@deepmindz.example', 'Platform Admin', 'Active', 'Today 09:05'), ('Kavita Menon', 'kavita.menon@deepmindz.example', 'Platform Admin', 'Active', 'Yesterday'),
                             ('Rohan Iyer', 'rohan.iyer@deepmindz.example', 'Platform Admin', 'Invited', '-')],
    'Deepmindz Demo': [('Demo Admin', 'demo.admin@deepmindz.example', 'Tenant Admin', 'Active', '5 days ago')],
    'Riverside Societies Federation': [('Neha Joshi', 'neha.joshi@riverside.example', 'Tenant Admin', 'Invited', '-')],
    'Hillview Co-operative': [('Farhan Ali', 'farhan@hillview.example', 'Tenant Admin', 'Active', '12 Nov 2026')],
}
TONE_U = {'Active': 'b-success', 'Invited': 'b-primary', 'Suspended': 'b-warning'}


def urows(lst, plat):
    out = []
    for n, e, r, s, last in lst:
        more = btn('Send the invitation again', 'btn-neutral', '', f'data-toast="success|Invitation sent again to {e}|Recorded in the audit trail."') if s == 'Invited' else \
            btn('Allow access again' if s == 'Suspended' else 'Suspend access', 'btn-neutral', '', f'data-toast="success|{n}: access {"allowed again" if s == "Suspended" else "suspended"}|Recorded in the audit trail."')
        out.append(('ur', [f'<b>{n}</b>', e, r, st(s, TONE_U[s]), last,
                           f'<span class="row-flex" style="justify-content:flex-end;flex-wrap:wrap">{go("Change role", "change-role")}{more}{go("Remove", "remove-user", "btn-outline")}</span>']))
    return out


def make():
    code = hfkit.IA['code']
    plat = code == 'PADM'
    role_opts = ['Tenant Admin', 'Reviewer', 'Publisher', 'Viewer', 'Contributor', 'Section Reviewer'] + (['Platform Admin'] if plat else [])
    sets = ''
    if plat:
        for t in TENANTS:
            sets += f'<div class="uset" data-t="{t}"{"" if t == TENANTS[1] else " hidden"}>' + card('', toolbar(search('Search by name or e-mail', 'q' + str(TENANTS.index(t))), select('Role', ['All roles'] + role_opts, 'fr' + str(TENANTS.index(t))),
                      select('Status', ['All', 'Active', 'Invited', 'Suspended'], 'fs' + str(TENANTS.index(t)))) +
                      tbl(['Name', 'E-mail', 'Role', 'Status', 'Last sign-in', 'act:Actions'], urows(USERS[t], plat)) + pager(len(USERS[t]), len(USERS[t]), 1, 1, 'users'), pad=False) + '</div>'
        who = 'Platform users and roles of every tenant. Choose one tenant at a time; the first choice is the platform\'s own staff.'
    else:
        sets = '<div class="uset">' + card('', toolbar(search('Search by name or e-mail', 'q1'), select('Role', ['All roles'] + role_opts, 'fr1'), select('Status', ['All', 'Active', 'Invited', 'Suspended'], 'fs1')) +
                tbl(['Name', 'E-mail', 'Role', 'Status', 'Last sign-in', 'act:Actions'], urows(USERS['KCHSL (first tenant)'], plat)) + pager(5, 5, 1, 1, 'users'), pad=False) + '</div>'
        who = "Your organisation's users, roles and the mapping of your application's roles. Only people of your own organisation are shown."
    picker_html = picker(TENANTS, 'tp', TENANTS[1], 'Viewing tenant', 'One tenant at a time. ' + dec('P-D4') + ' ' + dec('P-D6')) if plat else ''
    empty_users = '<div id="uEmpty" hidden>' + card('', empty('No users yet', 'Add the first person of this organisation. They get an invitation by e-mail.', 'users', opn('Add user', 'invD', 'btn-primary', 'plus', False))) + '</div>'
    susp = suspended_banner('suBan', 'People can still be listed and roles read.') if not plat else \
        '<div id="suBan" hidden class="rb">' + banner('<strong>Hillview Co-operative is suspended - no new documents or jobs.</strong> Its administrator can still sign in and view, restore and remove. ' + dec('P-D8'), '') + '</div>'
    users = susp + '<div id="uMain">' + sets + assume('Six standard roles; a person gets one role from the list. A new person has no rights until a role is given.', ['P-D5']) + '</div>' + empty_users
    # roles
    rrows = []
    for i, (n, r, c, sc, use) in enumerate(STD):
        if n == 'Platform Admin' and not plat:
            continue
        rrows.append(('', [f'<b>{n}</b>', st('Standard', 'b-neutral'), r, str(c), sc, switch(f'use{i}', '', use, '', not plat and False) if sc == 'Tenant' else '<span class="muted">-</span>',
                           toastbtn('View', 'info', n + ' is a standard role', 'Standard roles cannot be edited here; copy one to make a custom role.', 'btn-neutral', '', True)]))
    rrows.append(('', ['<b>Section Reviewer</b>', st('Custom', 'b-primary'), 'Review chapters 1 to 5 only', '2', 'Tenant', '<span class="muted">-</span>', go('Edit', 'role-edit')]))
    roles = card('Roles', tbl(['Role', 'Type', 'Rights', 'num:Users', 'Scope', 'In use at KCHSL', 'act:Actions'], rrows), 'The six standard roles and the custom roles of the tenant',
                 right=go('New custom role', 'role-edit', 'btn-primary', 'plus'), pad=False) + \
        assume('The six standard roles with the rights shown here. KCHSL marks the roles it will use (the switch in the "In use at KCHSL" column).', ['P-D5'])
    mapping = '<div class="note-box rb"><b>Unmapped roles</b>A person who arrives with a role that is not listed here gets only the minimum rights and the event is recorded. A changed mapping takes effect at each person\'s next sign-in.</div>' + \
        card('Host role mapping', tbl(['Role in your application', 'Platform roles', 'act:Actions'], [['<b>Administrator</b>', 'Tenant Admin, Publisher', toastbtn('Edit', 'info', 'Edit the mapping', 'The mapping is saved and applies at the next sign-in.')],
             ['<b>Member</b>', 'Viewer, Contributor', toastbtn('Edit', 'info', 'Edit the mapping', 'The mapping is saved and applies at the next sign-in.')],
             ['<b>Committee Reviewer</b>', 'Reviewer', toastbtn('Edit', 'info', 'Edit the mapping', 'The mapping is saved and applies at the next sign-in.')]]),
             'Maps each role of the consuming application to platform roles', right=toastbtn('Add mapping', 'info', 'Add a mapping', 'The new mapping applies at the next sign-in.', 'btn-primary', 'plus'), pad=False)
    main = crumbs('People and Access', 'Users and Roles') + head('Users and Roles', who, opn('Add user', 'invD', 'btn-primary', 'plus', False)) + picker_html + \
        subtabs(('users', 'Users'), ('roles', 'Roles'), ('mapping', 'Host role mapping')) + views(users=users, roles=roles, mapping=mapping)
    # dialogs
    rights_html = ''.join(f'<label class="check"><input type="checkbox" id="rt{i}"{" checked" if on else ""}> {t}</label>' for i, (t, on) in enumerate(RIGHTS))
    if plat:
        extra_right = '<label class="check"><input type="checkbox" id="rtP"> Manage platform settings</label>'
        refuse = 'Platform rights cannot be put into a tenant role. They belong to Platform Admin, which is given only under Platform (own staff).'
    else:
        extra_right = '<label class="check"><input type="checkbox" id="rtP" disabled> Manage platform settings <span class="muted">(you do not hold this right)</span></label>'
        refuse = 'You cannot give a right you do not hold: Manage platform settings. Choose rights from the list you hold yourself.'
    role_dlg = drawer('reD', 'Custom role', '<form id="fRole" novalidate class="stack"><p class="muted" style="margin:0">You can only give rights you hold yourself (FR-161.4).</p>' +
                      '<div id="refAl" hidden>' + alert('danger', 'The role was refused', refuse, 'alertC') + '</div>' + fld('rn', 'Role name', 'Section Reviewer', True, '', 'input') +
                      '<div class="stack" style="gap:8px"><b>Rights</b>' + rights_html + extra_right + '</div></form>',
                      '<button class="btn btn-neutral" type="button" data-close="reD">Cancel</button><button class="btn btn-primary" type="button" id="reGo">Save role</button>')
    inv = drawer('invD', 'Add user', '<form id="fInv" novalidate class="stack"><p class="muted" style="margin:0">The person gets an invitation by e-mail.</p>' +
                 fld('in', 'Name', '', True, '', 'input') + fld('ie', 'E-mail', '', True, 'Checks for a valid address and for a person who is already listed', 'input') +
                 fld('ir', 'Role', 'Viewer', True, '', 'select', role_opts) + '</form>',
                 '<button class="btn btn-neutral" type="button" data-close="invD">Cancel</button><button class="btn btn-primary" type="button" id="inGo">Send invitation</button>')
    chg = modal('chM', 'Change the role of Imran Qureshi', '<p class="muted" style="margin:0 0 12px">The new role applies at the next sign-in and is recorded in the audit trail.</p>' +
                fld('cr', 'Role', 'Reviewer', True, '', 'select', role_opts), '<button class="btn btn-neutral" type="button" data-close="chM">Cancel</button><button class="btn btn-primary" type="button" id="chGo">Change role</button>')
    rem = modal('rmM', 'Remove Priya Nair?', alert('danger', 'What happens', 'Priya Nair can no longer sign in to this organisation and loses every role. Documents she uploaded stay. The removal is recorded in the audit trail.', 'alertC'),
                '<button class="btn btn-neutral" type="button" data-close="rmM">Cancel</button><button class="btn btn-danger" type="button" id="rmGo">Remove user</button>')
    modals = role_dlg + inv + chg + rem
    css = '.tbl .switch{position:relative} .uset .tbl-foot{border-top:1px solid var(--stroke-100)} .check input{width:16px;height:16px;accent-color:var(--primary-600)}'
    js = PTABS_JS + r"""
function bad(id, msg) { var f = $(id).closest('.field'); f.classList.add('invalid'); f.querySelector('.err span').textContent = msg; $(id).focus(); }
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-toast]'); if (!t) return; var p = t.getAttribute('data-toast').split('|'); A.toast(p[0], p[1], p[2]);
});
function showSet(v) { [].forEach.call(document.querySelectorAll('.uset[data-t]'), function (s) { s.hidden = s.getAttribute('data-t') !== v; }); }
if ($('tp')) $('tp').addEventListener('change', function () { showSet(this.value); $('uEmpty').hidden = true; $('uMain').hidden = false; });
$('inGo').onclick = function () {
  if (!A.validate($('fInv'))) return;
  var e = $('ie').value.trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return bad('ie', 'Enter a valid e-mail address.');
  if (/^(meera\.shah@society\.example|imran@society\.example|anil\.kapoor@deepmindz\.example)$/i.test(e)) return bad('ie', 'This e-mail address already has a user.');
  A.close('invD'); A.toast('success', 'Invitation sent to ' + e, 'The change is recorded in the audit trail.');
};
$('chGo').onclick = function () { A.close('chM'); A.toast('success', 'Imran Qureshi is now ' + $('cr').value, 'It applies at the next sign-in and is recorded in the audit trail.'); };
$('rmGo').onclick = function () { A.close('rmM'); A.toast('success', 'Priya Nair was removed', 'The removal is recorded in the audit trail.'); };
$('reGo').onclick = function () {
  if (!A.validate($('fRole'))) return;
  if ($('rtP').checked) { $('refAl').hidden = false; return; }
  A.close('reD'); A.toast('success', 'Role saved', 'The role now appears in the list.');
};
window.onState = function (s) {
  $('refAl').hidden = s !== 'refused'; if (s === 'refused') $('rtP').checked = true;
  if ($('uEmpty')) { $('uEmpty').hidden = s !== 'empty'; $('uMain').hidden = s === 'empty'; }
  $('suBan').hidden = s !== 'suspended-access';
  if ($('tp')) { var v = s === 'platform-staff' ? 'Platform (own staff)' : s === 'suspended-access' ? 'Hillview Co-operative' : 'KCHSL (first tenant)'; if (['users', 'roles', 'mapping', 'role-edit', 'refused', 'change-role', 'remove-user', 'invite', 'empty', 'suspended-access', 'platform-staff'].indexOf(s) >= 0) { $('tp').value = v; showSet(v); } }
};
"""
    sts = [('users', 'Users'), ('roles', 'Roles'), ('role-edit', 'Edit a custom role', 'roles', 'reD'), ('mapping', 'Host role mapping'),
           ('invite', 'Add a user', 'users', 'invD'), ('change-role', 'Change a role', 'users', 'chM'), ('remove-user', 'Remove a user', 'users', 'rmM'),
           ('refused', 'Right refused', 'roles', 'reD'), ('empty', 'No users yet', 'users'), ('suspended-access', 'Tenant suspended', 'users')]
    if plat:
        sts.insert(1, ('platform-staff', 'Platform (own staff)', 'users'))
    page(f'HF-{code}-07-users-and-roles.html', 'Users and Roles', 'wf-07', sid('07'), 'wf-07-users-and-roles.html', states(*sts), main, modals, js, css,
         desc='Give people roles, create custom roles and map the roles of the host application.' + (' Platform view with the tenant picker.' if plat else ' Tenant view: own organisation only.'))
