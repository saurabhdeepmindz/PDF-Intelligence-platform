"""
@file    test_redaction_api.py
@module  EPIC-RDX-01 Redaction, signatures and compliance
@description Contract tests of the detection of sensitive data (US-RDX01-001): a document of the own tenant is read for Aadhaar, PAN, phone, e-mail, bank account and IFSC finds and for the data types the tenant added; each find has its type, page, place and confidence and a hidden preview; the data found is never in an answer or in the audit trail; no other tenant reaches it.
@story   US-RDX01-001
@ac      AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
@subtask ST-RDX01-001-BE-05
"""
import json
import uuid

import requests

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS, tenant_token, upload
from test_content_structure_api import CURRENT
import signed_pdf
from cryptography.hazmat.primitives import serialization
from test_content_text_api import text_pdf
from test_tenants_api import UNKNOWN_ID, assert_error

TYPES = "/api/v1/redaction-types"
EMAIL, PHONE, PAN, ACCOUNT, IFSC, STUDENT = "asha.kumar@school.example.org", "+91 98765 43210", "ABCPE1234F", "123456789012", "SBIN0001234", "ST-2026-AB"


def _verhoeff_ok(digits):
    d = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6], [3, 4, 0, 1, 2, 8, 9, 5, 6, 7], [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1], [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3], [8, 7, 6, 5, 9, 3, 2, 1, 0, 4], [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]]
    p = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2], [8, 9, 1, 6, 0, 4, 3, 5, 2, 7], [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1], [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]]
    c = 0
    for i, ch in enumerate(reversed(digits)):
        c = d[c][p[i % 8][int(ch)]]
    return c == 0


AADHAAR = next("234567890123"[:11] + str(k) for k in range(10) if _verhoeff_ok("234567890123"[:11] + str(k)))
SECRETS = [EMAIL, PHONE, PAN, AADHAAR, ACCOUNT, IFSC, STUDENT]
RECORD = text_pdf(
    [(72, 740, "1. Student record", 16), (72, 700, f"Write to {EMAIL} or call {PHONE}."), (72, 660, f"PAN {PAN} and Aadhaar {AADHAAR}."), (72, 620, f"Account number {ACCOUNT} IFSC {IFSC}.")],
    [(72, 740, "2. Enrolment", 16), (72, 700, f"Student {STUDENT} is enrolled for the year.")],
)


def detect(api, t, d, body=None):
    return api.as_tenant(t, "POST", f"{DOCS}/{d}/redactions", body)


def events(api, t):
    return api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]


def test_TC_RDX01_001_C01_the_sensitive_data_of_a_document_is_found_with_type_page_place_and_confidence(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=RECORD)
    r = detect(api, t, d)
    assert r.status_code == 202, r.text
    data = r.json()["data"]
    assert data["document_id"] == d and data["status"] == "proposed" and data["version"] >= 1 and data["truncated"] is False
    kinds = {i["type"] for i in data["items"]}
    assert {"aadhaar", "pan", "phone", "email", "bank_account", "ifsc"} <= kinds and data["count"] == len(data["items"]) and sum(data["by_type"].values()) == data["count"]
    for i in data["items"]:
        assert i["page"] in (1, 2) and i["block_id"] and 0 <= i["start"] < i["end"] and 0 <= i["confidence"] <= 1 and i["level"] in ("high", "medium", "low")
        assert i["decision"] == "proposed" and i["preview"].count("*") >= len(i["preview"]) - 2 and isinstance(i["needs_review"], bool)
    by = {i["type"]: i for i in data["items"]}
    assert by["pan"]["confidence"] >= 0.9 and by["aadhaar"]["level"] == "high" and by["phone"]["confidence"] >= 0.9
    for secret in SECRETS:
        assert secret not in r.text, secret
    again = api.as_tenant(t, "GET", f"{DOCS}/{d}/redactions/{data['id']}")
    assert again.status_code == 200 and again.json()["data"]["items"] == data["items"]
    audit = json.dumps(events(api, t))
    assert all(s not in audit for s in SECRETS)
    proposed = [x for x in events(api, t) if x["action"] == "redaction.proposed"]
    assert len(proposed) == 1 and proposed[0]["detail"]["items"] == data["count"] and proposed[0]["target_id"] == d


def test_TC_RDX01_001_C02_the_types_asked_for_and_the_lowest_confidence_narrow_the_finds(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=RECORD)
    only = detect(api, t, d, {"types": ["pan", "email"]}).json()["data"]
    assert {i["type"] for i in only["items"]} == {"pan", "email"}
    sure = detect(api, t, d, {"min_confidence": 0.9}).json()["data"]
    assert sure["count"] and all(i["confidence"] >= 0.9 for i in sure["items"]) and sure["flagged"] == 0
    assert sure["count"] <= detect(api, t, d, {}).json()["data"]["count"]


