from hfkit import *
from hfx import *

bw = '<div id="bwBanner" hidden class="rb">' + alert('warning', 'KCHSL is close to its AI budget', 'AI cost this month for KCHSL (first tenant) is Rs 1,650, which is 82% of the budget of Rs 2,000. The budget figure is illustrative and not agreed (P-D20).', 'alert') + '</div>'
cost = (bw + tiles(kpi('AI use this month', '2.7 M', 'tokens', 'layers'), kpi('Cost this month', 'Rs 1,745', 'to ' + TODAY, 'chart'), kpi('Answered from cache', '22%', 'Open Cache', 'refresh', href='#cache'), cols=3) +
        card('Cost by month', bars(['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec*'], [[3900, 4600, 5300, 6200, 7400, 1745]], ['Cost in Rs'], unit='') +
             '<p class="help" style="margin:8px 0 0">* December to ' + TODAY + '. Illustrative figures.</p>', 'Last six months') +
        card('By tenant and feature', toolbar(select('Tenant', ['All tenants', 'KCHSL', 'Deepmindz Demo'], 'ct'), daterange('01 Dec 2026', '10 Dec 2026'), '<span style="flex:1"></span>' + opn('Price tables', 'priceD') + toastbtn('Export', 'info', 'The cost report would be downloaded as a spreadsheet.', '', 'btn-neutral', 'download')) +
             tbl(['Tenant', 'Feature', 'num:Tokens', 'num:Cost'], [['KCHSL (first tenant)', 'Structure', '1.9 M', 'Rs 1,240'], ['KCHSL (first tenant)', 'Summarise', '0.6 M', 'Rs 410'], ['Deepmindz Demo', 'Answer a question', '0.2 M', 'Rs 95']]) + pager(3, 3, 1, 1, 'rows'),
             'Tokens used and cost for each tenant and feature', pad=False) +
        assume('Prices are entered by the platform administrator; the accuracy bar is set per document type.', ['P-D20']))
cc = '<div id="ccBanner" hidden class="rb">' + alert('success', 'Cache cleared', 'No reused answers are kept. The next requests go to the model and fill the cache again.', 'checkC') + '</div>'
cache = cc + card('Reuse of earlier answers', '<div class="form-grid">' + fld('keep', 'Keep a reused answer for', '30 days', False, '', 'select', ['7 days', '14 days', '30 days', '90 days']) + '</div>' +
                  '<div style="margin-top:16px">' + switch('mk', 'Mark reused answers in cost and quality reports', True) + '</div>' +
                  kvs(('Answers reused this month', '1,980'), ('Time saved', '4 h 10 min'), ('Share from cache', '22%')) +
                  '<div class="row-flex" style="margin-top:16px">' + toastbtn('Save', 'success', 'Cache settings saved', 'Reused answers are kept for 30 days.', 'btn-primary', '', False) + opn('Clear cache', 'ccM', 'btn-danger-outline', '', False) + '</div>',
                  'An answer is reused only for the same instruction, model and input, and never across tenants')
quality = card('Golden sets', tbl(['Set', 'Prompt version', 'num:Accuracy now', 'num:Before', 'Result', 'act:Actions'], [
    ['<b>Bye-laws set (40 documents)</b>', '<span class="mono">v7</span>', '94%', '91%', st('Better', 'b-success'), opn('Run a set', 'runD')],
    ['<b>Tender set (25 documents)</b>', '<span class="mono">v3</span>', '88%', '88%', st('Same', 'b-neutral'), opn('Run a set', 'runD')]]),
    'Test documents with their correct answers; the result is read when deciding whether a new version is good enough', right=opn('Run a set', 'runD', 'btn-primary'), pad=False)
guard = card('Guardrail actions', kvs(('Blocked this month', '2'), ('Masked this month', '1')) + '<div style="margin-top:16px"></div>', 'Checks that block secrets or unsafe content; each action is recorded and the document is flagged for a person', pad=True) + \
    card('', tbl(['When', 'Tenant', 'What was found', 'Action', 'act:Actions'], [
        ['Today 10:12', 'KCHSL', 'Instruction hidden in text', 'Blocked, sent to review', a('Audit trail', 'WF-18')],
        ['Today 09:03', 'KCHSL', 'Personal data masked', 'Masked before sending', a('Audit trail', 'WF-18')]]), pad=False)
main = crumbs('AI Models', 'AI Cost, Cache and Quality') + head('AI Cost, Cache and Quality', 'Cost and quality by tenant and feature, with the guardrails that stop unsafe answers.') + \
    subtabs(('cost', 'Cost'), ('cache', 'Cache'), ('quality', 'Quality'), ('guardrails', 'Guardrails')) + views(cost=cost, cache=cache, quality=quality, guardrails=guard)
modals = drawer('priceD', 'Price tables', '<p class="muted" style="margin:0 0 12px">Prices are entered by the platform administrator (P-D20). The figures are illustrative.</p>' +
                tbl(['Provider', 'num:Price per million tokens'], [['Provider A (cloud)', 'Rs 650'], ['Provider B (cloud)', 'Rs 420'], ['Local model set', 'Rs 0 (own hardware)']]),
                '<button class="btn btn-neutral" type="button" data-close="priceD">Close</button>') + \
    drawer('runD', 'Run a golden set', '<p class="muted" style="margin:0 0 12px">The set is run with its current prompt version and the accuracy is compared with before.</p><form id="fRun" novalidate>' +
           fld('rs', 'Set', 'Bye-laws set (40 documents)', True, '', 'select', ['Bye-laws set (40 documents)', 'Tender set (25 documents)']) + '</form>',
           '<button class="btn btn-neutral" type="button" data-close="runD">Cancel</button><button class="btn btn-primary" type="button" id="runGo">Run now</button>') + \
    modal('ccM', 'Clear the cache?', '<p style="margin:0">All reused answers are removed. The next requests go to the model, which costs more until the cache fills again. The action is recorded in the audit trail.</p>',
          '<button class="btn btn-neutral" type="button" data-close="ccM">Cancel</button><button class="btn btn-danger" type="button" id="ccGo">Clear cache</button>')
js = r"""
$('runGo').onclick = function () { if (!A.validate($('fRun'))) return; A.close('runD'); A.toast('success', 'Set was run with its current prompt version', 'Accuracy is now 95% (was 94%).'); };
$('ccGo').onclick = function () { A.close('ccM'); A.state('cache-cleared'); };
window.onState = function (s) { $('bwBanner').hidden = s !== 'budget-warning'; $('ccBanner').hidden = s !== 'cache-cleared'; };
"""
page('HF-PADM-12-ai-cost-cache-and-quality.html', 'AI Cost, Cache and Quality', 'wf-12', sid('12'), 'wf-12-ai-cost-cache-and-quality.html',
     states(('cost', 'Cost'), ('cache', 'Cache'), ('quality', 'Quality'), ('guardrails', 'Guardrails'), ('budget-warning', 'Budget warning', 'cost'), ('cache-cleared', 'Cache cleared', 'cache'), ('clear-cache', 'Clear the cache', 'cache', 'ccM')),
     main, modals, js, desc='See what the AI costs, what is reused and how good the answers are.')
