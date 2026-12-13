"""hfx.py - project components added to the kit (S12): tabs, pagination, charts, empty state, progress, radio cards,
switch, chips, date range, decision tags, read-only mark, banner, table with row ids, status badges.
Page modules do `from hfx import *` after `from hfkit import *`. Only token variables are used (see hf-ui.css)."""
from hfkit import *

TODAY = '10 Dec 2026'
TONE = {'Active': 'b-success', 'Healthy': 'b-success', 'Published': 'b-success', 'Completed': 'b-success', 'Approved': 'b-success', 'Succeeded': 'b-success',
        'Onboarding': 'b-primary', 'Running': 'b-primary', 'Processing': 'b-primary', 'Waiting': 'b-neutral', 'Draft': 'b-neutral', 'Retired': 'b-neutral',
        'Suspended': 'b-warning', 'Slow': 'b-warning', 'Retrying': 'b-warning', 'Needs review': 'b-warning', 'Warning': 'b-warning', 'Later': 'b-neutral',
        'Failed': 'b-danger', 'Down': 'b-danger', 'Over limit': 'b-danger', 'Open': 'b-danger', 'Deleting': 'b-danger', 'Cancelled': 'b-danger', 'Expired': 'b-danger'}


def st(text, tone=None):
    return badge(text, tone or TONE.get(text, 'b-neutral'))


PO_ONLY = {'P-D1', 'P-D3', 'P-D4', 'P-D6', 'P-D8', 'P-D10', 'P-D11', 'P-D22', 'P-D27', 'T-D4', 'T-D5', 'T-D6', 'T-D9', 'T-D12', 'T-D13'}


def dec_kind(i):
    """decided = product owner only; kchsl = the product owner decided, KCHSL to confirm (an assumption until then);
    proposal = P-D9 (the 30 days is our proposal); query = a customer query that is still open."""
    if i.startswith('CQ-'):
        return 'query'
    if i == 'P-D9':
        return 'proposal'
    return 'decided' if i in PO_ONLY else 'kchsl'


def dec(i, is_open=None):
    """Decision tag. The second argument is kept for the older calls and ignored: the sheet decides the text."""
    k = dec_kind(i)
    if k == 'decided':
        return f'<span class="dec set" title="Decided by the product owner (S11)">{i} · decided - product owner</span>'
    if k == 'proposal':
        return f'<span class="dec" title="Our proposal; KCHSL confirms the number">{i} · proposal - KCHSL to confirm</span>'
    if k == 'query':
        return f'<span class="dec" title="Customer query, still open">{i} · open query</span>'
    return f'<span class="dec" title="Decided by the product owner; an assumption until KCHSL confirms">{i} · assumption - KCHSL to confirm</span>'


def assume(text, ids, is_open=None):
    """Assumption box: what is drawn, which decision it comes from and its status."""
    tags = ' '.join(dec(i) for i in ids)
    settled = all(dec_kind(i) == 'decided' for i in ids)
    return f'<div class="assume{" set" if settled else ""}">{ic("info")}<div>{text} {tags}</div></div>'


def ro(reason):
    return f'<span class="ro">{ic("lock", "sm")}Read only: {reason}</span>'


def banner(text, action=''):
    return f'<div class="banner"><span>{text}</span>{action}</div>'


def subtabs(*items):
    """subtabs(('cost','Cost'),('cache','Cache')): buttons that open the state with the same id."""
    return '<div class="sub-tabs" role="tablist">' + ''.join(
        f'<button type="button" role="tab" data-go="{i}" aria-selected="false">{l}</button>' for i, l in items) + '</div>'


def btn(text, cls='btn-neutral', icon='', extra='', sm=True):
    return f'<button type="button" class="btn {cls}{" sm" if sm else ""}" {extra}>{ic(icon) if icon else ""}{text}</button>'


def go(text, state, cls='btn-neutral', icon='', sm=True):
    return btn(text, cls, icon, f'data-go="{state}"', sm)


def opn(text, modal, cls='btn-neutral', icon='', sm=True):
    return btn(text, cls, icon, f'data-open="{modal}"', sm)


