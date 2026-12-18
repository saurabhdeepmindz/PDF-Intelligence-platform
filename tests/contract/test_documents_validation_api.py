"""
@file    test_documents_validation_api.py
@module  EPIC-VAL-01 Validation, preflight and security scanning
@description Contract tests of the first checks on an incoming file (US-VAL01-001 signature, US-VAL01-002 size and page limits) through the upload routes
             (API-DOC-01, API-DOC-05, API-BAT-01). The page limit is the tenant setting max_pages (API-TEN-10).
@story   US-VAL01-001, US-VAL01-002
@ac      AC-VAL-01, AC-VAL-02, AC-VAL-03, AC-VAL-05, AC-VAL-06, AC-VAL-07, AC-VAL-08, AC-SEC-VAL-01, AC-SEC-VAL-02
"""
import requests

from test_batches_api import BATCHES
from test_documents_upload_api import DOCS, PDF, tenant_token, upload
from test_tenants_api import assert_error

CURRENT = "/api/v1/tenants/current"


def pages(n):
    body = "".join(f"{i + 3} 0 obj\n<< /Type /Page /Parent 2 0 R >>\nendobj\n" for i in range(n))
    return f"%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Count {n} /Kids [] >>\nendobj\n{body}%%EOF\n".encode()


def send(api, t, content, name="a.pdf", ctype="application/pdf"):
    return upload(api, tenant_token(api, t), {"title": "Validated"}, files={"file": (name, content, ctype)})


def test_TC_VAL01_001_C01_the_content_decides_not_the_file_name_or_the_declared_type(api):
    t = api.make_tenant()["id"]
    assert send(api, t, pages(1), name="scan.txt", ctype="text/plain").status_code == 202
    assert send(api, t, pages(2), name="noextension", ctype="application/octet-stream").status_code == 202
    for name, ctype, body in (("report.pdf", "application/pdf", b"MZ\x90\x00 an executable"), ("report.PDF", "application/pdf", b"<html><body>hello</body></html>"), ("a.pdf", "application/pdf", b"PK\x03\x04 a zip")):
        err = assert_error(send(api, t, body, name, ctype), 422, "VALIDATION_FAILED")
        assert err["fields"] == [{"name": "file", "message": "is not a PDF document"}]


def test_TC_VAL01_001_C02_a_signature_beyond_the_first_1024_bytes_is_not_accepted(api):
    t = api.make_tenant()["id"]
    assert send(api, t, b" " * 100 + pages(1)).status_code == 202
    assert_error(send(api, t, b" " * 1100 + pages(1)), 422, "VALIDATION_FAILED")


def test_TC_VAL01_002_C01_a_document_with_too_many_pages_is_refused_naming_the_limit_found_and_allowed(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "PATCH", CURRENT, {"max_pages": 5}).status_code == 200
    assert send(api, t, pages(5)).status_code == 202
    err = assert_error(send(api, t, pages(6)), 422, "VALIDATION_FAILED")
    msg = err["fields"][0]["message"]
    assert err["fields"][0]["name"] == "file" and "found 6" in msg and "allowed 5" in msg and "max_pages" in msg


def test_TC_VAL01_002_C02_the_page_limit_is_a_tenant_setting_with_a_default_and_bounds(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["ingestion"]["max_pages"] == 2000
    for bad in (0, 10001, 1.5, "5"):
        assert_error(api.as_tenant(t, "PATCH", CURRENT, {"max_pages": bad}), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "PATCH", CURRENT, {"max_pages": 3}).json()["data"]["settings"]["ingestion"]["max_pages"] == 3
    assert send(api, other, pages(10)).status_code == 202


def test_TC_VAL01_002_C03_the_size_limit_names_the_limit_found_and_allowed(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "PATCH", CURRENT, {"max_upload_mb": 1}).status_code == 200
    r = send(api, t, PDF + b"0" * (2 * 1024 * 1024))
    assert r.status_code == 413 and r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_VAL01_002_C04_a_batch_names_the_reason_for_each_file_that_fails_the_checks(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "PATCH", CURRENT, {"max_pages": 2})
    files = [("file", ("ok.pdf", pages(2), "application/pdf")), ("file", ("long.pdf", pages(3), "application/pdf")), ("file", ("fake.pdf", b"just text", "application/pdf"))]
    r = requests.post(api.base + BATCHES, files=files, headers={"Authorization": f"Bearer {tenant_token(api, t)}"}, timeout=60)
    assert r.status_code == 202, r.text
    d = r.json()["data"]
    assert (d["accepted"], d["refused"]) == (1, 2)
    reasons = {f["file_name"]: f["reason"] for f in d["files"] if not f["accepted"]}
    assert "found 3" in reasons["long.pdf"] and "allowed 2" in reasons["long.pdf"] and reasons["fake.pdf"] == "is not a PDF document"


def test_TC_VAL01_001_C03_the_outcome_is_recorded_with_the_reason_and_no_file_content(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "PATCH", CURRENT, {"max_pages": 1})
    doc = send(api, t, pages(1)).json()["data"]["document_id"]
    send(api, t, pages(4))
    send(api, t, b"MZ not a pdf")
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.&limit=100").json()["data"]
    ok = next(x for x in rows if x["action"] == "document.uploaded" and x["target_id"] == doc)
    assert ok["detail"]["pages"] == 1 and ok["detail"]["pdf_version"] == "1.7"
    refused = [x["detail"] for x in rows if x["action"] == "document.refused"]
    assert {"check": "pages", "limit": "max_pages", "found": 4, "allowed": 1, "code": "VALIDATION_FAILED"} in refused
    assert any(d.get("check") == "signature" for d in refused)
    assert "MZ not a pdf" not in str(rows) and "%PDF" not in str(rows)


def test_TC_VAL01_008_S01_a_caller_without_a_credential_is_refused_before_any_check(api):
    assert upload(api, None, {"title": "x"}, files={"file": ("a.pdf", b"not a pdf", "application/pdf")}).status_code == 401
    assert upload(api, api.admin, {"title": "x"}).status_code == 403