def test_TC_RDX01_001_C03_a_data_type_of_the_tenant_is_added_listed_and_found(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t, content=RECORD)
    made = api.as_tenant(t, "POST", TYPES, {"name": "student_no", "mask": "ST-9999-AA", "label": "Student number"})
    assert made.status_code == 201, made.text
    assert made.json()["data"] | {"id": 0, "created_at": 0} == {"id": 0, "name": "student_no", "label": "Student number", "mask": "ST-9999-AA", "created_by": made.json()["data"]["created_by"], "created_at": 0}
    assert [x["name"] for x in api.as_tenant(t, "GET", TYPES).json()["data"]] == ["student_no"]
    assert api.as_tenant(other, "GET", TYPES).json()["data"] == []
    items = detect(api, t, d, {"types": ["student_no"]}).json()["data"]["items"]
    assert [(i["type"], i["page"]) for i in items] == [("student_no", 2)] and items[0]["confidence"] == 0.8
    assert "student_no" in {i["type"] for i in detect(api, t, d).json()["data"]["items"]}
    assert_error(detect(api, other, make(api, other, content=RECORD), {"types": ["student_no"]}), 422, "VALIDATION_FAILED")
    assert [x["action"] for x in events(api, t) if x["action"] == "redaction_type.created"] == ["redaction_type.created"]
    assert "ST-9999" not in json.dumps(events(api, t))


def test_TC_RDX01_001_S01_other_tenants_unknown_ids_no_sign_in_and_bad_bodies_change_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=RECORD)
    red = detect(api, a, d).json()["data"]["id"]
    assert_error(detect(api, b, d), 404, "NOT_FOUND")
    assert_error(api.as_tenant(b, "GET", f"{DOCS}/{d}/redactions/{red}"), 404, "NOT_FOUND")
    other = make(api, a, content=RECORD + b"\n% another")
    assert_error(api.as_tenant(a, "GET", f"{DOCS}/{other}/redactions/{red}"), 404, "NOT_FOUND")
    for bad in (UNKNOWN_ID, "not-an-id", "..%2F..%2Fetc%2Fpasswd", "%00"):
        assert_error(detect(api, a, bad), 404, "NOT_FOUND")
        assert_error(api.as_tenant(a, "GET", f"{DOCS}/{d}/redactions/{bad}"), 404, "NOT_FOUND")
    assert requests.post(api.base + f"{DOCS}/{d}/redactions", json={}, timeout=30).status_code == 401
    assert requests.get(api.base + TYPES, timeout=30).status_code == 401
    assert_error(api.as_admin("POST", f"{DOCS}/{d}/redactions", {}), 403, "PERMISSION_DENIED")
    for body in ({"types": []}, {"types": "pan"}, {"types": ["nope"]}, {"types": ["pan", "pan"]}, {"min_confidence": 2}, {"min_confidence": "high"}, {"tenant_id": b}, {"path": "../x"}, [], "pan"):
        assert_error(detect(api, a, d, body), 422, "VALIDATION_FAILED")
    for body in ({}, {"name": "x", "mask": "AAA-999"}, {"name": "pan", "mask": "AAA-999"}, {"name": "ok_name", "mask": "AB"}, {"name": "ok_name", "mask": "[a-z]+"}, {"name": "ok_name", "mask": "AAA-999", "extra": 1}, {"name": "ok_name", "mask": "99-----"}):
        assert_error(api.as_tenant(a, "POST", TYPES, body), 422, "VALIDATION_FAILED")
    assert api.as_tenant(a, "POST", TYPES, {"name": "dup_no", "mask": "AAA-999"}).status_code == 201
    assert_error(api.as_tenant(a, "POST", TYPES, {"name": "dup_no", "mask": "BBB-999"}), 422, "VALIDATION_FAILED")
    assert len([x for x in events(api, a) if x["action"] == "redaction.proposed"]) == 1
    assert [x["name"] for x in api.as_tenant(a, "GET", TYPES).json()["data"]] == ["dup_no"]


# ---- US-RDX01-002: approve or reject the finds, add finds, apply them as a new version (API-DOC-44, API-DOC-45, API-DOC-46); AC-RDX-06 to AC-RDX-10

def red(d, r, tail=""):
    return f"{DOCS}/{d}/redactions/{r}{tail}"


def proposal(api, t, d, body=None):
    r = detect(api, t, d, body)
    assert r.status_code == 202, r.text
    return r.json()["data"]


def all_text(api, t, d):
    r = api.as_tenant(t, "GET", f"{DOCS}/{d}/content/text")
    assert r.status_code == 200, r.text
    return " ".join(b["text"] for p in r.json()["data"]["pages"] for b in p["blocks"])


