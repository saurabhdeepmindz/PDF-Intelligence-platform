"""gen_ia.py - writes hf-ia.json of the two IA folders (menu from the IA pictures, bell, review-page text).
Project helper: run `python gen_ia.py` then build. Edit the data here, not the generated json."""
import json, os
from decisions import DEC_P, DEC_T
from hfx import SLUG, BUILT_P, BUILT_T

HERE = os.path.dirname(os.path.abspath(__file__))
ICON = {'WF-02': 'dashboard', 'WF-03': 'dashboard', 'WF-04': 'building', 'WF-05': 'settings', 'WF-06': 'lock', 'WF-07': 'users', 'WF-08': 'key', 'WF-09': 'shield', 'WF-10': 'layers',
        'WF-11': 'file', 'WF-12': 'chart', 'WF-13': 'swap', 'WF-14': 'activity', 'WF-15': 'flag', 'WF-16': 'chart', 'WF-17': 'activity', 'WF-18': 'audit', 'WF-19': 'chart',
        'WF-20': 'help', 'WF-21': 'clip', 'WF-22': 'settings', 'WF-23': 'edit', 'WF-24': 'file', 'WF-25': 'inbox', 'WF-26': 'bell', 'WF-27': 'refresh'}
MENU_P = [('', [('WF-02', 'Platform Dashboard')]), ('Tenants', [('WF-04', 'Tenants'), ('WF-05', 'Tenant Configuration'), ('WF-06', 'Isolation, Keys and Region')]),
          ('Access and Security', [('WF-07', 'Users and Roles'), ('WF-08', 'Sign-in and Application Keys'), ('WF-09', 'Security Settings')]),
          ('AI Models', [('WF-10', 'AI Providers and Routing'), ('WF-11', 'Prompt Library'), ('WF-12', 'AI Cost, Cache and Quality')]),
          ('Processing', [('WF-13', 'Pipelines and Profiles'), ('WF-14', 'Jobs and Logs')]), ('Plans and Usage', [('WF-15', 'Plans and Quotas'), ('WF-16', 'Usage and Billing Export')]),
          ('Engines', [('WF-22', 'Engines and Storage')]), ('Developer Services', [('WF-21', 'API Versions and Limits'), ('WF-20', 'Developer Portal')]),
          ('Monitoring', [('WF-17', 'Health and Status')]), ('Audit and Analytics', [('WF-18', 'Audit Trail'), ('WF-19', 'Analytics')])]
MENU_T = [('Home', [('WF-03', 'Tenant Home'), ('WF-23', 'Tenant Settings and Branding')]), ('Documents', [('WF-24', 'Documents'), ('WF-27', 'Retention and Recycle Bin')]),
          ('People and Access', [('WF-07', 'Users and Roles'), ('WF-08', 'Sign-in and Application Keys')]), ('Processing', [('WF-13', 'Pipelines and Profiles'), ('WF-14', 'Jobs and Logs')]),
          ('Feedback', [('WF-25', 'Feedback Console')]), ('Notices', [('WF-26', 'Notifications and Webhooks')]), ('Usage and Audit', [('WF-16', 'Usage and Billing Export'), ('WF-18', 'Audit Trail')])]


def nav(code, menu, built):
    out = []
    for g, items in menu:
        for wf, label in items:
            f = f'HF-{code}-{wf[3:]}-{SLUG[wf]}.html' if wf in built else f'HF-{code}-00-not-built.html#{wf.lower()}'
            out.append({'id': wf.lower(), 'label': label, 'icon': ICON[wf], 'href': f, **({'group': g} if g else {})})
    return out


import re as _re
_t = open(os.path.join(HERE, '..', '..', 'FRD', 'wireframes', 'wf-data.js'), encoding='utf8').read()
WFD = json.loads(_t[_t.index('=') + 1:].rstrip().rstrip(';'))['wireframes']
TITLES = {k: v['title'] for k, v in WFD.items() if k in SLUG}
PLATFORM_ONLY_WF = {'WF-16', 'WF-18'}  # W30 and IBW5 are platform workflows; the tenant view claims no step (T-G3)


def workflow(code, wf):
    ids = [w['id'] for w in WFD[wf].get('mapping', {}).get('workflows', [])]
    if code == 'TADM' and wf in PLATFORM_ONLY_WF:
        return 'none claimed (platform workflows)'
    return ', '.join(ids) if ids else 'none'


