from hfkit import *
from hfx import *

susp = '<div id="suBan" hidden class="rb">' + banner('<strong>Suspended - no new documents or jobs.</strong> Webhooks stay listed; no new events are sent. ' + dec('P-D8', True)) + '</div>'
hooks = card('', tbl(['Address', 'Events', 'Last delivery', 'act:Actions'], [
    ['<b>https://portal.society.example/hooks</b>', 'All events', st('Working', 'b-success'), opn('Deliveries', 'dvD') + opn('Send a test event', 'tsM')],
    ['<b>https://erp.society.example/in</b>', 'Published, Failed', '<span id="erS">' + st('Failing', 'b-danger') + '</span>', opn('Deliveries', 'dvD') + opn('Send a test event', 'tsM') + btn('Pause', 'btn-neutral', '', 'id="pauseB"')]]), pad=False) + \
    '<div class="note-box" style="margin-bottom:16px"><b>Signed calls</b>Each call is signed with a secret that is shown only once. A failed delivery is retried with growing waits, then marked Failed and can be sent again.</div>' + \
    assume('Webhooks are retried five times with growing waits.', ['T-D8', 'CQ-23'])
chan = card('Channels', '<div class="stack">' + switch('c1', 'Email', True) + switch('c2', 'In-app', True) +
            ''.join(switch('c' + str(i + 3), n + ' ' + badge('Later', 'b-neutral'), False, '', True) for i, n in enumerate(['SMS', 'WhatsApp', 'Teams', 'Slack'])) +
            '<p class="help" style="margin:0">' + ic('info', 'sm') + 'Per event, the platform sends the message or hands the event to the host application. Credentials stay secret.</p></div>',
            'Switch a channel on or off for your organisation') + \
    assume('Email and in-app first; the other four show as Later and cannot be switched on.', ['T-D8', 'CQ-23']) + \
    card('Digests and preferences', '<p style="margin:0">' + ro('digests (FR-123) are not in Phase 1; personal preferences (FR-121) are a read-only note') + '</p>', 'Set digests') + \
    assume('Digests and per-person preferences are shown as later, not drawn.', ['T-D9'])
tpl = card('Wording of messages', tbl(['Message', 'History', 'act:Actions'], [['<b>Document published</b>', 'Edited by Sunita, 2 Dec', opn('Edit wording', 'wdD')], ['<b>Feedback reply</b>', 'Standard wording', opn('Edit wording', 'wdD')]]),
           'A standard wording is used until you change it; changes are recorded', pad=False)
main = crumbs('Notices', 'Notifications and Webhooks') + head('Notifications and Webhooks', 'Webhooks serve applications; channels serve people. Credentials and signing secrets stay secret.',
        opn('Add webhook', 'awD', 'btn-primary', 'plus', False)) + susp + subtabs(('webhooks', 'Webhooks'), ('channels', 'Channels'), ('templates', 'Wording')) + views(webhooks=hooks, channels=chan, templates=tpl)
