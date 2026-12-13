from hfkit import *
from hfx import *

MIN_Y, MAX_Y = 3, 10     # platform-set limits (P-D7), sample values
MIN_D, MAX_D = 7, 90

susp = suspended_banner('suBan', 'Restore, removal and the audit trail stay available; no new documents can be uploaded.')
policy = card('Retention policy', '<form id="fPol" novalidate class="stack">' +
              fld('py', 'Keep documents for', '7 years', True, f'Documents are removed automatically at the end of this period. The platform allows {MIN_Y} to {MAX_Y} years.', 'select', [f'{i} years' for i in range(MIN_Y, MAX_Y + 1)]) +
              fld('pd', 'Restore a deleted document for', '30 days', True, f'A deleted document waits in the recycle bin this long. The platform allows {MIN_D} to {MAX_D} days.', 'select', [f'{i} days' for i in (7, 14, 30, 60, 90)]) +
              '</form>' + form_actions('<button class="btn btn-neutral" type="button" id="pRes">Reset</button>', '<button class="btn btn-primary" type="button" id="pSave">Save policy</button>'),
              'Set by your organisation, within the limits of the platform', right=ro('the limits are set by the platform administrator'))
limits = card('Limits set by the platform', kvs(('Shortest keeping period', f'{MIN_Y} years'), ('Longest keeping period', f'{MAX_Y} years'), ('Shortest restore window', f'{MIN_D} days'), ('Longest restore window', f'{MAX_D} days')) +
              '<p class="muted" style="margin:12px 0 0;font-size:var(--fs-2)">A value outside these limits is refused. Ask the platform administrator if you need another limit.</p>', 'You cannot change these')

pol = split(policy, limits) + \
      assume('Seven years and 30 days are the starting values, set by the tenant within the platform minimum and maximum. Shortening the period asks for a confirmation. The legal adviser confirms the figures.', ['P-D7', 'T-D10']) + \
      '<div class="note-box"><b>Audit</b>Each removal, hold and release is written to the ' + a('audit trail', 'WF-18') + '.</div>'

def drow(name, kind, due, hold):
    badge_h = st('On hold', 'b-warning') if hold else '<span class="muted">No</span>'
    btn_h = btn('Release hold', 'btn-neutral', 'undo', 'data-hold="1"') if hold else btn('Put on hold', 'btn-neutral', 'lock', 'data-hold="0"')
    return ('dr', [f'<b>{name}</b>', kind, f'<span class="mono">{due}</span>', f'<span class="hb">{badge_h}</span>', f'<span class="hbtn">{btn_h}</span>'])

due = card('Due to be removed', tbl(['Document', 'Type', 'Due to be removed on', 'Legal hold', 'act:Actions'],
           [drow('Annual report 2019.pdf', 'Report', '20 Dec 2026', False), drow('Society rules 2019.pdf', 'Rules', '15 Jan 2027', False), drow('Minutes Dec 2019.pdf', 'Minutes', '02 Jan 2027', True)]) + pager(3, 3, 1, 1, 'documents'),
           'Listed ahead of the date so a person can review them. A document on legal hold is never removed by any route.', right=a('Open documents', 'WF-24', cls='btn btn-neutral sm') + ro('a document on hold is never removed'), pad=False)
due = due + '<div class="note-box"><b>Audit</b>Every hold and release is written to the audit trail with your name.</div>'

def brow(name, who, on, until, hold, kind):
    h = st('On hold', 'b-warning') if hold else '<span class="muted">No</span>'
    if kind == 'ok':
        acts = opn('Restore', 'rcM', 'btn-neutral', 'undo') + opn('Remove for good', 'pgM', 'btn-neutral', 'x')
    elif kind == 'hold':
        acts = opn('Restore', 'rcM', 'btn-neutral', 'undo') + opn('Remove for good', 'hdM', 'btn-neutral', 'x')
    else:
        acts = opn('Restore', 'exM', 'btn-neutral', 'undo') + opn('Remove for good', 'pgM', 'btn-neutral', 'x')
    until_html = f'<span class="mono">{until}</span>' + (' ' + st('Window ended', 'b-neutral') if kind == 'gone' else '')
    return ('br', [f'<b>{name}</b>', who, f'<span class="mono">{on}</span>', until_html, h, f'<span class="row-flex" style="justify-content:flex-end">{acts}</span>'])

bin_ = card('Recycle bin', tbl(['Document', 'Deleted by', 'Deleted on', 'Can be restored until', 'Legal hold', 'act:Actions'],
            [brow('Old circular.pdf', 'Meera Shah', '09 Dec 2026', '08 Jan 2027', False, 'ok'), brow('Minutes Oct.pdf', 'Meera Shah', '02 Dec 2026', '01 Jan 2027', True, 'hold'),
             brow('Draft notice.pdf', 'Imran Qureshi', '05 Nov 2026', '05 Dec 2026', False, 'gone')]) + pager(3, 3, 1, 1, 'deleted documents'),
            'Deleted documents can be restored within the restore window (30 days). Remove for good cannot be undone.', right=ro('a removal is recorded and cannot be changed'), pad=False) + \
      '<div class="note-box"><b>Audit</b>Each restore and each removal for good is written to the audit trail.</div>'
due_empty = card('Due to be removed', empty('Nothing is due to be removed', 'Documents appear here ahead of their removal date, so you can review them.', 'checkC'), 'Listed ahead of the date')
bin_empty = card('Recycle bin', empty('The recycle bin is empty', 'Deleted documents wait here until the restore window ends.', 'inbox'), 'Deleted documents can be restored within the restore window')