def test_TC_RDX01_002_C01_approved_finds_are_taken_out_into_a_new_version_and_the_first_version_stays(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=RECORD)
    p = proposal(api, t, d)
    by = {i["type"]: i for i in p["items"]}
    decided = api.as_tenant(t, "PUT", red(d, p["id"], "/decisions"), {"decisions": [{"id": by["pan"]["id"], "decision": "rejected"}, {"id": by["email"]["id"], "decision": "approved"}, {"id": by["aadhaar"]["id"], "decision": "approved"}]})
    assert decided.status_code == 200, decided.text
    d2 = {i["type"]: i for i in decided.json()["data"]["items"]}
    assert d2["pan"]["decision"] == "rejected" and d2["email"]["decision"] == "approved" and d2["email"]["decided_by"] and d2["email"]["decided_at"] and d2["phone"]["decision"] == "proposed"
    done = api.as_tenant(t, "POST", red(d, p["id"], "/apply"))
    assert done.status_code == 200, done.text
    data = done.json()["data"]
    assert data["status"] == "applied" and data["applied_version"] == 2 and data["applied_by"] and data["applied_at"]
    versions = api.as_tenant(t, "GET", f"{DOCS}/{d}/versions").json()["data"]
    assert sorted(v["version"] for v in versions) == [1, 2] and [v["version"] for v in versions if v["current"]] == [2]
    text = all_text(api, t, d)
    assert "[REDACTED]" in text and EMAIL not in text and AADHAAR not in text
    assert PAN in text and "Student record" in text
    ev = events(api, t)
    applied = [x for x in ev if x["action"] == "redaction.applied"]
    assert len(applied) == 1 and applied[0]["detail"]["from_version"] == 1 and applied[0]["detail"]["to_version"] == 2 and applied[0]["detail"]["redacted"] == 2
    assert [x["action"] for x in ev if x["action"] == "redaction.decided"] == ["redaction.decided"]
    assert all(s not in json.dumps(ev) for s in SECRETS)
    assert api.as_tenant(t, "GET", red(d, p["id"])).json()["data"]["status"] == "applied"


def test_TC_RDX01_002_C02_nothing_is_taken_out_before_a_person_approves_unless_the_tenant_requires_no_review(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=RECORD)
    p = proposal(api, t, d, {"types": ["email", "pan"]})
    assert_error(api.as_tenant(t, "POST", red(d, p["id"], "/apply")), 422, "VALIDATION_FAILED")
    assert [v["version"] for v in api.as_tenant(t, "GET", f"{DOCS}/{d}/versions").json()["data"]] == [1]
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["redaction"]["require_redaction_review"] is True
    assert api.as_tenant(t, "PATCH", CURRENT, {"require_redaction_review": False}).status_code == 200
    only_pan = api.as_tenant(t, "PUT", red(d, p["id"], "/decisions"), {"decisions": [{"id": next(i["id"] for i in p["items"] if i["type"] == "pan"), "decision": "rejected"}]})
    assert only_pan.status_code == 200
    done = api.as_tenant(t, "POST", red(d, p["id"], "/apply"))
    assert done.status_code == 200, done.text
    text = all_text(api, t, d)
    assert EMAIL not in text and PAN in text
    assert api.as_tenant(t, "PATCH", CURRENT, {"reset": ["require_redaction_review"]}).json()["data"]["settings"]["redaction"]["require_redaction_review"] is True


def test_TC_RDX01_002_C03_a_person_adds_a_find_and_it_is_taken_out_with_the_approved_ones(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=RECORD)
    p = proposal(api, t, d, {"types": ["email"]})
    block = p["items"][0]["block_id"]
    added = api.as_tenant(t, "POST", red(d, p["id"], "/items"), {"items": [{"block_id": block, "start": 0, "end": 8, "type": "note"}]})
    assert added.status_code == 201, added.text
    mine = [i for i in added.json()["data"]["items"] if i["source"] == "person"]
    assert len(mine) == 1 and mine[0]["type"] == "note" and mine[0]["decision"] == "approved" and mine[0]["decided_by"] and added.json()["data"]["count"] == 2
    assert api.as_tenant(t, "POST", red(d, p["id"], "/apply")).status_code == 200
    text = all_text(api, t, d)
    assert "Write to" not in text and "[REDACTED]" in text and EMAIL in text
    assert [x["detail"]["items"] for x in events(api, t) if x["action"] == "redaction.items_added"] == [1]