def toastbtn(text, tone, title, body='', cls='btn-neutral', icon='', sm=True):
    t = title.replace("'", "\\'")
    b = body.replace("'", "\\'")
    return btn(text, cls, icon, f'onclick="HF.toast(\'{tone}\',\'{t}\',\'{b}\')"', sm)


def toolbar(*items):
    return '<div class="toolbar">' + ''.join(items) + '</div>'


def search(ph='Search', id=''):
    return f'<label class="search"><span class="sr-only">{ph}</span>{ic("search")}<input class="input" type="search" placeholder="{ph}"{" id=" + chr(34) + id + chr(34) if id else ""}></label>'


def select(label, options, id='', val=''):
    o = ''.join(f'<option{" selected" if x == val else ""}>{x}</option>' for x in options)
    return f'<label class="sr-only" for="{id}">{label}</label><select class="select" id="{id}" aria-label="{label}">{o}</select>' if id else f'<select class="select" aria-label="{label}">{o}</select>'


def daterange(a='01 Nov 2026', b='30 Nov 2026', label='Period'):
    return (f'<span class="daterange" role="group" aria-label="{label}"><label class="sr-only">From</label><input class="input" value="{a}" aria-label="From date">'
            f'<span class="muted">to</span><input class="input" value="{b}" aria-label="To date"><button type="button" class="btn btn-neutral sm" aria-label="Open calendar">{ic("calendar")}</button></span>')


def chips(items, on=0):
    return '<div class="chips">' + ''.join(f'<button type="button" class="chip" aria-pressed="{"true" if i == on else "false"}" onclick="this.parentNode.querySelectorAll(\'.chip\').forEach(function(c){{c.setAttribute(\'aria-pressed\',\'false\')}});this.setAttribute(\'aria-pressed\',\'true\')">{t}</button>' for i, t in enumerate(items)) + '</div>'


def switch(id, label, on=False, hint='', disabled=False):
    return (f'<label class="switch"><input type="checkbox" id="{id}"{" checked" if on else ""}{" disabled" if disabled else ""}><span class="track"></span>'
            f'<span class="lbl"><b>{label}</b>{"<small>" + hint + "</small>" if hint else ""}</span></label>')


def rcards(name, items, on=0):
    """items: (title, text[, disabled])."""
    out = ''
    for i, it in enumerate(items):
        dis = len(it) > 2 and it[2]
        out += f'<label class="rcard"><input type="radio" name="{name}"{" checked" if i == on else ""}{" disabled" if dis else ""}><b>{it[0]}</b><small>{it[1]}</small></label>'
    return f'<fieldset class="rcards">{out}</fieldset>'


def progress(label, text, pct, tone=''):
    return f'<div class="progress"><div class="row"><span>{label}</span><span class="muted">{text}</span></div><div class="bar {tone}" role="progressbar" aria-valuenow="{pct}" aria-valuemin="0" aria-valuemax="100" aria-label="{label}"><i style="width:{pct}%"></i></div></div>'


def empty(title, text, icon='file', action=''):
    return f'<div class="empty"><span class="ico" data-icon="{icon}"></span><h3>{title}</h3><p>{text}</p>{action}</div>'


def rerun_off(reason='Limit reached - ask the platform administrator'):
    """Re-run shown as unavailable (re-run limit reached, P-D17): muted, aria-disabled, with the reason beside it."""
    return f'<span class="rr-off"><button type="button" class="btn btn-neutral sm" aria-disabled="true" title="{reason}">{ic("refresh")}Re-run</button><span class="why">{reason}</span></span>'


def pager(total, shown, page=1, pages=3, noun='records'):
    prev = f'<button type="button" disabled aria-label="Previous page">{ic("chevL", "sm")}</button>' if page == 1 else f'<button type="button" aria-label="Previous page">{ic("chevL", "sm")}</button>'
    nxt = f'<button type="button" aria-label="Next page">{ic("chevR", "sm")}</button>' if page < pages else f'<button type="button" disabled aria-label="Next page">{ic("chevR", "sm")}</button>'
    if pages <= 7:
        seq = list(range(1, pages + 1))
    else:
        keep = {1, pages} | {i for i in range(page - 1, page + 2) if 1 <= i <= pages}
        if page <= 2:
            keep |= {1, 2, 3}
        if page >= pages - 1:
            keep |= {pages - 2, pages - 1, pages}
        seq, last = [], 0
        for i in sorted(keep):
            if i - last > 1:
                seq.append(None)
            seq.append(i)
            last = i
    nums = ''.join('<span class="gap" aria-hidden="true">&hellip;</span>' if i is None else f'<button type="button" aria-label="Page {i}"{" aria-current=page" if i == page else ""}>{i}</button>' for i in seq)
    return f'<div class="tbl-foot"><span>Showing {shown} of {total} {noun}</span><ul class="pager" aria-label="Pagination"><li>{prev}</li><li class="pg-nums">{nums}</li><li>{nxt}</li></ul></div>'


