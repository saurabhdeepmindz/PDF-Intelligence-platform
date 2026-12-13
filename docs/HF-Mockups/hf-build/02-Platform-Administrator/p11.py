from hfkit import *
from hfx import *

def ver_row(v, saved, by, status, state, act):
    return [f'<b>{v}</b>', saved, by, st(status), state, act]

lst = card('', tbl(['Task', 'Document type', 'Version', 'Status', 'Source', 'act:Actions'], [
    ['<b>Build the section structure</b>', 'Bye-laws', '<span class="mono">v7</span>', st('Approved'), 'Platform', go('Open', 'versions')],
    ['<b>Build the section structure</b>', 'Tender', '<span class="mono">v3</span>', st('Approved'), 'Platform', go('Open', 'versions')],
    ['<b>Summarise a document</b>', 'Any', '<span class="mono">v4</span>', st('Draft'), badge('KCHSL override', 'b-primary'), go('Open', 'versions')],
    ['<b>Answer a question</b>', 'Any', '<span class="mono">v2</span>', st('Approved'), 'Platform', go('Open', 'versions')]]) + pager(4, 4, 1, 1, 'prompts'), pad=False) + \
    assume('The platform administrator approves a new prompt version; tenants cannot change shared prompts.', ['P-D19'])
vers = ('<div id="dkBanner" hidden class="rb">' + alert('warning', 'v8 stayed a draft', 'Its test run scored lower than v7 (91% against 94%), so it was not approved and live documents do not use it. Edit the instruction and test again, or keep v7.', 'alert') + '</div>' +
        card('Versions', tbl(['Version', 'Saved', 'By', 'Status', 'State', 'act:Actions'], [
            ver_row('v7', 'Today', 'Meera', 'Approved', 'In use', opn('View text', 'txtD')),
            ver_row('v6', '3 Dec 2026', 'Imran', 'Approved', 'Earlier', opn('View text', 'txtD') + opn('Switch back', 'sbM')),
            ver_row('v5', '19 Nov 2026', 'Meera', 'Approved', 'Earlier', opn('View text', 'txtD') + opn('Switch back', 'sbM'))]),
             'Every change creates a new version; each AI result records the version that made it. An approved version is read only.', right=ro('approved versions cannot be changed'), pad=False) +
        card('Answer format', '<div class="form-grid">' + fld('rep', 'Repair attempts before the result is marked failed', '2', False, 'How many times the platform asks the model to correct an answer in the wrong shape', 'input') + '</div>' +
             '<div style="margin-top:12px">' + toastbtn('Save', 'success', 'Repair attempts set to 2', 'A result that still breaks the format after that is marked failed.', 'btn-primary') + '</div>', 'Every answer must follow a set structure') +
        assume('The platform administrator approves; the Approve for use button is drawn for that role.', ['P-D19']))
acts = opn('Compare versions', 'cmpD', 'btn-neutral', '', False) + opn('Test run', 'trD', 'btn-neutral', '', False) + toastbtn('Approve for use', 'success', 'v7 is approved and in use', 'Each AI result records the version that made it.', 'btn-primary', '', False) + go('Back to library', 'list', 'btn-neutral', '', False)
main = crumbs('AI Models', 'Prompt Library') + '<div id="plHead">' + head('Prompt Library', 'A prompt is never overwritten. Each change becomes a new version that can be tested and rolled back.',
        opn('New prompt', 'npD', 'btn-primary', 'plus', False)) + '</div><div id="pvHead" hidden>' + head('Build the section structure (Bye-laws)', 'Version history', acts) + '</div>' + views(list=lst, versions=vers)
modals = drawer('npD', 'New prompt', '<form id="fNp" novalidate class="stack"><p class="muted" style="margin:0">Saved as a draft; it is used only after approval.</p>' +
        fld('nt', 'Task', '', True, 'For example: Extract the key dates', 'input') + fld('nd', 'Document type', 'Any', False, '', 'select', ['Any', 'Bye-laws', 'Tender', 'Report', 'Register', 'Circular']) +
        fld('ni', 'Instruction', '', True, '', 'textarea') + '</form>',
        '<button class="btn btn-neutral" type="button" data-close="npD">Cancel</button><button class="btn btn-primary" type="button" id="npGo">Save draft</button>') + \
    drawer('cmpD', 'Compare versions', '<div class="form-grid">' + fld('ca', 'Version A', 'v7', False, '', 'select', ['v7', 'v6', 'v5']) + fld('cb', 'Version B', 'v6', False, '', 'select', ['v7', 'v6', 'v5']) + '</div>' +
           '<div class="stack" style="margin-top:16px"><div class="note-box"><b>Instruction text differs between v7 and v6.</b></div>'
           '<div class="note-box"><b>v7</b>Instruction text of version 7. Follow the answer format exactly.</div><div class="note-box"><b>v6</b>Instruction text of version 6. Follow the answer format exactly.</div></div>',
           '<button class="btn btn-neutral" type="button" data-close="cmpD">Close</button>') + \
    drawer('trD', 'Test run result', '<p class="muted" style="margin:0 0 12px">A draft (v8) was run on the golden set before approval.</p>' + tbl(['Set', 'Version', 'num:Accuracy now', 'num:Before', 'Result'], [
        ['Bye-laws set (40 documents)', '<span class="mono">v8 (draft)</span>', '91%', '94%', st('Worse', 'b-danger')]]) +
        '<div class="note-box" style="margin-top:12px">Worse results: v8 stays a draft and is not used by live documents.</div>',
        '<button class="btn btn-neutral" type="button" data-close="trD">Close</button>' + toastbtn('Keep as draft', 'info', 'v8 stays a draft', 'It is not used by live documents.', 'btn-primary', '', False)) + \
    modal('sbM', 'Use v6 again?', '<p style="margin:0">New AI results will use v6. Earlier results keep the version that made them. The switch is one step and is recorded.</p>',
          '<button class="btn btn-neutral" type="button" data-close="sbM">Cancel</button><button class="btn btn-primary" type="button" id="sbGo">Use v6</button>') + \
    drawer('txtD', 'Instruction text', '<div class="stack"><div>' + ro('this version is approved') + '</div><div class="note-box">Instruction text of this version. Follow the answer format exactly.</div></div>', '<button class="btn btn-neutral" type="button" data-close="txtD">Close</button>')
js = r"""
$('npGo').onclick = function () { if (!A.validate($('fNp'))) return; A.close('npD'); A.toast('success', 'Prompt saved as version 1 (draft)', 'It is used only after it is approved.'); };
$('sbGo').onclick = function () { A.close('sbM'); A.toast('success', 'v6 is in use again'); };
window.onState = function (s, v) {
  $('plHead').hidden = v !== 'list'; $('pvHead').hidden = v !== 'versions';
  $('dkBanner').hidden = s !== 'draft-kept';
};
"""
page('HF-PADM-11-prompt-library.html', 'Prompt Library', 'wf-11', sid('11'), 'wf-11-prompt-library.html',
     states(('list', 'Prompts'), ('versions', 'Versions of a prompt'), ('compare', 'Compare two versions', 'versions', 'cmpD'), ('test-result', 'Test run result', 'versions', 'trD'),
            ('draft-kept', 'Draft kept (not approved)', 'versions'), ('switch-back', 'Switch back', 'versions', 'sbM')),
     main, modals, js, desc='Review prompts and their versions, test and approve a new version, or switch back.')