def test_TC_RDX01_002_S01_a_proposal_is_applied_once_and_walls_hold(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=RECORD)
    p = proposal(api, a, d)
    ops = [("PUT", "/decisions", {"all": "approved"}), ("POST", "/items", {"items": [{"block_id": p["items"][0]["block_id"], "start": 0, "end": 3}]}), ("POST", "/apply", None)]
    for m, tail, body in ops:
        assert_error(api.as_tenant(b, m, red(d, p["id"], tail), body), 404, "NOT_FOUND")
        assert requests.request(m, api.base + red(d, p["id"], tail), json=body, timeout=30).status_code == 401
        assert_error(api.as_admin(m, red(d, p["id"], tail), body), 403, "PERMISSION_DENIED")
        for bad in (UNKNOWN_ID, "not-an-id", "..%2F..%2Fetc%2Fpasswd", "%00"):
            assert_error(api.as_tenant(a, m, red(d, bad, tail), body), 404, "NOT_FOUND")
    for body in ({}, {"all": "maybe"}, {"all": "approved", "decisions": []}, {"decisions": [{"id": "x", "decision": "approved"}]}, {"decisions": [{"id": UNKNOWN_ID, "decision": "approved"}]}, {"all": "approved", "tenant_id": b}, [], "all"):
        assert_error(api.as_tenant(a, "PUT", red(d, p["id"], "/decisions"), body), 422, "VALIDATION_FAILED")
    block = p["items"][0]["block_id"]
    for body in ({}, {"items": []}, {"items": [{"block_id": block, "start": 5, "end": 5}]}, {"items": [{"block_id": block, "start": 0, "end": 99999}]}, {"items": [{"block_id": "nope", "start": 0, "end": 2}]}, {"items": [{"block_id": block, "start": 0, "end": 2, "type": "Bad Type"}]}, {"items": [{"block_id": block, "start": 0, "end": 2, "x": 1}]}):
        assert_error(api.as_tenant(a, "POST", red(d, p["id"], "/items"), body), 422, "VALIDATION_FAILED")
    assert api.as_tenant(a, "PUT", red(d, p["id"], "/decisions"), {"all": "approved"}).status_code == 200
    assert api.as_tenant(a, "POST", red(d, p["id"], "/apply")).status_code == 200
    for m, tail, body in ops:
        assert api.as_tenant(a, m, red(d, p["id"], tail), body).status_code == 409
    assert [v["version"] for v in api.as_tenant(a, "GET", f"{DOCS}/{d}/versions").json()["data"]] == [2, 1]
    assert len([x for x in events(api, a) if x["action"] == "redaction.applied"]) == 1


def test_TC_RDX01_002_S02_a_proposal_of_a_document_that_has_a_new_version_is_not_applied(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=RECORD)
    p = proposal(api, t, d)
    assert api.as_tenant(t, "PUT", red(d, p["id"], "/decisions"), {"all": "approved"}).status_code == 200
    again = requests.post(api.base + f"{DOCS}/{d}/versions", files={"file": ("next.pdf", RECORD + b"\n% newer", "application/pdf")}, headers={"Authorization": f"Bearer {tenant_token(api, t)}"}, timeout=30)
    assert again.status_code in (200, 201, 202), again.text
    assert_error(api.as_tenant(t, "POST", red(d, p["id"], "/apply")), 409, "CONFLICT")
    assert [x["action"] for x in events(api, t) if x["action"] == "redaction.applied"] == []


# ---- US-RDX01-003: digital signature check and the list of trusted authorities ----
AUTH = "/api/v1/trusted-authorities"
CA = signed_pdf.make_ca("Contract Root CA")
OTHER_CA = signed_pdf.make_ca("Contract Other CA")
BASE = text_pdf([(72, 740, "Hello signed world")])


def signed(signer, **kw):
    return signed_pdf.sign_pdf(BASE, signer, **kw)


def trust(api, t, ca=CA, name="Contract Root"):
    r = api.as_tenant(t, "POST", AUTH, {"name": name, "certificate": signed_pdf.pem(ca[0])})
    assert r.status_code == 201, r.text
    return r.json()["data"]


def verify(api, t, d):
    return api.as_tenant(t, "POST", f"{DOCS}/{d}/signatures/verify")


def test_TC_RDX01_003_C01_a_signature_of_a_trusted_authority_on_an_unchanged_file_is_valid(api):
    t = api.make_tenant()["id"]
    trust(api, t)
    d = make(api, t, content=signed(signed_pdf.make_signer(CA, "Asha Kumar")))
    r = verify(api, t, d)
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["document_id"] == d and data["count"] == 1 and data["trusted_authorities"] == 1 and data["truncated"] is False and data["revocation_checked"] is False and data["checked_at"]
    s = data["signatures"][0]
    assert s["index"] == 1 and s["status"] == "valid" and s["reasons"] == [] and s["document_changed_since"] is False
    assert s["signer"]["name"] == "Asha Kumar" and s["signer"]["organisation"] == "KCHSL" and "Contract Root CA" in s["signer"]["issuer"]
    assert s["signed_at_source"] == "signature" and s["signed_at"] and s["digest_algorithm"] == "sha256"
    assert s["certificate"]["serial"] and s["certificate"]["not_before"] < s["certificate"]["not_after"] and s["certificate"]["fingerprint"]
    assert "BEGIN" not in json.dumps(data)


def test_TC_RDX01_003_C02_each_failure_has_its_own_status_and_reason(api):
    t = api.make_tenant()["id"]
    trust(api, t)
    good = signed(signed_pdf.make_signer(CA, "Asha Kumar"))
    cases = [
        (signed_pdf.tamper(good), "invalid", "digest_mismatch", True),
        (signed_pdf.append_after(good), "changed", "changed_after_signing", True),
        (signed(signed_pdf.make_signer(CA, "Old Signer", starts=-3000, ends=-2000)), "expired", "certificate_expired", False),
        (signed(signed_pdf.make_signer(OTHER_CA, "Stranger")), "untrusted", "issuer_not_trusted", False),
        (signed(signed_pdf.make_signer(CA, "EC Signer", kind="ec"), digest="sha384"), "valid", None, False),
    ]
    for content, status, reason, changed in cases:
        d = make(api, t, content=content)
        s = verify(api, t, d).json()["data"]["signatures"][0]
        assert s["status"] == status, (status, s)
        assert (reason in s["reasons"]) if reason else s["reasons"] == []
        assert s["document_changed_since"] is changed
    plain = make(api, t, content=BASE)
    assert verify(api, t, plain).json()["data"]["signatures"] == []