def tbl(headers, rows, foot='', rowcls=None):
    """Table inside a card-less wrapper; rows may carry a class by passing (cls, cells)."""
    out = []
    for r in rows:
        if isinstance(r, tuple):
            cls, cells = r
            al = [h.split(':')[0] if h.split(':')[0] in ('num', 'act') else '' for h in headers]
            out.append(f'<tr class="{cls}">' + ''.join(f'<td class="{al[i]}">{c}</td>' if al[i] else f'<td>{c}</td>' for i, c in enumerate(cells)) + '</tr>')
        else:
            out.append(r)
    return table(headers, out) + foot


# ---------- charts (inline svg, token colours only)
def _scale(vals, n=4):
    top = max(vals) if vals else 1
    for k in range(0, 9):
        for mult in (1, 2, 2.5, 5):
            st_ = mult * 10 ** k
            if st_ == int(st_) and st_ * n >= top:
                return int(st_ * n), [int(st_ * i) for i in range(n + 1)]
    return int(top), [0, int(top)]


def bars(labels, series, names=None, h=220, unit='', stacked=False, w=640):
    """Vertical bars. series: list of lists (one per series). Values are also written as text for access."""
    mx, ticks = _scale([sum(c) for c in zip(*series)] if stacked else [v for s in series for v in s])
    L, B, T = 44, h - 28, 12
    ch = B - T
    n = len(labels)
    gw = (w - L - 8) / n
    out = f'<svg class="chart" viewBox="0 0 {w} {h}" role="img" aria-label="{(names or [""])[0]} by {", ".join(labels[:3])} and more">'
    for t in ticks:
        y = B - ch * t / mx
        out += f'<line class="grid" x1="{L}" x2="{w - 8}" y1="{y:.1f}" y2="{y:.1f}"/><text x="{L - 6}" y="{y + 4:.1f}" text-anchor="end">{t:,}{unit}</text>'
    out += f'<line class="axis" x1="{L}" x2="{w - 8}" y1="{B}" y2="{B}"/>'
    k = len(series)
    for i, lab in enumerate(labels):
        x0 = L + gw * i
        if stacked:
            base = 0
            bw = gw * .55
            for j, s in enumerate(series):
                hh = ch * s[i] / mx
                out += f'<rect class="s{j + 1}" x="{x0 + (gw - bw) / 2:.1f}" y="{B - ch * base / mx - hh:.1f}" width="{bw:.1f}" height="{hh:.1f}" rx="2"><title>{lab}: {s[i]:,}{unit}</title></rect>'
                base += s[i]
        else:
            bw = gw * .7 / k
            for j, s in enumerate(series):
                hh = ch * s[i] / mx
                out += f'<rect class="s{j + 1}" x="{x0 + gw * .15 + bw * j:.1f}" y="{B - hh:.1f}" width="{bw - 2:.1f}" height="{hh:.1f}" rx="2"><title>{lab}: {s[i]:,}{unit}</title></rect>'
        out += f'<text x="{x0 + gw / 2:.1f}" y="{B + 16}" text-anchor="middle">{lab}</text>'
    out += '</svg>'
    return out + legend(names)


