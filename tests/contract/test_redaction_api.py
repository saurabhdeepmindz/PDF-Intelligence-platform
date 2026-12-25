"""
@file    test_redaction_api.py
@module  EPIC-RDX-01 Redaction, signatures and compliance
@description Contract tests of the detection of sensitive data (US-RDX01-001): a document of the own tenant is read for Aadhaar, PAN, phone, e-mail, bank account and IFSC finds and for the data types the tenant added; each find has its type, page, place and confidence and a hidden preview; the data found is never in an answer or in the audit trail; no other tenant reaches it.
@story   US-RDX01-001
@ac      AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
@subtask ST-RDX01-001-BE-05
"""
import json

import requests

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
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
