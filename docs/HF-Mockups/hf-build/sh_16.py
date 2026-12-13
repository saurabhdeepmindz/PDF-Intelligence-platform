"""sh_16.py - WF-16 Usage and Billing Export, shared by both IAs. make() reads the role from hfx.IA['code'].
PADM: every tenant (Tenant filter and column, P-D4), Usage / Monthly statements / Licences, Export for billing, issue and adjustment (P-G19).
TADM: own usage and own issued statements only, no Licences tab, no Export for billing; Export of OWN usage, recorded in the audit trail (P-D22, T-G15)."""
from hfkit import *
from hfx import *
import hfkit

NOV = [('KCHSL (first tenant)', '2,987', '74,120', '22,310', '2.4 M', '43 GB', '61,880'), ('Deepmindz Demo', '198', '3,900', '1,100', '0.1 M', '2 GB', '4,300'),
       ('Riverside Societies Federation', '0', '0', '0', '0', '0 GB', '0'), ('Hillview Co-operative', '1,320', '31,000', '9,800', '0.9 M', '17 GB', '18,200')]
DEC = [('KCHSL (first tenant)', '2,418', '61,200', '18,900', '1.9 M', '41 GB', '52,300'), ('Deepmindz Demo', '312', '4,800', '1,350', '0.1 M', '2 GB', '5,100'),
       ('Riverside Societies Federation', '0', '0', '0', '0', '0 GB', '0'), ('Hillview Co-operative', '1,044', '25,400', '7,600', '0.7 M', '17 GB', '14,700')]
HEAD = ['Documents', 'Pages', 'Text recognition pages', 'AI tokens', 'Storage', 'Calls']