def lines(labels, series, names=None, h=220, unit='', w=640, lo=None, hi=None):
    vals = [v for s in series for v in s]
    mn = lo if lo is not None else 0
    mx = hi if hi is not None else _scale(vals)[0]
    L, B, T = 44, h - 28, 12
    ch = B - T
    n = len(labels)
    gw = (w - L - 16) / max(n - 1, 1)
    out = f'<svg class="chart" viewBox="0 0 {w} {h}" role="img" aria-label="{(names or [""])[0]} over {len(labels)} points">'
    for i in range(5):
        v = mn + (mx - mn) * i / 4
        y = B - ch * i / 4
        out += f'<line class="grid" x1="{L}" x2="{w - 8}" y1="{y:.1f}" y2="{y:.1f}"/><text x="{L - 6}" y="{y + 4:.1f}" text-anchor="end">{v:,.0f}{unit}</text>'
    out += f'<line class="axis" x1="{L}" x2="{w - 8}" y1="{B}" y2="{B}"/>'
    for j, s in enumerate(series):
        pts = ' '.join(f'{L + gw * i:.1f},{B - ch * (v - mn) / (mx - mn):.1f}' for i, v in enumerate(s))
        out += f'<polyline class="l{j + 1}" points="{pts}"/>'
    for i, lab in enumerate(labels):
        out += f'<text x="{L + gw * i:.1f}" y="{B + 16}" text-anchor="middle">{lab}</text>'
    return out + '</svg>' + legend(names)


def hbars(rows, unit='', w=520):
    """Horizontal bars with the value written at the end: rows (label, value, max, tone s1..s5)."""
    out = ''
    for lab, v, mx, *t in rows:
        out += f'<div class="progress"><div class="row"><span>{lab}</span><span class="muted">{v:,}{unit}</span></div><div class="bar" role="img" aria-label="{lab}: {v:,}{unit}"><i style="width:{100 * v / mx:.0f}%"></i></div></div>'
    return f'<div class="stack" style="gap:12px">{out}</div>'


def legend(names):
    if not names or len(names) < 2:
        return ''
    return '<ul class="legend">' + ''.join(f'<li><i class="s{i + 1}"></i>{n}</li>' for i, n in enumerate(names)) + '</ul>'


def kvs(*pairs):
    return '<div class="kv">' + ''.join(f'<div><span>{a}</span><b>{b}</b></div>' for a, b in pairs) + '</div>'


def dlist(*pairs):
    return '<dl class="dl">' + ''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a, b in pairs) + '</dl>'


def loading(rows=5):
    sk = ''.join('<div style="height:14px;border-radius:4px;background:var(--neutral-100);margin:14px 0;width:%d%%"></div>' % w for w in [92, 80, 88, 70, 84, 76][:rows])
    return f'<div role="status" aria-live="polite"><span class="sr-only">Loading</span>{sk}</div>'


def denied(what='this screen'):
    return card('', empty('You do not have access', f'Your account has no right to open {what}. Ask a platform administrator to give you a role.', 'lock'))


def link(text, href):
    return f'<a href="{href}">{text}</a>'


def form_actions(*items):
    return '<div class="row-flex" style="justify-content:flex-end;margin-top:8px">' + ''.join(items) + '</div>'


# ---------- navigation between the screens of this build
SLUG = {'WF-02': 'platform-dashboard', 'WF-04': 'tenants', 'WF-05': 'tenant-configuration', 'WF-06': 'isolation-keys-and-region', 'WF-07': 'users-and-roles',
        'WF-08': 'sign-in-and-application-keys', 'WF-09': 'security-settings', 'WF-10': 'ai-providers-and-routing', 'WF-11': 'prompt-library',
        'WF-12': 'ai-cost-cache-and-quality', 'WF-13': 'pipelines-and-profiles', 'WF-14': 'jobs-and-logs', 'WF-15': 'plans-and-quotas', 'WF-16': 'usage-and-billing-export',
        'WF-17': 'health-and-status', 'WF-18': 'audit-trail', 'WF-19': 'analytics', 'WF-20': 'developer-portal', 'WF-21': 'api-versions-and-limits', 'WF-22': 'engines-and-storage',
        'WF-03': 'tenant-home', 'WF-23': 'tenant-settings-and-branding', 'WF-24': 'documents', 'WF-25': 'feedback-console', 'WF-26': 'notifications-and-webhooks',
        'WF-27': 'retention-and-recycle-bin'}
