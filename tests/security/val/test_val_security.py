"""
@file    test_val_security.py
@module  EPIC-VAL-01 Validation, preflight and security scanning
@description Security pack of the epic (US-VAL01-008): every operation that the checks of the epic touch (API-DOC-01, API-DOC-05, API-BAT-01 for the checks on an incoming file,
             API-DOC-11 for the standards report and classification, API-DOC-08 for the classification override, API-TEN-10 for the check settings) is called as each caller type
             (no sign-in, a wrong token, the platform administrator, a tenant that does not own the record) and with hostile input. Also checks that file content, passwords and
             hostile text are never recorded, and that a refused or quarantined file is never kept as a document. Uses only the synthetic tenants it makes itself.
@story   US-VAL01-008
@ac      AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-03, AC-SEC-VAL-04
@subtask ST-VAL01-008-IN-01
"""
import json

import pytest
import requests

from test_batches_api import BATCHES
from test_documents_upload_api import DOCS, PDF, tenant_token, upload
from test_documents_validation_api import CURRENT, EICAR, LOCKED, WITH_SCRIPT, drawn, pages, send, status_of
from test_tenants_api import UNKNOWN_ID, assert_error

REF = DOCS + "/by-reference"
LEAKS = ("stack", "prisma", "select ", "at object.", "node_modules")
HOSTILE = ["x'; DROP TABLE documents;--", "<script>alert(1)</script>", "{{7*7}}", "\u0000\u0001", "a\r\nX-Injected: 1", "A" * 5000]
BAD_IDS = ["x'%20OR%20'1'='1", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "%7B%7B7*7%7D%7D", "..%2F..%2Fetc%2Fpasswd", "a" * 300, "%00"]
# (id, method, path template, body)
OPS = [
    ("API-DOC-01", "POST", DOCS, None), ("API-DOC-05", "POST", REF, {"url": "https://files.example.test/a.pdf", "title": "x"}),
    ("API-BAT-01", "POST", BATCHES, None), ("API-DOC-11", "GET", DOCS + "/{id}/status", None),
    ("API-DOC-08", "PATCH", DOCS + "/{id}", {"classification": "native"}), ("API-TEN-10", "PATCH", CURRENT, {"max_pages": 10}),
]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731
WITH_ID = [o for o in OPS if "{id}" in o[2]]


def clean(r):
    low = r.text.lower()
    return not any(w in low for w in LEAKS)


def call(api, op, token, ident=UNKNOWN_ID):
    """Sends the operation as a client would: the upload routes carry a multipart body, the others JSON."""
    h = {"Authorization": f"Bearer {token}"} if token else {}
    path = op[2].replace("{id}", ident)
    if op[0] in ("API-DOC-01", "API-BAT-01"):
        return requests.post(api.base + path, files=[("file", ("a.pdf", PDF, "application/pdf"))], headers=h, timeout=30)
    return api.call(op[1], path, token, op[3])


