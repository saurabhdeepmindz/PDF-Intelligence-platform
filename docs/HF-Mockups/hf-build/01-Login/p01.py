from hfkit import *
from hfx import *

side = ('<aside class="login-side"><div><b style="font:700 var(--fs-5)/26px var(--font-heading)">PDF Intelligence</b></div>'
        '<div><h2>Administration console</h2><p>Manage tenants, users, processing, AI models and usage of the platform.</p></div>'
        '<small>Prepared by Deepmindz presales (solution provider). Illustrative data, no backend.</small></aside>')

form = r'''
<div id="note" aria-live="polite"></div>
<form id="fL" novalidate class="stack" style="gap:16px">
 <div class="field"><label for="em">Work e-mail<span class="req">*</span></label>
  <input class="input" id="em" type="email" value="meera.shah@society.example" data-rule="req" autocomplete="username">
  <span class="err">''' + ic('alertC', 'sm') + r'''<span></span></span>
  <span class="help">''' + ic('info', 'sm') + r'''Use your organisation's sign-in.</span></div>
 <button class="btn btn-primary" type="submit" style="width:100%">''' + ic('lock') + r'''Continue with organisation sign-in</button>
</form>
<p class="muted" style="margin:0;font-size:var(--fs-2)">Every sign-in is recorded with the user, the method and the result.</p>
'''
demo = card('Demo accounts (mock-up only)', table(['Account', 'Role', 'Lands on'], [
    ['anil.kapoor@deepmindz.example', 'Platform administrator', 'Platform Dashboard (WF-02)'],
    ['meera.shah@society.example', 'Tenant administrator, KCHSL', 'Tenant Home (WF-03)']]) +
    '<p class="muted" style="font-size:var(--fs-2);margin:0;padding:12px 20px">The role comes from the account, not from the e-mail domain ' + dec('P-D1') + '. '
    'Start an address with <span class="mono">error</span>, <span class="mono">locked</span>, <span class="mono">strong</span> or <span class="mono">expired</span> to see those messages; '
    'an address that is not listed has no role and gets No access (a new person has no rights until a role is given, ' + dec('P-D2') + '). '
    'A platform administrator account is asked for a stronger sign-in ' + dec('P-D2') + '.</p>', pad=False)

main = ('<div class="login-wrap">' + side + '<main class="login-main"><div style="width:100%;max-width:440px;display:grid;gap:16px"><div class="login-card"><h1>Sign in</h1>' + form + '</div>' + demo + '</div></main></div>')
js = r"""
var NOTES = {
 error: ['danger', 'Sign-in failed', 'We could not sign you in. Your organisation\'s sign-in service did not confirm your identity.'],
 locked: ['warning', 'No access', 'This account has no access to the console. Ask a tenant administrator to give you a role.'],
 strong: ['warning', 'Stronger sign-in needed', 'This account is a platform administrator account. Platform administrators must sign in with a stronger method (a second step). Use the method your organisation set for the account, then try again. (P-D2, assumption - KCHSL to confirm)'],
 expired: ['info', 'Your session ended', 'You were signed out after 30 minutes without activity. Sign in again. (P-G2)']
};
function showNote(k) {
  var n = $('note'); if (!k || !NOTES[k]) { n.innerHTML = ''; return; }
  var a = NOTES[k]; n.innerHTML = '<div class="alert ' + a[0] + '" role="alert">' + A.icon(a[0] === 'danger' ? 'alertC' : a[0] === 'info' ? 'info' : 'alert') + '<div><b>' + a[1] + '</b>' + a[2] + '</div></div>';
}
window.onState = function (s) {
  var em = $('em');
  if (s === 'signin') showNote('');
  else { showNote(s); }
};
$('fL').addEventListener('submit', function (e) {
  e.preventDefault();
  if (!A.validate($('fL'))) return;
  var v = $('em').value.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { var f = $('em').closest('.field'); f.classList.add('invalid'); f.querySelector('.err span').textContent = 'This does not look like an e-mail address.'; return; }
  $('em').closest('.field').classList.remove('invalid');
  var m = /^(error|locked|strong|expired)/.exec(v);
  if (m) { A.state(m[1]); return; }
  if (v === 'anil.kapoor@deepmindz.example') { location.href = '../02-Platform-Administrator/HF-PADM-02-platform-dashboard.html?u=pa'; return; }
  if (v === 'meera.shah@society.example') { location.href = '../03-Tenant-Administrator/HF-TADM-03-tenant-home.html?u=ta'; return; }
  A.state('locked');
});
"""
css = '.side,.topbar{display:none}.app{display:block}.content{padding:0;max-width:none}.main{display:block}'
page('HF-LGN-01-login.html', 'Login', 'login', sid('01'), 'wf-01-login.html',
     states(('signin', 'Sign in'), ('error', 'Sign-in failed'), ('locked', 'No access'), ('strong', 'Stronger sign-in needed'), ('expired', 'Session ended')),
     main, '', js, css, desc="Sign in to the administration console with your organisation's own sign-in; one login for both roles.")
