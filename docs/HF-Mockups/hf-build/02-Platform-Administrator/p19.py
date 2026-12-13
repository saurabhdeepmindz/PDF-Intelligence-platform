from hfkit import *
from hfx import *

M = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']
period = toolbar(select('Period', ['Last 6 months', 'Last 3 months'], 'per'), chips(['By period', 'By tenant', 'By document type', 'By step']), '<span style="flex:1"></span>' +
                 toastbtn('Export figures', 'info', 'The figures would be downloaded as a spreadsheet.', '', 'btn-neutral', 'download'))
proc = tiles(kpi('Documents processed', '17,400', 'Jun to Nov 2026', 'file'), kpi('Success rate', '97.6%', '', 'checkC', 'ok'), kpi('Average time', '4.2 min', '', 'clock'), kpi('Needing text recognition', '31%', '', 'search')) + \
    card('Documents per month', bars(M, [[1900, 2300, 2700, 3100, 3500, 3900]], ['Documents']), 'By period, tenant, document type and step', right=toastbtn('Table view', 'info', 'The table view lists the same figures by month.', '', 'btn-neutral') + toastbtn('Export', 'info', 'The chart data would be downloaded.', '', 'btn-neutral', 'download')) + \
    card('By step', tbl(['Step', 'num:Succeeded', 'num:Average time'], [['Validate', '99.4%', '2 s'], ['Read text', '99.1%', '14 s'], ['Text recognition', '96.8%', '85 s'], ['Structure', '94.2%', '3 min']]), pad=False)
qual = card('Accuracy', lines(M, [[70, 72, 78, 82, 88, 91]], ['Accuracy of structured results (%)'], unit='%', lo=60, hi=100), 'Confidence, reviewer corrections and the change after a new prompt version or model',
            right=toastbtn('Export', 'info', 'The chart data would be downloaded.', '', 'btn-neutral', 'download')) + \
    card('By document type', tbl(['Document type', 'num:Accuracy', 'num:Reviewer corrections', 'Level'], [['Bye-laws', '94%', '6%', st('Healthy')], ['Report', '91%', '9%', st('Healthy')], ['Register', '89%', '11%', st('Warning', 'b-warning')], ['Circular', '87%', '13%', st('Warning', 'b-warning')]]) +
         '<p class="help" style="padding:0 16px 12px;margin:0">A document type below the level the tenant sets is flagged.</p>', pad=False)
eng = card('Views, feedback and response times', bars(M, [[200, 280, 350, 330, 500, 600], [20, 31, 40, 38, 52, 66]], ['Views', 'Feedback items']), 'Per document and section; never includes content a person may not see',
           right=toastbtn('Export', 'info', 'The chart data would be downloaded.', '', 'btn-neutral', 'download')) + \
    assume('Which analytics a tenant may see, and over which periods, is a customer query (CQ-16). This screen is platform only: the tenant\'s own analytics come through the API now and a tenant Analytics screen follows in release 2 (T-D11).', ['T-D11', 'CQ-16'], True)
exp = card('Send logs, metrics and traces', '<form id="fEx" novalidate class="stack">' + fld('tool', 'Monitoring tool', 'Open standard export', False, '', 'select', ['Open standard export', 'Prometheus', 'Splunk']) +
           fld('addr', 'Address', 'https://monitor.society.example', True, '', 'input') + '<div class="note-box">If an export fails, the platform retries without losing records and reports the failure.</div>'
           '<div class="row-flex">' + btn('Save', 'btn-primary', 'check', 'id="exGo"', False) + '</div></form>', 'Only the tenant\'s own data; no document text or secrets')
nodata = card('', empty('No data yet', 'Figures appear here after the first documents have been processed.', 'chart'))
main = crumbs('Audit and Analytics', 'Analytics') + head('Analytics', 'Four views: processing, quality, engagement and an export to a monitoring tool. Platform administrator only.') + \
    subtabs(('processing', 'Processing'), ('quality', 'Quality'), ('engagement', 'Engagement'), ('export', 'Monitoring export')) + '<div id="perBar">' + period + '</div>' + \
    views(processing=proc, quality=qual, engagement=eng, export=exp, **{'no-data': nodata})
js = r"""
$('exGo').onclick = function () {
  var v = $('addr').value.trim(), f = $('addr').closest('.field');
  if (!A.validate($('fEx'))) return;
  if (!/^https?:\/\/[^\s\/]+\.[^\s]+/.test(v)) { f.classList.add('invalid'); f.querySelector('.err span').textContent = 'Enter a full web address, starting with https://'; return; }
  A.toast('success', 'Monitoring export saved', 'Logs, metrics and traces are sent to ' + v + '.');
};
window.onState = function (s, v) { $('perBar').hidden = v === 'export' || v === 'no-data'; };
"""
page('HF-PADM-19-analytics.html', 'Analytics', 'wf-19', sid('19'), 'wf-19-analytics.html',
     states(('processing', 'Processing'), ('quality', 'Quality'), ('engagement', 'Engagement'), ('export', 'Monitoring export'), ('no-data', 'No data yet')),
     main, '', js, desc='See how the platform is working, how good the answers are and how documents are used.')