def test_TC_RDX01_003_C03_without_a_trusted_authority_no_signature_is_trusted(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=signed(signed_pdf.make_signer(CA, "Asha Kumar")))
    data = verify(api, t, d).json()["data"]
    assert data["trusted_authorities"] == 0 and data["signatures"][0]["status"] == "untrusted" and data["signatures"][0]["reasons"] == ["no_trusted_authorities"]
    a = trust(api, t)
    assert verify(api, t, d).json()["data"]["signatures"][0]["status"] == "valid"
    assert api.as_tenant(t, "DELETE", f"{AUTH}/{a['id']}").status_code == 204
    assert verify(api, t, d).json()["data"]["signatures"][0]["status"] == "untrusted"


def test_TC_RDX01_003_C04_trusted_authorities_are_kept_listed_and_removed_per_tenant(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    a = trust(api, t, CA, "Zed Root")
    trust(api, t, OTHER_CA, "Alpha Root")
    assert set(a) == {"id", "name", "subject", "fingerprint", "not_after", "created_by", "created_at"} and a["name"] == "Zed Root" and "Contract Root CA" in a["subject"]
    assert [x["name"] for x in api.as_tenant(t, "GET", AUTH).json()["data"]] == ["Alpha Root", "Zed Root"]
    assert api.as_tenant(other, "GET", AUTH).json()["data"] == []
    assert_error(api.as_tenant(other, "DELETE", f"{AUTH}/{a['id']}"), 404, "NOT_FOUND")
    assert api.as_tenant(t, "DELETE", f"{AUTH}/{a['id']}").status_code == 204
    assert_error(api.as_tenant(t, "DELETE", f"{AUTH}/{a['id']}"), 404, "NOT_FOUND")
    assert [x["name"] for x in api.as_tenant(t, "GET", AUTH).json()["data"]] == ["Alpha Root"]


def test_TC_RDX01_003_S01_only_one_real_authority_certificate_is_kept(api):
    t = api.make_tenant()["id"]
    trust(api, t)
    leaf = signed_pdf.pem(signed_pdf.make_signer(CA, "Plain Signer")[0])
    ca_pem = signed_pdf.pem(CA[0])
    bad = [
        {}, {"name": "x"}, {"certificate": ca_pem}, {"name": "Root", "certificate": ca_pem}, {"name": "Second", "certificate": ca_pem},
        {"name": "Leaf", "certificate": leaf}, {"name": "Two", "certificate": ca_pem + signed_pdf.pem(OTHER_CA[0])},
        {"name": "Junk", "certificate": "-----BEGIN CERTIFICATE-----\nAAAA\n-----END CERTIFICATE-----"}, {"name": "Big", "certificate": "x" * 20000},
        {"name": "Key", "certificate": "-----BEGIN PRIVATE KEY-----\nAAAA\n-----END PRIVATE KEY-----"}, {"name": 5, "certificate": ca_pem}, {"name": "Extra", "certificate": signed_pdf.pem(OTHER_CA[0]), "tenant_id": t},
    ]
    for body in bad:
        assert_error(api.as_tenant(t, "POST", AUTH, body), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "POST", AUTH, [1]), 422, "VALIDATION_FAILED")
    names = [e["action"] for e in events(api, t)]
    assert "trusted_authority.created" in names and "trusted_authority.refused" in names
    text = json.dumps(events(api, t))
    assert "BEGIN CERTIFICATE" not in text and "PRIVATE KEY" not in text