def make():
    code = hfkit.IA['code']
    P = code == 'PADM'
    recbtn = lambda: opn('Records', 'rcD', 'btn-neutral', 'file')

    def usage_tbl(data, tid):
        if P:
            return tbl(['Tenant'] + ['num:' + h for h in HEAD] + ['act:Records'], [('ur', [f'<b>{r[0]}</b>'] + list(r[1:]) + [recbtn()]) for r in data])
        r = data[0]
        rows = [('', [f'<b>{h}</b>', r[i + 1], recbtn()]) for i, h in enumerate(HEAD)]
        return tbl(['Measure', 'num:Used', 'act:Records'], rows)

    def usage_view(data, running):
        note = ''
        if running:
            note = alert('warning', 'Not final', 'December is not complete. These figures are running totals to 10 Dec 2026 and change until the month ends.', 'alert')
        per = select('Period', ['Nov 2026 (complete)', 'Dec 2026 (to 10 Dec, not final)'], 'per2' if running else 'per', 'Dec 2026 (to 10 Dec, not final)' if running else 'Nov 2026 (complete)')
        tb = toolbar(per, *( [select('Tenant', ['All tenants', 'KCHSL (first tenant)', 'Deepmindz Demo', 'Riverside Societies Federation', 'Hillview Co-operative'], 'ft2' if running else 'ft')] if P else [] ))
        tail = ''
        if P:
            tail = assume('The platform administrator sees every tenant with a Tenant filter and column; export for billing is a spreadsheet with one line per tenant and month (data feed later).', ['P-D4', 'P-D21', 'CQ-14'])
        else:
            tail = assume('You see your own usage only. You can export your own usage; each export is recorded in the audit trail.', ['P-D22'])
        t = usage_tbl(data, 'u')
        return ('<div class="rb">' + note + '</div>' if running else '') + card('Usage' + (' of every tenant' if P else ' of KCHSL'), tb + t + '<div class="tbl-foot"><span>Every figure can be traced to the records behind it.' +
                (' <span class="badge b-warning">Not final</span>' if running else ' <span class="badge b-success">Complete</span>') + '</span></div>', 'Documents, pages, text recognition pages, AI tokens, storage and calls', pad=False) + tail

    usage = usage_view(NOV, False)
    running = usage_view(DEC, True)

    # ---- statements
    def srow(t, m, s, docs, pages, on, act):
        return ('', [f'<b>{t}</b>', m, s, docs, pages, on, act])
    dl = lambda: toastbtn('Download', 'info', 'The statement would be downloaded', 'The download is recorded in the audit trail.', 'btn-neutral', 'download')
    if P:
        def stm(preparing):
            r1 = srow('KCHSL (first tenant)', 'Nov 2026', st('Being prepared', 'b-primary') if preparing else st('Ready to issue', 'b-neutral'), '2,987', '74,120', '-',
                      '<span class="muted">Preparing</span>' if preparing else opn('Issue', 'isM', 'btn-primary', 'check'))
            rows = [r1, srow('Deepmindz Demo', 'Nov 2026', st('Ready to issue', 'b-neutral'), '198', '3,900', '-', opn('Issue', 'isM', 'btn-primary', 'check')),
                    srow('KCHSL (first tenant)', 'Oct 2026', st('Issued', 'b-success'), '3,042', '77,400', '02 Nov 2026', dl() + opn('Adjustment', 'adM', 'btn-neutral', 'edit')),
                    srow('Hillview Co-operative', 'Oct 2026', st('Issued', 'b-success'), '1,260', '29,800', '02 Nov 2026', dl() + opn('Adjustment', 'adM', 'btn-neutral', 'edit'))]
            ban = alert('info', 'The statement for Nov 2026 is being prepared', 'The figures are being gathered for KCHSL. This usually takes a few minutes. Issue is available when it is ready.', 'info') if preparing else ''
            return ('<div class="rb">' + ban + '</div>' if preparing else '') + card('Monthly statements', ro('an issued statement never changes; a correction is a separate adjustment') + tbl(
                ['Tenant', 'Month', 'Status', 'num:Documents', 'num:Pages', 'Issued on', 'act:Actions'], rows), 'Issue a statement so that it cannot change', pad=False)
        statement = stm(False) + assume('Issuing a statement makes it final; a correction is a separate adjustment (W30).', ['P-D21'])
        preparing = stm(True)
    else:
        rows = [srow('KCHSL', 'Oct 2026', st('Issued', 'b-success'), '3,042', '77,400', '02 Nov 2026', dl()), srow('KCHSL', 'Sep 2026', st('Issued', 'b-success'), '2,811', '70,950', '02 Oct 2026', dl()),
                srow('KCHSL', 'Aug 2026', st('Issued', 'b-success'), '2,655', '66,100', '02 Sep 2026', dl())]
        statement = card('Monthly statements', ro('an issued statement never changes; a correction is a separate adjustment') + tbl(['Tenant', 'Month', 'Status', 'num:Documents', 'num:Pages', 'Issued on', 'act:Actions'], rows),
                         'Your issued statements. The platform administrator issues them', pad=False) + \
            assume('You see your own issued statements only; no Licences tab and no export for billing.', ['P-D22'])
        preparing = ''

    # ---- licences (platform only)
    licence = ''
    if P:
        licence = card('Licence of an on-premise installation', '<div class="stack">' + toolbar(select('Installation', ['KCHSL data centre (on-premise)', 'Pilot - Deepmindz lab'], 'inst')) +
                       ro('a licence is checked without internet and cannot be edited here') +
                       '<div id="licV">' + kvs(('Expires', '31 Mar 2027'), ('Volume', '5,000 documents per month'), ('Features', 'Ingestion, text recognition, AI structuring')) + '</div></div>',
                       'Allowed features, volume and expiry, checked without internet')

    # ---- views
    vs = dict(usage=usage, running=running, statement=statement)
    if P:
        vs['preparing'] = preparing
        vs['licence'] = licence
    exp_banner = '<div id="exBan" hidden class="rb">' + alert('success', 'Export recorded in the audit trail', ('The billing spreadsheet (one line per tenant and month) was prepared.' if P else 'Your usage spreadsheet was prepared. It contains your own usage only.') +
                                                              ' <a href="' + href('WF-18') + '">Open the audit trail</a>', 'checkC') + '</div>'
    susp = '' if P else suspended_banner()
    tabs = (('usage', 'Usage'), ('statement', 'Monthly statements')) + ((('licence', 'Licences'),) if P else ())
    exp_btn = opn('Export for billing', 'exM', 'btn-primary', 'download', False) if P else opn('Export my usage', 'exM', 'btn-primary', 'download', False)
    main = crumbs('Plans and Usage' if P else 'Usage and Audit', 'Usage and Billing Export') + head('Usage and Billing Export',
        'See what each tenant used, issue monthly statements and manage on-premise licences.' if P else 'See what your organisation used and read your monthly statements.', exp_btn) + susp + exp_banner + subtabs(*tabs) + views(**vs)

    modals = drawer('rcD', 'Records behind the figure', '<p class="muted" style="margin:0 0 12px">' + ('Sample usage records. ' if P else 'Sample usage records of your tenant. ') + 'Every figure can be traced to records like these.</p>' +
        tbl(['Time', 'Document', 'num:Pages', 'Step', 'num:Tokens'], [['<span class="mono">10 Dec 09:58</span>', 'Bye-laws 2026.pdf', '48', 'Structure', '12,400'], ['<span class="mono">10 Dec 09:41</span>', 'Minutes Nov.pdf', '12', 'Publish', '-'],
                                                                      ['<span class="mono">10 Dec 09:12</span>', 'Accounts FY25.pdf', '96', 'Text recognition', '-'], ['<span class="mono">10 Dec 08:47</span>', 'Notice - AGM.pdf', '2', 'Read text', '-']]) +
        ('<p style="margin:14px 0 0">If a count looks odd, ' + a('look into the audit trail', 'WF-18') + '.</p>' if P else ''),
        '<button class="btn btn-primary" type="button" data-close="rcD">Close</button>')
    if P:
        exfields = '<p style="margin:0 0 8px">Format: spreadsheet, one line per tenant and month. A data feed follows later.</p><p class="muted" style="margin:0">Fields: tenant, month, documents, pages, text recognition pages, AI tokens, storage, calls.</p><p style="margin:10px 0 0">' + dec('P-D21') + ' ' + dec('CQ-14') + '</p>'
        modals += modal('exM', 'Export for billing', exfields + '<p style="margin:10px 0 0">The export is recorded in the audit trail.</p>', '<button class="btn btn-neutral" type="button" data-close="exM">Cancel</button><button class="btn btn-primary" type="button" id="exGo">Export</button>')
        modals += modal('isM', 'Issue the statement for KCHSL, Nov 2026?', alert('warning', 'An issued statement cannot change', 'Check the figures first. After you issue it, a correction is a separate adjustment.', 'alert') +
                        '<p class="muted" style="margin:0">The issue is recorded in the audit trail.</p>', '<button class="btn btn-neutral" type="button" data-close="isM">Cancel</button><button class="btn btn-primary" type="button" id="isGo">Issue the statement</button>')
        modals += modal('adM', 'Adjustment to an issued statement', '<form id="fAd" novalidate class="stack"><p class="muted" style="margin:0">The issued statement stays as it was. The correction is recorded as a separate adjustment.</p>' +
                        fld('ads', 'Statement', 'KCHSL (first tenant), Oct 2026', False, '', 'select', ['KCHSL (first tenant), Oct 2026', 'Hillview Co-operative, Oct 2026']) + fld('adq', 'Change in documents', '-120', True, 'A number; a minus lowers the figure', 'input') +
                        fld('adr', 'Reason', '', True, 'Shown on the adjustment', 'input') + '</form>', '<button class="btn btn-neutral" type="button" data-close="adM">Cancel</button><button class="btn btn-primary" type="button" id="adGo">Record the adjustment</button>')
    else:
        modals += modal('exM', 'Export my usage', '<p style="margin:0 0 8px">The spreadsheet contains the usage of your organisation only.</p><p style="margin:0">Each export is recorded in the audit trail.</p><p style="margin:10px 0 0">' + dec('P-D22') + '</p>',
                        '<button class="btn btn-neutral" type="button" data-close="exM">Cancel</button><button class="btn btn-primary" type="button" id="exGo">Export</button>')
    LIC = '{"KCHSL data centre (on-premise)": ["31 Mar 2027", "5,000 documents per month", "Ingestion, text recognition, AI structuring"], "Pilot - Deepmindz lab": ["15 Feb 2027", "500 documents per month", "Ingestion, text recognition"]}'
    js = r"""
var LIC = %s;
if ($('inst')) $('inst').addEventListener('change', function () { var v = LIC[$('inst').value]; $('licV').innerHTML = '<div class="kv"><div><span>Expires</span><b>' + v[0] + '</b></div><div><span>Volume</span><b>' + v[1] + '</b></div><div><span>Features</span><b>' + v[2] + '</b></div></div>'; });
['per', 'per2'].forEach(function (i) { $(i).addEventListener('change', function () { HF.state($(i).value.indexOf('Dec') === 0 ? 'running-figure' : 'usage'); }); });
['ft', 'ft2'].forEach(function (i) { if ($(i)) $(i).addEventListener('input', function () { var t = $(i).value; [].forEach.call(document.querySelectorAll('tr.ur'), function (r) { r.hidden = !(t === 'All tenants' || r.cells[0].textContent === t); }); }); });
$('exGo').onclick = function () { A.close('exM'); HF.state('export-done'); A.toast('success', 'Export prepared', 'It is recorded in the audit trail.'); };
if ($('isGo')) $('isGo').onclick = function () { A.close('isM'); A.toast('success', 'Statement for KCHSL, Nov 2026 issued', 'It cannot change. The issue is recorded in the audit trail.'); };
if ($('adGo')) $('adGo').onclick = function () { if (!A.validate($('fAd'))) return; A.close('adM'); A.toast('success', 'Adjustment recorded', 'The issued statement is unchanged. The adjustment is recorded in the audit trail.'); };
window.onState = function (s, v) {
  $('exBan').hidden = s !== 'export-done'; var sb = $('suBan'); if (sb) sb.hidden = s !== 'suspended';
};
""" % LIC
    if P:
        st_ = states(('usage', 'Usage'), ('running-figure', 'Running figure (not final)', 'running'), ('records', 'Records behind a figure', 'usage', 'rcD'), ('statement', 'Monthly statements'),
                     ('issue-confirm', 'Issue a statement', 'statement', 'isM'), ('adjustment', 'Adjustment to an issued statement', 'statement', 'adM'), ('statement-preparing', 'Statement being prepared', 'preparing'),
                     ('licence', 'Licences'), ('export-confirm', 'Export for billing', 'usage', 'exM'), ('export-done', 'Export recorded', 'usage'))
    else:
        st_ = states(('usage', 'Usage'), ('running-figure', 'Running figure (not final)', 'running'), ('records', 'Records behind a figure', 'usage', 'rcD'), ('statement', 'Monthly statements'),
                     ('export-confirm', 'Export my usage', 'usage', 'exM'), ('export-done', 'Export recorded', 'usage'), ('suspended', 'Tenant suspended', 'usage'))
    page(f'HF-{code}-16-usage-and-billing-export.html', 'Usage and Billing Export', 'wf-16', sid('16'), 'wf-16-usage-and-billing-export.html', st_, main, modals, js,
         desc='See usage, issue monthly statements and export for billing.' if P else 'See your own usage and statements and export your own usage.')