BUILT_P = ['WF-02', 'WF-04', 'WF-05', 'WF-06', 'WF-07', 'WF-08', 'WF-09', 'WF-10', 'WF-11', 'WF-12', 'WF-13', 'WF-14', 'WF-15', 'WF-16', 'WF-17', 'WF-18', 'WF-19', 'WF-20', 'WF-21', 'WF-22']
BUILT_T = ['WF-03', 'WF-07', 'WF-08', 'WF-13', 'WF-14', 'WF-16', 'WF-18', 'WF-23', 'WF-24', 'WF-25', 'WF-26', 'WF-27']
FILES = {c: {wf: f'HF-{c}-{wf[3:]}-{SLUG[wf]}.html' for wf in lst} for c, lst in (('PADM', BUILT_P), ('TADM', BUILT_T))}


def href(wf, state='', code=None):
    """Link to a screen of the current IA; a screen not built yet goes to the shared placeholder page of the IA."""
    code = code or IA['code']
    if wf in FILES[code]:
        return FILES[code][wf] + (f'#{state}' if state else '')
    return f'HF-{code}-00-not-built.html#{wf.lower()}'


def a(text, wf, state='', cls=''):
    return f'<a href="{href(wf, state)}"{" class=" + chr(34) + cls + chr(34) if cls else ""}>{text}</a>'


def nb(wf):
    """Small hint on a link whose target is not built yet."""
    return '' if wf in FILES[IA['code']] else ' <span class="muted">(not built yet)</span>'


# ---------- components added for the held screens (S12b)
def picker(options, id='tp', val='', label='Viewing tenant', note=''):
    """Tenant picker bar (P-D4): one tenant at a time. First option can be 'Platform (own staff)' (P-D6)."""
    opts = ''.join(f'<option{" selected" if o == val else ""}>{o}</option>' for o in options)
    return (f'<div class="picker"><label for="{id}">{label}</label><select id="{id}" class="select-ctl">{opts}</select>'
            f'{"<span class=" + chr(34) + "muted" + chr(34) + ">" + note + "</span>" if note else ""}</div>')


def dropzone(id='dz', text='Drop a PDF here or choose a file', hint='One file at a time. PDF only.'):
    """File upload zone (single upload, T-D6)."""
    return (f'<label class="dropzone" for="{id}">{ic("file")}<b>{text}</b><span class="muted">{hint}</span>'
            f'<input id="{id}" type="file" accept="application/pdf" class="visually-hidden"></label>')


def stepper(steps):
    """steps: (state done|cur|err|todo, title, detail). Vertical list of processing steps with times and results."""
    mk = {'done': '&#10003;', 'cur': '&#8226;', 'err': '!', 'todo': ''}
    return '<ol class="stepper">' + ''.join(f'<li class="{s}"><span class="sd" aria-hidden="true">{mk[s]}</span><div><b>{t}</b><span>{d}</span></div></li>' for s, t, d in steps) + '</ol>'


def ptabs(prefix, *items):
    """Tabs inside a panel or dialog; no state change. Pair with ptab_view(prefix, id, html) and PTABS_JS."""
    return f'<div class="ptabs" role="tablist" data-pt="{prefix}">' + ''.join(
        f'<button type="button" role="tab" data-pt-go="{prefix}:{i}" aria-selected="{"true" if k == 0 else "false"}">{t}</button>' for k, (i, t) in enumerate(items)) + '</div>'


def ptab_view(prefix, id, html, first=False):
    return f'<div data-pt-view="{prefix}:{id}"{"" if first else " hidden"}>{html}</div>'


PTABS_JS = r"""
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-pt-go]'); if (!b) return;
  var p = b.getAttribute('data-pt-go').split(':'), pre = p[0], id = p[1];
  [].forEach.call(document.querySelectorAll('[data-pt="' + pre + '"] [data-pt-go]'), function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
  [].forEach.call(document.querySelectorAll('[data-pt-view^="' + pre + ':"]'), function (v) { v.hidden = v.getAttribute('data-pt-view') !== pre + ':' + id; });
});
window.ptabOpen = function (pre, id) { var b = document.querySelector('[data-pt-go="' + pre + ':' + id + '"]'); if (b) b.click(); };
"""


def suspended_banner(id='suBan', what='Viewing, restore, removal and the audit trail stay available.'):
    """P-D8 banner for the tenant screens (hidden until the 'suspended' state shows it)."""
    return f'<div id="{id}" hidden class="rb">' + banner('<strong>Suspended - no new documents or jobs.</strong> ' + what + ' ' + dec('P-D8'), '') + '</div>'