def test_TC_RDX01_003_S02_walls_hold_for_the_signature_check_and_the_authorities(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    trust(api, a)
    d = make(api, a, content=signed(signed_pdf.make_signer(CA, "Asha Kumar")))
    assert_error(verify(api, b, d), 404, "NOT_FOUND")
    assert requests.post(api.base + f"{DOCS}/{d}/signatures/verify", timeout=30).status_code == 401
    assert requests.get(api.base + AUTH, timeout=30).status_code == 401
    assert requests.post(api.base + AUTH, json={}, timeout=30).status_code == 401
    assert_error(api.as_admin("POST", f"{DOCS}/{d}/signatures/verify"), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("GET", AUTH), 403, "PERMISSION_DENIED")
    for bad in (UNKNOWN_ID, "not-an-id", "..%2F..%2Fetc%2Fpasswd", "%00"):
        assert_error(verify(api, a, bad), 404, "NOT_FOUND")
        assert_error(api.as_tenant(a, "DELETE", f"{AUTH}/{bad}"), 404, "NOT_FOUND")
    assert verify(api, a, d).status_code == 200
    assert "signatures.verified" in [e["action"] for e in events(api, a)]
    assert "Asha" not in json.dumps([e for e in events(api, a) if e["action"] == "signatures.verified"])


# ---- US-RDX01-004: signing a document and the signing identities of a tenant ----
IDS = "/api/v1/signing-identities"


def identity(api, t, cn="Asha Kumar", name=None, signer=None, **extra):
    cert, key = signer or signed_pdf.make_signer(CA, cn)
    body = {"name": name or cn, "certificate": signed_pdf.pem(cert), "private_key": signed_pdf.key_pem(key), **extra}
    r = api.as_tenant(t, "POST", IDS, body)
    assert r.status_code == 201, r.text
    return r.json()["data"], body


def sign(api, t, d, body):
    return api.as_tenant(t, "POST", f"{DOCS}/{d}/signatures", body)


def test_TC_RDX01_004_C01_a_signing_identity_is_kept_listed_and_removed_and_the_key_is_never_shown(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    a, body = identity(api, t, "Zed Signer")
    identity(api, t, "Alpha Signer")
    assert set(a) == {"id", "name", "provider", "subject", "issuer", "fingerprint", "not_after", "created_by", "created_at"} and a["provider"] == "builtin" and "Zed Signer" in a["subject"]
    listed = api.as_tenant(t, "GET", IDS)
    assert [x["name"] for x in listed.json()["data"]] == ["Alpha Signer", "Zed Signer"]
    for text in (json.dumps(a), listed.text, json.dumps(events(api, t))):
        assert "PRIVATE" not in text and "sealed" not in text.lower() and body["private_key"].splitlines()[1] not in text
    assert api.as_tenant(other, "GET", IDS).json()["data"] == []
    assert_error(api.as_tenant(other, "DELETE", f"{IDS}/{a['id']}"), 404, "NOT_FOUND")
    assert api.as_tenant(t, "DELETE", f"{IDS}/{a['id']}").status_code == 204
    assert_error(api.as_tenant(t, "DELETE", f"{IDS}/{a['id']}"), 404, "NOT_FOUND")
    assert [x["name"] for x in api.as_tenant(t, "GET", IDS).json()["data"]] == ["Alpha Signer"]


def test_TC_RDX01_004_C02_a_document_is_signed_as_a_new_version_that_checks_as_valid(api):
    t = api.make_tenant()["id"]
    trust(api, t)
    ident, _ = identity(api, t)
    d = make(api, t, content=BASE)
    r = sign(api, t, d, {"identity_id": ident["id"], "reason": "Approved by the registrar", "location": "Mumbai"})
    assert r.status_code == 201, r.text
    data = r.json()["data"]
    assert data["document_id"] == d and data["from_version"] == 1 and data["version"] == 2 and data["identity_id"] == ident["id"] and data["signer"] == "Asha Kumar" and data["signatures"] == 1 and data["reason"] == "Approved by the registrar" and data["signed_at"]
    assert [v["version"] for v in api.as_tenant(t, "GET", f"{DOCS}/{d}/versions").json()["data"]] == [2, 1]
    s = verify(api, t, d).json()["data"]["signatures"]
    assert len(s) == 1 and s[0]["status"] == "valid" and s[0]["signer"]["name"] == "Asha Kumar" and s[0]["signed_at_source"] == "signature"
    assert "document.signed" in [e["action"] for e in events(api, t)]
    assert "PRIVATE" not in json.dumps(events(api, t))


def test_TC_RDX01_004_C03_a_second_signer_keeps_the_first_signature_in_the_list(api):
    t = api.make_tenant()["id"]
    trust(api, t)
    a, _ = identity(api, t, "Asha Kumar")
    b, _ = identity(api, t, "Ravi Rao")
    d = make(api, t, content=BASE)
    assert sign(api, t, d, {"identity_id": a["id"]}).status_code == 201
    assert sign(api, t, d, {"identity_id": b["id"]}).status_code == 201
    s = verify(api, t, d).json()["data"]["signatures"]
    assert [x["signer"]["name"] for x in s] == ["Asha Kumar", "Ravi Rao"] and s[1]["status"] == "valid" and s[0]["status"] == "changed"
    assert [v["version"] for v in api.as_tenant(t, "GET", f"{DOCS}/{d}/versions").json()["data"]] == [3, 2, 1]


def test_TC_RDX01_004_S01_only_a_matching_certificate_and_key_are_kept(api):
    t = api.make_tenant()["id"]
    cert, key = signed_pdf.make_signer(CA, "Asha Kumar")
    _, other_key = signed_pdf.make_signer(CA, "Someone Else")
    good = {"name": "Asha", "certificate": signed_pdf.pem(cert), "private_key": signed_pdf.key_pem(key)}
    locked = key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.BestAvailableEncryption(b"x")).decode()
    bad = [
        {}, {"name": "x"}, {**good, "private_key": signed_pdf.key_pem(other_key)}, {**good, "private_key": locked}, {**good, "private_key": signed_pdf.pem(cert)},
        {**good, "certificate": signed_pdf.key_pem(key)}, {**good, "certificate": "x" * 20000}, {**good, "provider": "outside"}, {**good, "name": ""}, {**good, "tenant_id": t}, {**good, "name": 5},
    ]
    for body in bad:
        assert_error(api.as_tenant(t, "POST", IDS, body), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "POST", IDS, [1]), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "POST", IDS, good).status_code == 201
    assert_error(api.as_tenant(t, "POST", IDS, {**good, "name": "Again"}), 422, "VALIDATION_FAILED")
    old = signed_pdf.make_signer(CA, "Old Signer", starts=-3000, ends=-2000)
    assert_error(api.as_tenant(t, "POST", IDS, {"name": "Old", "certificate": signed_pdf.pem(old[0]), "private_key": signed_pdf.key_pem(old[1])}), 422, "VALIDATION_FAILED")
    text = json.dumps(events(api, t))
    assert "signing_identity.created" in text and "signing_identity.refused" in text and "PRIVATE" not in text