def write(folder, code, label, role, menu, notifs, intro, how, decisions, notes, bell_note, built, user):
    pages = [f'p{wf[3:]}' for wf in built]
    screens = {f'{code}-{wf[3:]}': {'title': TITLES[wf], 'source': f'Wireframe {wf}', 'workflow': workflow(code, wf), 'wireframe': f'wf-{wf[3:]}-{SLUG[wf]}.html'} for wf in built}
    png = 'IA-05-Platform-Administrator.png' if code == 'PADM' else 'IA-06-Tenant-Administrator.png'
    ia = {'code': code, 'label': label, 'role': role, 'ia_kind': 'signin', 'reached_from': [], 'variant_of': None, 'ia_png': png, 'wireframes': '../wireframes/', 'pages': pages, 'screens': screens,
          'shell': {'nav': nav(code, menu, built), 'notifications': notifs, 'defaultUser': user, 'bellNote': bell_note},
          'index': {'intro': intro, 'how_to_review': how, 'links': [['IA diagram', png], ['Login set', '../01-Login/index.html']],
                    'decisions': decisions, 'decisions_intro': 'The product owner approved the decision sheet (S11). "Decided - product owner" rows are settled. "Assumption - KCHSL to confirm" rows are decided by the product owner but stay assumptions until KCHSL confirms; the screens carry the same tags. The 30 days of P-D9 is our proposal. CQ rows are customer queries that are still open.',
                    'notes': notes, 'mapping_note': 'Every menu item of this IA opens a built screen.'}}
    json.dump(ia, open(os.path.join(HERE, folder, 'hf-ia.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)


NOTES_P = {
 'intro': 'All 20 platform screens, with the answers of the approved decision sheet drawn. Illustrative data; the demo date is 10 Dec 2026.',
 'how': 'Open each screen, then each state from the review strip or by its #id. Sign in from the Login set as Anil Kapoor (platform administrator) or open any page directly; the first tenant is KCHSL, the other tenants are fictional. The bell lists the P-D27 answer.',
 'notes': [['No workflow covers WF-09, WF-19, WF-21 and WF-22 (states come from wireframe notes and the gap list).', 'Menu follows IA picture V05; the dashboard is the landing page.', 'Users and Roles, Sign-in and Application Keys, Pipelines and Profiles, Usage and Billing Export and Audit Trail are shared with the tenant set; this folder holds the platform view.'],
           ['Components added to the kit in this project: sub-tabs, pagination, charts, empty state, progress, radio cards, switch, chips, date range, decision tags, read-only mark, banner, tenant picker, side panel, file upload zone, stepper.', 'Words: solution provider; English only; no real data.']]}
NOTES_T = {
 'intro': 'All 12 tenant screens and the Document Details side panel, with the answers of the approved decision sheet drawn. Illustrative data; the demo date is 10 Dec 2026; the tenant is KCHSL.',
 'how': 'Open each screen, then each state from the review strip or by its #id. Sign in from the Login set as Meera Shah (tenant administrator). The bell lists the T-D13 answer.',
 'notes': [['Workflow W20 covers Jobs and Logs; no workflow covers WF-03 and WF-23 (states come from wireframe notes and the gap list).', 'Document Details (WF-28) is a side panel on Documents (T-D3), not a page and not a menu item; its states are in the Documents page.', 'IA wording change for the FRD: the tenant administrator row for Usage and Billing Export and Audit Trail should read "view and export own" instead of "view" (P-D22). The FRD is not edited here.'],
           ['The suspended-tenant banner (P-D8) is one pattern shown as a state on the tenant screens.', 'There is no tenant Analytics screen (T-D11): the tenant\'s own analytics come through the API now and the screen follows in release 2.', 'Words: solution provider; English only; no real data.']]}

NOTIF_P = [
    {'id': 'n1', 'role': 'Platform administrator', 'ic': 'alertC', 'tone': 'err', 't': '2026-12-10T09:42', 'title': 'Text recognition queue over its limit',
     'body': 'Depth 412, limit 300. Open health alert (FR-180.2).', 'href': 'HF-PADM-17-health-and-status.html#alert', 'unread': 1},
    {'id': 'n2', 'role': 'Platform administrator', 'ic': 'alert', 'tone': 'warn', 't': '2026-12-10T06:10', 'title': 'Retention purge failed',
     'body': 'A scheduled purge did not finish (HLD 5.3). Opens the audit trail.', 'href': 'HF-PADM-18-audit-trail.html', 'unread': 1}]
NOTIF_T = [
    {'id': 'n1', 'role': 'Tenant administrator', 'ic': 'alertC', 'tone': 'err', 't': '2026-12-10T08:55', 'title': 'Webhook delivery failed after its retries',
     'body': 'erp.society.example did not accept the Failed event (CQ-23).', 'href': 'HF-TADM-26-notifications-and-webhooks.html#delivery-failed', 'unread': 1},
    {'id': 'n2', 'role': 'Tenant administrator', 'ic': 'inbox', 'tone': 'warn', 't': '2026-12-10T08:00', 'title': 'Feedback past its due date',
     'body': 'F-204 and F-207 are past due (CQ-22, HLD 5.3).', 'href': 'HF-TADM-25-feedback-console.html#items', 'unread': 1},
    {'id': 'n3', 'role': 'Tenant administrator', 'ic': 'activity', 'tone': 'err', 't': '2026-12-09T17:20', 'title': 'A job failed after its last retry',
     'body': 'J-20927, Scan 441.pdf (CQ-09). Opens its processing log.', 'href': 'HF-TADM-14-jobs-and-logs.html#detail', 'unread': 0}]

if __name__ == '__main__':
    write('02-Platform-Administrator', 'PADM', 'Platform Administrator', 'Platform administrator', MENU_P, NOTIF_P,
          NOTES_P['intro'], NOTES_P['how'], DEC_P, NOTES_P['notes'], 'List per P-D27 (decided - product owner)', BUILT_P, 'pa')
    write('03-Tenant-Administrator', 'TADM', 'Tenant Administrator', 'Tenant administrator', MENU_T, NOTIF_T,
          NOTES_T['intro'], NOTES_T['how'], DEC_T, NOTES_T['notes'], 'List per T-D13 (decided - product owner)', BUILT_T, 'ta')
    print('ia written')