main = crumbs('Documents', 'Retention and Recycle Bin') + head('Retention and Recycle Bin', 'Set how long documents are kept, review what is due to be removed and restore deleted ones.') + susp + \
    subtabs(('policy', 'Retention policy'), ('due', 'Due to be removed'), ('bin', 'Recycle bin')) + views(policy=pol, due=due, bin=bin_, dueempty=due_empty, binempty=bin_empty)

modals = modal('shM', 'Shorten the retention period?', alert('warning', 'Shorter than the current 7 years', 'Changing from 7 years to 5 years makes 112 documents due for removal at once. They are listed under Due to be removed so you can review them. The change is recorded in the audit trail.', 'alert') +
               '<p style="margin:8px 0 0">' + dec('T-D10') + '</p>',
               '<button class="btn btn-neutral" type="button" data-close="shM">Keep 7 years</button><button class="btn btn-primary" type="button" id="shGo">Shorten to 5 years</button>') + \
    modal('rcM', 'Restore Old circular.pdf?', '<p style="margin:0">The document returns to the Documents list with the status it had before it was deleted. The restore is recorded in the audit trail.</p>',
          '<button class="btn btn-neutral" type="button" data-close="rcM">Cancel</button><button class="btn btn-primary" type="button" id="rcGo">Restore</button>') + \
    modal('exM', 'Draft notice.pdf can no longer be restored', alert('warning', 'The restore window ended', 'The document was deleted on 05 Nov 2026 and could be restored until 05 Dec 2026 (30 days). It is removed for good at the next clean-up. Documents are never restored after the window ends.', 'alert') +
          '<p class="muted" style="margin:8px 0 0">If you need it back, ask the platform administrator. ' + dec('T-D12') + '</p>', '<button class="btn btn-primary" type="button" data-close="exM">Close</button>') + \
    modal('hdM', 'Minutes Oct.pdf cannot be removed', alert('danger', 'Removal refused: legal hold', 'A document on legal hold is never removed by any route. Release the hold first, then remove it. The refusal is recorded in the audit trail.', 'alert'),
          '<button class="btn btn-neutral" type="button" data-close="hdM">Close</button><button class="btn btn-primary" type="button" id="hdGo">Release hold</button>') + \
    modal('pgM', 'Remove Old circular.pdf for good?', alert('danger', 'This cannot be undone', 'The document and its versions are removed and cannot be restored. The removal is recorded in the audit trail.', 'alert'),
          '<button class="btn btn-neutral" type="button" data-close="pgM">Cancel</button><button class="btn btn-danger" type="button" id="pgGo">Remove for good</button>')
js = r"""
var SAVED = {y: 7, d: 30};
function num(v) { return parseInt(v, 10); }
$('pRes').onclick = function () { $('py').value = '7 years'; $('pd').value = '30 days'; };
$('pSave').onclick = function () {
  var y = num($('py').value), d = num($('pd').value);
  if (y < SAVED.y || d < SAVED.d) { A.open('shM'); return; }
  SAVED = {y: y, d: d}; A.toast('success', 'Policy saved', 'The change is recorded in the audit trail.');
};
$('shGo').onclick = function () { A.close('shM'); SAVED = {y: 5, d: num($('pd').value)}; $('py').value = '5 years'; A.toast('success', 'Policy saved', '112 documents are now due to be removed. Recorded in the audit trail.'); };
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-hold]'); if (!b) return;
  var tr = b.closest('tr'), on = b.getAttribute('data-hold') === '0', nm = tr.cells[0].textContent;
  tr.querySelector('.hb').innerHTML = on ? '<span class="badge b-warning">On hold</span>' : '<span class="muted">No</span>';
  tr.querySelector('.hbtn').innerHTML = '<button type="button" class="btn btn-neutral sm" data-hold="' + (on ? 1 : 0) + '">' + (on ? 'Release hold' : 'Put on hold') + '</button>';
  A.toast('success', on ? nm + ' is on hold' : 'Hold released on ' + nm, 'It is recorded in the audit trail.');
});
$('rcGo').onclick = function () { A.close('rcM'); A.toast('success', 'Old circular.pdf restored', 'It is back in the Documents list. Recorded in the audit trail.'); };
$('pgGo').onclick = function () { A.close('pgM'); A.toast('success', 'Old circular.pdf removed for good', 'Recorded in the audit trail.'); };
$('hdGo').onclick = function () { A.close('hdM'); A.toast('success', 'Hold released on Minutes Oct.pdf', 'You can now remove it. Recorded in the audit trail.'); };
window.onState = function (s) { $('suBan').hidden = s !== 'suspended'; };
"""
page('HF-TADM-27-retention-and-recycle-bin.html', 'Retention and Recycle Bin', 'wf-27', sid('27'), 'wf-27-retention-and-recycle-bin.html',
     states(('policy', 'Policy'), ('due', 'Due to be removed'), ('bin', 'Recycle bin'), ('shorten-confirm', 'Shorten the period', 'policy', 'shM'), ('restore-confirm', 'Restore confirmation', 'bin', 'rcM'),
            ('restore-expired', 'Restore no longer possible', 'bin', 'exM'), ('hold-refused', 'Removal refused (legal hold)', 'bin', 'hdM'), ('purge-confirm', 'Remove for good', 'bin', 'pgM'),
            ('due-empty', 'Nothing due to be removed', 'dueempty'), ('bin-empty', 'Recycle bin empty', 'binempty'), ('suspended', 'Tenant suspended', 'policy')),
     main, modals, js, desc='Set how long documents are kept, review what is due to be removed and restore deleted documents.')