def test_TC_RDX01_004_S02_signing_refuses_bad_requests_and_other_tenants(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    ident, _ = identity(api, a)
    theirs, _ = identity(api, b)
    d = make(api, a, content=BASE)
    for body in ({}, {"identity_id": "x"}, {"identity_id": UNKNOWN_ID}, {"identity_id": theirs["id"]}, {"identity_id": ident["id"], "reason": 5}, {"identity_id": ident["id"], "reason": "caf\u00e9"}, {"identity_id": ident["id"], "location": "x" * 201}, {"identity_id": ident["id"], "tenant_id": b}):
        assert_error(sign(api, a, d, body), 422, "VALIDATION_FAILED")
    assert_error(sign(api, b, d, {"identity_id": theirs["id"]}), 404, "NOT_FOUND")
    assert requests.post(api.base + f"{DOCS}/{d}/signatures", json={}, timeout=30).status_code == 401
    assert requests.post(api.base + IDS, json={}, timeout=30).status_code == 401
    assert requests.get(api.base + IDS, timeout=30).status_code == 401
    assert_error(api.as_admin("POST", f"{DOCS}/{d}/signatures", {"identity_id": ident["id"]}), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("GET", IDS), 403, "PERMISSION_DENIED")
    for bad in (UNKNOWN_ID, "not-an-id", "..%2F..%2Fetc%2Fpasswd", "%00"):
        assert_error(sign(api, a, bad, {"identity_id": ident["id"]}), 404, "NOT_FOUND")
        assert_error(api.as_tenant(a, "DELETE", f"{IDS}/{bad}"), 404, "NOT_FOUND")
    assert [v["version"] for v in api.as_tenant(a, "GET", f"{DOCS}/{d}/versions").json()["data"]] == [1]


# ---- US-RDX01-006: data-subject requests (access, correction, erasure) ----
SUBJ = "/api/v1/data-subject-requests"
WHO = "ravi.rao@school.example.org"


def page_with(text):
    return text_pdf([(72, 740, "Student file", 16), (72, 700, text)]) + uuid.uuid4().hex.encode()


def subject(api, t, body):
    return api.as_tenant(t, "POST", SUBJ, body)


def upload_with_purpose(api, t, content, purpose):
    r = upload(api, tenant_token(api, t), {"title": "Purpose doc", "metadata": json.dumps({"purpose": purpose})}, files={"file": ("p.pdf", content, "application/pdf")})
    assert r.status_code == 202, r.text
    return r.json()["data"]["document_id"]


def test_TC_RDX01_006_C01_an_access_request_says_where_the_data_is_and_changes_nothing(api):
    t = api.make_tenant()["id"]
    a = make(api, t, content=page_with(f"Write to {WHO} today."))
    b = make(api, t, content=page_with("Nothing about the person here."))
    c = make(api, t, content=page_with(f"Copy to {WHO.upper()}."))
    r = subject(api, t, {"kind": "access", "identifier": WHO, "reference": "Ticket 7"})
    assert r.status_code == 201, r.text
    d = r.json()["data"]
    assert d["kind"] == "access" and d["status"] == "completed" and d["reference"] == "Ticket 7" and d["documents_matched"] == 2 and d["occurrences"] == 2 and d["versions_made"] == 0 and d["truncated"] is False and d["failure"] is None
    assert sorted(x["document_id"] for x in d["results"]) == sorted([a, c]) and all(x["new_version"] is None and x["pages"] == [1] for x in d["results"]) and b not in json.dumps(d)
    assert d["received_at"] and d["completed_at"] and d["due_at"] > d["received_at"]
    assert WHO not in r.text and WHO.lower() not in json.dumps(events(api, t)).lower()
    assert [v["version"] for v in api.as_tenant(t, "GET", f"{DOCS}/{a}/versions").json()["data"]] == [1]
    assert [x["id"] for x in api.as_tenant(t, "GET", SUBJ).json()["data"]] == [d["id"]]
    assert api.as_tenant(t, "GET", f"{SUBJ}/{d['id']}").json()["data"]["id"] == d["id"]


def test_TC_RDX01_006_C02_an_erasure_makes_a_new_version_without_the_value_and_is_recorded(api):
    t = api.make_tenant()["id"]
    a = make(api, t, content=page_with(f"Write to {WHO} today."))
    r = subject(api, t, {"kind": "erasure", "identifier": WHO})
    assert r.status_code == 201, r.text
    d = r.json()["data"]
    assert d["kind"] == "erasure" and d["status"] == "completed" and d["versions_made"] == 1 and d["results"][0]["new_version"] == 2
    assert [v["version"] for v in api.as_tenant(t, "GET", f"{DOCS}/{a}/versions").json()["data"]] == [2, 1]
    text = all_text(api, t, a)
    assert "[ERASED]" in text and WHO not in text and "Student file" in text
    again = subject(api, t, {"kind": "access", "identifier": WHO}).json()["data"]
    assert again["documents_matched"] == 0 and again["results"] == []
    assert "data_subject_request.erasure" in [e["action"] for e in events(api, t)]
    assert WHO not in json.dumps(events(api, t))
    assert len(api.as_tenant(t, "GET", SUBJ).json()["data"]) == 2


def test_TC_RDX01_006_C03_a_correction_puts_the_corrected_value_in_the_new_version(api):
    t = api.make_tenant()["id"]
    a = make(api, t, content=page_with(f"Write to {WHO} today."))
    r = subject(api, t, {"kind": "correction", "identifier": WHO, "replacement": "ravi.r@school.example.org"})
    assert r.status_code == 201 and r.json()["data"]["versions_made"] == 1, r.text
    text = all_text(api, t, a)
    assert "ravi.r@school.example.org" in text and WHO not in text


def test_TC_RDX01_006_C04_a_request_can_be_limited_to_the_purpose_the_data_was_collected_for(api):
    t = api.make_tenant()["id"]
    a = upload_with_purpose(api, t, page_with(f"Admission form {WHO}"), "admissions")
    upload_with_purpose(api, t, page_with(f"Payroll sheet {WHO}"), "payroll")
    d = subject(api, t, {"kind": "access", "identifier": WHO, "purpose": "admissions"}).json()["data"]
    assert d["purpose"] == "admissions" and d["documents_scanned"] == 1 and [x["document_id"] for x in d["results"]] == [a]
    assert subject(api, t, {"kind": "access", "identifier": WHO}).json()["data"]["documents_matched"] == 2


def test_TC_RDX01_006_S01_a_request_looks_only_at_the_own_tenant_and_refuses_bad_bodies(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    mine = make(api, a, content=page_with(f"Mine {WHO}"))
    theirs = make(api, b, content=page_with(f"Theirs {WHO}"))
    d = subject(api, a, {"kind": "erasure", "identifier": WHO}).json()["data"]
    assert [x["document_id"] for x in d["results"]] == [mine]
    assert WHO in all_text(api, b, theirs) and [v["version"] for v in api.as_tenant(b, "GET", f"{DOCS}/{theirs}/versions").json()["data"]] == [1]
    assert api.as_tenant(b, "GET", SUBJ).json()["data"] == []
    assert_error(api.as_tenant(b, "GET", f"{SUBJ}/{d['id']}"), 404, "NOT_FOUND")
    for body in ({}, {"kind": "delete", "identifier": WHO}, {"kind": "access"}, {"kind": "access", "identifier": "ab"}, {"kind": "access", "identifier": "x" * 201}, {"kind": "correction", "identifier": WHO}, {"kind": "correction", "identifier": WHO, "replacement": WHO},
                 {"kind": "erasure", "identifier": WHO, "replacement": "x"}, {"kind": "access", "identifier": WHO, "tenant_id": b}, {"kind": "access", "identifier": WHO, "purpose": 5}, {"kind": "access", "identifier": "abc\u0000def"}, [1]):
        assert_error(subject(api, a, body), 422, "VALIDATION_FAILED")
    assert "data_subject_request.refused" in [e["action"] for e in events(api, a)]


def test_TC_RDX01_006_S02_walls_hold_for_data_subject_requests(api):
    t = api.make_tenant()["id"]
    d = subject(api, t, {"kind": "access", "identifier": WHO}).json()["data"]
    assert requests.post(api.base + SUBJ, json={}, timeout=30).status_code == 401
    assert requests.get(api.base + SUBJ, timeout=30).status_code == 401
    assert requests.get(api.base + f"{SUBJ}/{d['id']}", timeout=30).status_code == 401
    assert_error(api.as_admin("POST", SUBJ, {"kind": "access", "identifier": WHO}), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("GET", SUBJ), 403, "PERMISSION_DENIED")
    for bad in (UNKNOWN_ID, "not-an-id", "..%2F..%2Fetc%2Fpasswd", "%00"):
        assert_error(api.as_tenant(t, "GET", f"{SUBJ}/{bad}"), 404, "NOT_FOUND")