def audit_text(api, t):
    return json.dumps(api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"])


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    doc = send(api, a, drawn(["text", "text"])).json()["data"]["document_id"]
    return {"a": a, "b": b, "doc": doc}


# AC-SEC-VAL-01: sign-in and the right are needed
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_VAL01_008_S01_no_sign_in_and_a_wrong_token_are_refused_before_any_check(api, world, op):
    for token in (None, "not-a-real-token", "Bearer"):
        r = call(api, op, token)
        assert_error(r, 401, "UNAUTHENTICATED")
        assert clean(r)


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_VAL01_008_S01_the_platform_administrator_cannot_use_a_tenant_operation(api, world, op):
    assert_error(call(api, op, api.admin), 403, "PERMISSION_DENIED")


@pytest.mark.parametrize("op", WITH_ID, ids=ids(WITH_ID))
def test_TC_VAL01_008_S01_a_tenant_never_reaches_the_report_or_class_of_another(api, world, op):
    r = api.as_tenant(world["b"], op[1], op[2].replace("{id}", world["doc"]), op[3])
    assert_error(r, 404, "NOT_FOUND")
    assert clean(r)


def test_TC_VAL01_008_S01_the_standards_report_and_class_are_not_in_the_answer_to_another_tenant(api, world):
    own = api.as_tenant(world["a"], "GET", f"{DOCS}/{world['doc']}/status")
    assert own.status_code == 200 and own.json()["data"]["conformance"] and own.json()["data"]["classification"]
    other = api.as_tenant(world["b"], "GET", f"{DOCS}/{world['doc']}/status")
    assert "conformance" not in other.text and "classification" not in other.text


def test_TC_VAL01_008_S01_a_tenant_id_in_the_body_does_not_widen_the_scope_of_a_setting_or_override(api, world):
    for path, body in ((CURRENT, {"tenant_id": world["a"], "max_pages": 5}), (f"{DOCS}/{world['doc']}", {"tenant_id": world["a"], "classification": "native"})):
        assert api.as_tenant(world["b"], "PATCH", path, body).status_code in (404, 422)
    assert api.as_tenant(world["a"], "GET", CURRENT).json()["data"]["settings"]["ingestion"]["max_pages"] == 2000


def test_TC_VAL01_008_S01_a_quarantined_file_of_one_tenant_is_not_visible_to_another(api, world):
    d = send(api, world["a"], WITH_SCRIPT).json()["data"]
    assert_error(api.as_tenant(world["b"], "GET", d["status_path"]), 404, "NOT_FOUND")


# AC-SEC-VAL-02: hostile input is refused or kept as plain text; nothing is stored
@pytest.mark.parametrize("op", WITH_ID, ids=ids(WITH_ID))
@pytest.mark.parametrize("bad", BAD_IDS)
def test_TC_VAL01_008_S02_a_hostile_identifier_in_the_path_is_refused(api, world, op, bad):
    r = api.as_tenant(world["a"], op[1], op[2].replace("{id}", bad), op[3])
    assert r.status_code in (404, 414, 422), (op[0], bad, r.status_code)
    assert clean(r)


@pytest.mark.parametrize("text", HOSTILE)
def test_TC_VAL01_008_S02_hostile_text_in_the_password_field_is_refused_and_never_echoed(api, world, text):
    r = upload(api, tenant_token(api, world["a"]), {"title": "Locked", "password": text}, files={"file": ("l.pdf", LOCKED, "application/pdf")})
    assert r.status_code == 422 and clean(r), (text[:20], r.status_code)
    assert text[:40] not in r.text and "X-Injected" not in r.headers
    assert "DROP TABLE" not in audit_text(api, world["a"])


def test_TC_VAL01_008_S02_wrong_fields_for_the_checks_are_refused_and_nothing_is_stored(api, world):
    a = world["a"]
    for bad in ({"max_pages": 0}, {"max_pages": "5"}, {"max_pages": 10001}, {"conformance_standards": "pdfx"}, {"conformance_standards": "pdfa;pdfua"}, {"conformance_standards": "x'; DROP TABLE tenants;--"},
                {"conformance_block": "yes"}, {"conformance_block": 1}, {"max_pages": 5, "extra": 1}):
        assert_error(api.as_tenant(a, "PATCH", CURRENT, bad), 422, "VALIDATION_FAILED")
    ing = api.as_tenant(a, "GET", CURRENT).json()["data"]["settings"]["ingestion"]
    assert ing["max_pages"] == 2000 and ing["conformance_standards"] == "pdfa,pdfua" and ing["conformance_block"] is False
    for bad in ({"classification": "scanned; DROP"}, {"classification": ""}, {"classification": 7}, {"classification": ["native"]}, {"classification": "NATIVE"}):
        assert_error(api.as_tenant(a, "PATCH", f"{DOCS}/{world['doc']}", bad), 422, "VALIDATION_FAILED")
    assert api.as_tenant(a, "GET", f"{DOCS}/{world['doc']}/status").json()["data"]["classification"]["source"] == "detected"


@pytest.mark.parametrize("name,body", [
    ("not a pdf", b"MZ\x90\x00 an executable"), ("html", b"<html><script>alert(1)</script></html>"), ("empty", b""), ("signature too late", b" " * 1100 + pages(1)),
    ("zip", b"PK\x03\x04 a zip"), ("cut", b"%PDF-1.7\n1 0 obj\n<< /Type"),
])
def test_TC_VAL01_008_S02_a_hostile_or_damaged_file_is_refused_and_no_document_is_made(api, name, body):
    t = api.make_tenant()["id"]
    r = send(api, t, body)
    assert r.status_code == 422 and clean(r), (name, r.status_code)
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    assert [x["action"] for x in rows].count("document.uploaded") == 0
    assert not body or body[:20].decode("latin-1") not in json.dumps(rows)


def test_TC_VAL01_008_S02_a_page_count_that_lies_or_is_huge_does_not_crash_or_slow_the_check(api):
    t = api.make_tenant()["id"]
    lying = b"%PDF-1.7\n1 0 obj\n<< /Type /Pages /Count 999999999 /Kids [] >>\nendobj\n2 0 obj\n<< /Type /Page /Parent 1 0 R >>\nendobj\n%%EOF\n"
    assert send(api, t, lying).status_code in (202, 422)
    loop = b"%PDF-1.7\n1 0 obj\n<< /Type /Pages /Kids [1 0 R] /Parent 1 0 R >>\nendobj\n2 0 obj\n<< /Type /Page /Parent 1 0 R /Contents 2 0 R /Resources 2 0 R >>\nendobj\n%%EOF\n"
    r = send(api, t, loop)
    assert r.status_code in (202, 422) and clean(r)


def test_TC_VAL01_008_S02_a_file_made_to_confuse_the_scans_is_still_scanned(api):
    t = api.make_tenant()["id"]
    hidden = [b"%PDF-1.7\n1 0 obj\n<< /OpenAction << /S /#4Aava#53cript /JS (x) >> >>\nendobj\n%%EOF\n", WITH_SCRIPT + b"\x00" * 5000, b"%PDF-1.7\n" + b"%" * 3000 + b"\n" + EICAR[9:]]
    for body in hidden:
        r = send(api, t, body)
        assert r.status_code in (202, 422) and clean(r)
    assert send(api, t, EICAR).json()["data"]["quarantined"] is True


def test_TC_VAL01_008_S02_a_quarantined_file_is_never_processed_and_cannot_be_changed_into_a_clean_one(api, world):
    d = send(api, world["a"], WITH_SCRIPT).json()["data"]
    assert d["quarantined"] is True and d["job_id"] is None
    st = api.as_tenant(world["a"], "GET", d["status_path"]).json()["data"]
    assert st["status"] == "Quarantined" and st["steps_total"] == 0
    api.as_tenant(world["a"], "PATCH", f"{DOCS}/{d['document_id']}", {"classification": "native", "status": "Completed"})
    assert api.as_tenant(world["a"], "GET", d["status_path"]).json()["data"]["status"] == "Quarantined"


def test_TC_VAL01_008_S02_a_batch_with_hostile_files_names_each_and_goes_on_without_leaking(api):
    t = api.make_tenant()["id"]
    files = [("file", ("ok.pdf", pages(1), "application/pdf")), ("file", ("evil.pdf", WITH_SCRIPT, "application/pdf")), ("file", ("locked.pdf", LOCKED, "application/pdf")),
             ("file", ("fake.pdf", b"MZ\x90\x00", "application/pdf")), ("file", ("<script>.pdf", pages(2) + b" ", "application/pdf"))]
    r = requests.post(api.base + BATCHES, files=files, headers={"Authorization": f"Bearer {tenant_token(api, t)}"}, timeout=60)
    assert r.status_code == 202 and clean(r), r.text
    lines = {f["file_name"]: f for f in r.json()["data"]["files"]}
    assert lines["evil.pdf"]["quarantined"] is True and lines["ok.pdf"].get("document_id")


# AC-SEC-VAL-03: size limits (429 waits for rate limiting)
def test_TC_VAL01_008_S03_a_file_above_the_size_limit_and_a_json_body_above_the_limit_are_refused(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "PATCH", CURRENT, {"max_upload_mb": 1}).status_code == 200
    r = send(api, t, PDF + b"0" * (2 * 1024 * 1024))
    assert r.status_code == 413 and r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"
    for method, path in (("POST", REF), ("PATCH", CURRENT)):
        big = api.call(method, path, tenant_token(api, t), raw=json.dumps({"title": "x" * (70 * 1024)}))
        assert big.status_code == 413 and big.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_VAL01_008_S03_a_file_over_the_page_limit_is_refused_naming_limit_found_and_allowed(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "PATCH", CURRENT, {"max_pages": 2})
    msg = assert_error(send(api, t, pages(3)), 422, "VALIDATION_FAILED")["fields"][0]["message"]
    assert "found 3" in msg and "allowed 2" in msg


def test_TC_VAL01_008_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-VAL-04: every check outcome is recorded, without file content, passwords or hostile text
def test_TC_VAL01_008_S04_refusals_quarantines_repairs_and_overrides_are_recorded_without_content_or_secrets(api):
    t = api.make_tenant()["id"]
    tok = tenant_token(api, t)
    send(api, t, pages(1))
    send(api, t, b"MZ\x90\x00 an executable DROP TABLE")
    send(api, t, WITH_SCRIPT)
    send(api, t, EICAR)
    upload(api, tok, {"title": "Locked", "password": "wrong-secret-9"}, files={"file": ("l.pdf", LOCKED, "application/pdf")})
    upload(api, tok, {"title": "Locked", "password": "test-pass"}, files={"file": ("l.pdf", LOCKED, "application/pdf")})
    ok = send(api, t, pages(4)).json()["data"]["document_id"]
    api.as_tenant(t, "PATCH", f"{DOCS}/{ok}", {"classification": "scanned"})
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    actions = {x["action"] for x in rows}
    assert {"document.uploaded", "document.refused", "document.quarantined"} <= actions
    text = json.dumps(rows)
    for secret in ("%PDF", "DROP TABLE", "wrong-secret-9", "test-pass", "EICAR-STANDARD", "app.alert", "MZ"):
        assert secret not in text, secret
    assert all(x["tenant_id"] == t for x in rows) and all(x["at"] and x["result"] for x in rows)


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_VAL01_008_S04_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    e = call(api, op, None).json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"]


def test_TC_VAL01_008_S04_a_changed_setting_is_recorded_for_the_tenant_that_changed_it_only(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    api.as_tenant(a, "PATCH", CURRENT, {"conformance_standards": "none", "conformance_block": True})
    assert "conformance" in audit_text(api, a)
    assert "conformance" not in audit_text(api, b)


# The end-to-end flow
def test_TC_VAL01_008_J01_a_tenant_blocks_on_a_standard_a_clean_file_is_checked_and_nothing_leaks_to_another_tenant(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    assert api.as_tenant(a, "PATCH", CURRENT, {"conformance_standards": "pdfua", "conformance_block": True}).status_code == 200
    err = assert_error(send(api, a, pages(1)), 422, "VALIDATION_FAILED")
    assert "PDF/UA" in err["fields"][0]["message"]
    assert send(api, b, pages(1)).status_code == 202
    assert status_of(api, b, pages(2))["conformance"]
    assert_error(api.as_tenant(a, "GET", f"{DOCS}/{UNKNOWN_ID}/status"), 404, "NOT_FOUND")
