from hfkit import *
from hfx import *

susp = '<div id="suBan" hidden class="rb">' + banner('<strong>Suspended - no new documents or jobs.</strong> Feedback can still be read and answered. ' + dec('P-D8', True)) + '</div>'
filters = toolbar(search('Search the feedback', 'q'), select('Status', ['Any status', 'Pending', 'Reviewed', 'Resolved'], 'fs'), select('Type', ['Any type', 'Suggestion', 'Question', 'Concern', 'General Comment'], 'ft'),
                  select('Person', ['Any person', 'Rahul', 'Meena', 'Anil', 'Priya', 'Farah', 'Kiran'], 'fp'), select('Date', ['Any date', 'Last 7 days', 'Last 30 days'], 'fd'), chips(['Past due only']).replace('aria-pressed="true"', 'aria-pressed="false"'))
sections = tiles(kpi('Open', '7', 'items', 'inbox'), kpi('Pending', '5', 'items', 'clock', 'warn'), kpi('Past due date', '2', 'items', 'alert', 'err', href='#items'), kpi('Resolved', '9', 'items', 'checkC', 'ok')) + \
    card('', filters + tbl(['Document', 'Section', 'num:Items', 'num:Open', 'act:Actions'], [
        ['<b>Bye-laws 2026</b>', '4. Voting rights', '<b>9</b>', '4', go('Open', 'items')], ['<b>Bye-laws 2026</b>', '2. Membership', '<b>5</b>', '2', go('Open', 'items')],
        ['<b>Audit report FY25</b>', 'Summary', '<b>2</b>', '1', go('Open', 'items')]]) + pager(16, 16, 1, 1, 'feedback items'), 'Busy sections stand out', pad=False) + \
    '<div class="note-box"><b>Own tenant only</b>Only the feedback of your own organisation is shown. Authors of anonymous feedback stay hidden.</div>' + \
    assume('Five working days to answer; then the tenant administrator is told. Items past their due date are marked.', ['T-D7', 'CQ-22'])
def row(i, ty, who, text, status, extra=''):
    return [f'<span class="mono">F-{i}</span>', ty, who, text + extra, st(status, 'b-warning' if status == 'Pending' else 'b-success' if status == 'Resolved' else 'b-primary'),
            opn('Reply', 'rpD') + opn('Assign', 'asD')]
items = '<div id="cwBan" hidden class="rb">' + alert('info', 'The feedback window for this document is closed', 'New feedback is refused with a clear message (FR-113.2). Existing feedback stays readable (FR-113.4) and can still be answered.', 'info') + '</div>' + \
    card('Bye-laws 2026, 4. Voting rights', filters.replace('id="q"', 'id="q2"').replace('id="fs"', 'id="fs2"').replace('id="ft"', 'id="ft2"').replace('id="fp"', 'id="fp2"').replace('id="fd"', 'id="fd2"') + tbl(['Feedback', 'Type', 'From', 'Message', 'Status', 'act:Actions'], [
        row(200, 'Concern', 'Rahul', 'The quorum figure looks different from the last version', 'Pending'), row(201, 'Question', 'Meena', 'Does this apply to tenants as well?', 'Reviewed'),
        row(202, 'Suggestion', 'Anil', 'Please explain the notice period', 'Resolved'), row(203, 'General Comment', 'Priya', 'The heading numbers do not match the contents page', 'Resolved'),
        row(204, 'Question', 'Farah', 'Can the voting age be stated clearly?', 'Pending', '<small>Owner Imran Qureshi, due 7 Dec 2026 ' + badge('Past due', 'b-danger') + '</small>'),
        row(205, 'Suggestion', 'Kiran', 'Please add an example', 'Resolved')]) + pager(9, 6, 1, 2, 'feedback items'),
         'Feedback in this section, oldest first', right=go('All sections', 'sections', 'btn-neutral', 'chevL'), pad=False) + \
    '<div class="note-box"><b>Where the place opens</b>Opens in the viewer with the client-side screens (a later stream). Not drawn here.</div>'
emp = card('', empty('No feedback yet', 'Feedback from readers appears here, grouped by document and section.', 'inbox'))
main = crumbs('Feedback', 'Feedback Console') + head('Feedback Console', 'Feedback from readers, grouped by document and section. Shows only the feedback of your own organisation, and respects the visibility rule of each document.',
        toastbtn('Export', 'info', 'The feedback with the filters applied would be downloaded as a spreadsheet.', '', 'btn-neutral', 'download', False)) + susp + views(sections=sections, items=items, empty=emp)
modals = drawer('rpD', 'Reply to Rahul', '<form id="fRp" novalidate class="stack"><div class="note-box"><b>Concern, F-200</b>The quorum figure looks different from the last version</div>' + fld('rt', 'Your reply', '', True, '', 'textarea') +
                fld('rs', 'Status after the reply', 'Reviewed', False, '', 'select', ['Pending', 'Reviewed', 'Resolved']) + '</form>',
                '<button class="btn btn-neutral" type="button" data-close="rpD">Cancel</button><button class="btn btn-primary" type="button" id="rpGo">Send reply</button>') + \
    drawer('asD', 'Assign an owner', '<form id="fAs" novalidate class="stack"><div class="note-box"><b>F-200</b>The quorum figure looks different from the last version</div>' +
           fld('ao', 'Owner', '', True, '', 'select', ['', 'Meera Shah', 'Imran Qureshi', 'Sunita Rao']) + fld('ad', 'Due date', '', True, 'Not in the past (today is 10 Dec 2026)', 'input', type='date') + '</form>',
           '<button class="btn btn-neutral" type="button" data-close="asD">Cancel</button><button class="btn btn-primary" type="button" id="asGo">Assign</button>')
js = r"""
$('rpGo').onclick = function () { if (!A.validate($('fRp'))) return; A.close('rpD'); A.toast('success', 'Reply sent to Rahul', 'Status is now ' + $('rs').value + '. It is recorded with who and when.'); };
$('asGo').onclick = function () {
  if (!A.validate($('fAs'))) return;
  if ($('ad').value < '2026-12-10') { var f = $('ad').closest('.field'); f.classList.add('invalid'); f.querySelector('.err span').textContent = 'The due date cannot be in the past.'; return; }
  A.close('asD'); A.toast('success', $('ao').value + ' now owns F-200', 'They are told by notification.');
};
window.onState = function (s) { $('suBan').hidden = s !== 'suspended'; $('cwBan').hidden = s !== 'closed-window'; };
"""
page('HF-TADM-25-feedback-console.html', 'Feedback Console', 'wf-25', sid('25'), 'wf-25-feedback-console.html',
     states(('sections', 'By section'), ('items', 'Items of a section'), ('reply', 'Reply to feedback', 'items', 'rpD'), ('assign', 'Assign an owner', 'items', 'asD'),
            ('closed-window', 'Feedback window closed', 'items'), ('empty', 'No feedback yet'), ('suspended', 'Tenant suspended', 'sections')),
     main, modals, js, desc='See the feedback of your organisation by document and section, reply and assign an owner.')
