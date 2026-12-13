"""decisions.py - review-page text of the two IAs after the product owner approved the decision sheet (S11).
Titles and answers come from docs/HF-Mockups/review/Decision_sheet_for_approval.md (read at build time)."""
import os, re
from hfx import dec_kind

SHEET = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'review', 'Decision_sheet_for_approval.md')
STATUS_TXT = {'decided': 'Decided - product owner', 'kchsl': 'Assumption - KCHSL to confirm (decided by the product owner, not yet confirmed by KCHSL)',
              'proposal': 'Proposal - KCHSL to confirm (the 30 days is our proposal, not stated by KCHSL)', 'query': 'Open query'}


def sheet():
    rows = {}
    for ln in open(SHEET, encoding='utf8'):
        c = [x.strip() for x in ln.strip().strip('|').split('|')]
        if len(c) >= 6 and re.match(r'^[PT]-D\d+$', c[0]):
            rows[c[0]] = (c[1], c[2])
    return rows


SHEET_ROWS = sheet()
# what each IA draws for a decision (only the decisions that touch a screen of that IA)
DRAWN_P = {
 'P-D1': 'One login set outside both IAs; this IA lands on Platform Dashboard (WF-02).',
 'P-D2': 'Login state "Stronger sign-in needed" for platform administrators (Login set).',
 'P-D3': 'No role switcher: the header has a fixed Role box, the bell and Sign out.',
 'P-D4': 'One tenant picker (one tenant at a time) on Users and Roles, Sign-in and Application Keys and the My pipelines tab of Pipelines and Profiles (read only). Jobs and Logs, Usage and Billing Export and Audit Trail stay all-tenant with a Tenant filter or column.',
 'P-D5': 'The six standard roles and their rights on Users and Roles.',
 'P-D6': 'First entry of the tenant picker is "Platform (own staff)"; only a platform administrator can give the Platform Admin role.',
 'P-D7': 'Tenant Configuration: "Who may change what" switches; platform sets modules, plan, isolation, region, and a minimum and maximum for retention.',
 'P-D8': 'Suspended tenants: status and Resume on Tenants; the tenant screens show the banner "Suspended - no new documents or jobs".',
 'P-D9': 'A deleted tenant shows status Deleting with a waiting period of 30 days (set per tenant), with Cancel deletion; e-mail notices. The 30 days is our proposal.',
 'P-D10': 'Onboarding until the first tenant administrator signs in; "Send the invitation again" on Onboarding rows.',
 'P-D11': 'Workspaces are a count on Tenants and a scope in roles; there is no workspaces screen.',
 'P-D12': 'India is the only region offered in New tenant and on Isolation, Keys and Region.',
 'P-D13': 'Plans Trial, Standard, Enterprise; a new tenant starts on Standard.',
 'P-D14': 'Access keys first with an optional expiry date; the other methods are listed but cannot be chosen.',
 'P-D15': 'Secure link lifetime default 15 minutes, longest 24 hours.',
 'P-D16': 'Ready-made pipelines: Extract only, Extract and AI structure, Scan to published.',
 'P-D17': 'Three attempts, then the tenant administrator is told; the platform administrator can re-run beyond the limit and it is recorded.',
 'P-D18': 'One cloud provider and one private model per tenant (AI Providers and Routing).',
 'P-D19': 'The platform administrator approves new prompt versions.',
 'P-D20': 'Prices entered by the platform administrator; quality bar per document type.',
 'P-D21': 'Billing export: spreadsheet, one line per tenant and month.',
 'P-D22': 'Usage and Billing Export and Audit Trail: the platform administrator exports all tenants; each export is recorded in the audit trail.',
 'P-D23': 'Audit records kept seven years; spreadsheet export.',
 'P-D24': 'Developer Portal for signed-in customers; the Who may see switch.',
 'P-D25': 'API versions supported twelve months after the successor.',
 'P-D26': 'Offline text-recognition engine for all; one cloud engine where the tenant allows it.',
 'P-D27': 'Bell: open health alerts (opens Health and Status) and a failed retention purge (opens the Audit Trail).',
}
DRAWN_T = {
 'P-D1': 'Landing is Tenant Home (WF-03).',
 'P-D3': 'No role switcher: fixed Role box, bell, Sign out.',
 'P-D4': 'No tenant picker: the tenant administrator always works inside its own tenant on every shared screen.',
 'P-D5': 'Users and Roles: the six standard roles; cannot give a right the person does not hold.',
 'P-D7': 'Tenant sets branding, limits within the plan and retention within the platform minimum and maximum; read-only fields say "set by the platform administrator".',
 'P-D8': 'Suspended banner "Suspended - no new documents or jobs" on every tenant screen; upload and re-run off; view, restore, removal and audit stay.',
 'P-D14': 'Sign-in and Application Keys: access keys with an optional expiry.',
 'P-D15': 'Secure link lifetime shown on Sign-in and Application Keys.',
 'P-D16': 'Ready-made pipelines are read only (View, Copy).',
 'P-D17': 'Three attempts, then the tenant administrator is told; the tenant administrator re-runs a limited number of times, then asks the platform administrator.',
 'P-D22': 'Usage and Audit Trail: the tenant exports only its own records; each export is recorded in the audit trail.',
 'P-D23': 'Audit records kept seven years.',
 'T-D1': 'Product name, logo and one main colour (WF-23).',
 'T-D2': 'Documents columns: number, title, type, status, step, uploader, date; actions re-run, legal hold, move to the recycle bin.',
 'T-D3': 'Document Details is a side panel on Documents with Overview, Steps, Versions and Actions; no new page.',
 'T-D4': 'The lifecycle state is read only in the list and the side panel.',
 'T-D5': 'No Access tab in the side panel (not in Phase 1).',
 'T-D6': 'Single upload from Documents, title required; bulk upload later.',
 'T-D7': 'Feedback: five working days, then the tenant administrator is told.',
 'T-D8': 'E-mail and in-app first; four channels show Later; webhooks retried five times.',
 'T-D9': 'Digests shown as later; preferences as a read-only note.',
 'T-D10': 'Retention seven years and 30 days to restore, set by the tenant; shortening asks for confirmation.',
 'T-D11': 'No tenant Analytics screen and no menu item; Tenant Home keeps its tiles and usage figures.',
 'T-D12': 'No in-app request for a higher limit or re-run: the message says to contact the platform administrator.',
 'T-D13': 'Bell: failed job after the last retry; feedback past its due date; webhook delivery failed after the retries; each opens its screen.',
}


def rows(drawn):
    out = []
    for i, text in drawn.items():
        t, ans = SHEET_ROWS[i]
        out.append([i, t, text, STATUS_TXT[dec_kind(i)]])
    out.append(['CQ-09', 'After how many retries is a job failed, and who is told', 'Open customer query; the retry note on Jobs and Logs is marked as an open query.', STATUS_TXT['query']])
    return out


DEC_P = rows(DRAWN_P) + [['Gaps', 'Gap states added without a decision (P-G*)', 'Listed in the platform review under section 3; each screen carries the states named there.', 'No decision needed - built from the wireframe and the gap list']]
DEC_T = rows(DRAWN_T) + [['Gaps', 'Gap states added without a decision (T-G*)', 'Listed in the tenant review under section 3; each screen carries the states named there.', 'No decision needed - built from the wireframe and the gap list']]
DEC_T = [r for r in DEC_T if True]