modals = drawer('awD', 'Add webhook', '<form id="fAw" novalidate class="stack"><p class="muted" style="margin:0">Your application is called when these events happen.</p>' + fld('wu', 'Address', '', True, 'It starts with https://', 'input') +
                '<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:600;font-size:var(--fs-2);margin-bottom:6px">Events</legend>' +
                ''.join(f'<label class="check" style="margin-bottom:6px"><input type="checkbox" class="ev"{" checked" if i == 0 else ""}> {e}</label>' for i, e in enumerate(['Published', 'Failed', 'Needs review', 'Feedback reply'])) + '</fieldset></form>',
                '<button class="btn btn-neutral" type="button" data-close="awD">Cancel</button><button class="btn btn-primary" type="button" id="awGo">Add webhook</button>') + \
    drawer('scD', 'Webhook added', '<div class="stack">' + alert('warning', 'Copy the signing secret now', 'This secret is shown only once. After you close this panel it cannot be shown again; you would have to create a new one.', 'alert') +
           '<div class="mono" style="padding:12px;background:var(--neutral-50);border:1px solid var(--stroke-200);border-radius:var(--radius-sm);word-break:break-all">whsec_SAMPLE-not-a-real-secret-4f9a</div>' +
           toastbtn('Copy', 'success', 'Secret copied', '', 'btn-neutral', 'clip', False) + '</div>',
           '<button class="btn btn-primary" type="button" data-close="scD">I have copied the secret</button>') + \
    drawer('dvD', 'Deliveries', '<p class="muted" style="margin:0 0 12px">https://erp.society.example/in</p>' + tbl(['When', 'Event', 'Result', 'act:Actions'], [
        ['Today 08:55', 'Failed', st('Failed after 5 attempts', 'b-danger'), toastbtn('Re-send', 'success', 'The Failed event was sent again', 'The address accepted it (200).', 'btn-neutral', 'refresh')],
        ['Yesterday 11:03', 'Published', st('Retrying (attempt 3 of 5)', 'b-warning'), ''], ['8 Dec 14:20', 'Published', st('Delivered (200)', 'b-success'), '']]),
           '<button class="btn btn-neutral" type="button" data-close="dvD">Close</button>') + \
    modal('tsM', 'Test event sent', alert('success', 'Delivered (200)', 'A test event was sent to https://portal.society.example/hooks and the address accepted it.', 'checkC'),
          '<button class="btn btn-primary" type="button" data-close="tsM">Close</button>') + \
    drawer('wdD', 'Wording: Document published', '<form id="fWd" novalidate class="stack"><p class="muted" style="margin:0">Use {name} and {document} where they should be filled in. Other languages can be added (FR-122.1).</p>' +
           fld('wl', 'Language', 'English', False, '', 'select', ['English']) + fld('ws', 'Subject', 'Your document is published', True, '', 'input') + fld('wb', 'Message', 'Hello, {name}. {document} is now published.', True, '', 'textarea') + '</form>',
           '<button class="btn btn-neutral" type="button" data-close="wdD">Cancel</button><button class="btn btn-primary" type="button" id="wdGo">Save wording</button>')
js = r"""
$('awGo').onclick = function () {
  if (!A.validate($('fAw'))) return;
  var f = $('wu').closest('.field');
  if (!/^https:\/\/[^\s\/]+\.[^\s\/]+/.test($('wu').value.trim())) { f.classList.add('invalid'); f.querySelector('.err span').textContent = 'Enter an address that starts with https://'; return; }
  if (!document.querySelector('.ev:checked')) { A.toast('danger', 'Choose at least one event.'); return; }
  A.close('awD'); A.open('scD');
};
$('wdGo').onclick = function () { if (!A.validate($('fWd'))) return; A.close('wdD'); A.toast('success', 'Wording saved for English', 'The change is recorded in the audit trail.'); };
$('pauseB').onclick = function () { A.state(window.HF.current === 'paused' ? 'webhooks' : 'paused'); };
window.onState = function (s) {
  $('suBan').hidden = s !== 'suspended';
  $('erS').innerHTML = s === 'paused' ? '<span class="badge b-neutral">Paused</span>' : '<span class="badge b-danger">Failing</span>';
  $('pauseB').textContent = s === 'paused' ? 'Resume' : 'Pause';
};
"""
page('HF-TADM-26-notifications-and-webhooks.html', 'Notifications and Webhooks', 'wf-26', sid('26'), 'wf-26-notifications-and-webhooks.html',
     states(('webhooks', 'Webhooks'), ('channels', 'Channels'), ('templates', 'Wording'), ('add-webhook', 'Add a webhook', 'webhooks', 'awD'), ('secret-once', 'Signing secret shown once', 'webhooks', 'scD'),
            ('test-result', 'Test event result', 'webhooks', 'tsM'), ('delivery-failed', 'Deliveries: retrying and failed', 'webhooks', 'dvD'), ('paused', 'Webhook paused', 'webhooks'),
            ('suspended', 'Tenant suspended', 'webhooks')),
     main, modals, js, desc='Set up webhooks and channels and edit the wording of messages.')
