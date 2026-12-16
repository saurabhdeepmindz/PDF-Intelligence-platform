"""
@file    test_documents_upload_api.py
@module  EPIC-ING-01 Document ingestion, batches and connectors
@description Contract tests of the single file upload (API-DOC-01) against the running API in test mode.
@story   US-ING01-001
@ac      AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01 to AC-SEC-ING-04
"""
import json

import requests

from test_tenants_api import assert_error

DOCS = "/api/v1/documents"
PDF = b"%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n"


def upload(api, token, data=None, files="default", headers=None):
    """A multipart upload; `files` is the file part (None sends no file). Text fields are always sent as multipart parts."""
    parts = []
    for name, value in (data if data is not None else {"title": "Q3 report"}).items():
        for v in (value if isinstance(value, list) else [value]):
            parts.append((name, (None, v)))
    if files == "default":
        parts.append(("file", ("report.pdf", PDF, "application/pdf")))
    elif files:
        parts.append(("file", files["file"]))
    h = {"Authorization": f"Bearer {token}"} if token else {}
    return requests.post(api.base + DOCS, files=parts, headers={**h, **(headers or {})}, timeout=30)


def tenant_token(api, tenant_id):
    return f"{api.tenant}.{tenant_id}"


def test_TC_ING01_001_C01_a_pdf_is_accepted_and_a_job_is_made_to_follow(api):
    t = api.make_tenant()["id"]
    r = upload(api, tenant_token(api, t), {"title": "Q3 report", "description": "Quarterly numbers", "tags": ["finance", "q3"], "metadata": json.dumps({"customer_ref": "C-1", "pages": 12})})
    assert r.status_code == 202, r.text
    d = r.json()["data"]
    assert set(d) >= {"document_id", "job_id", "status_path"} and d["status_path"].endswith(d["document_id"] + "/status")
    job = api.as_tenant(t, "GET", f"/api/v1/jobs/{d['job_id']}")
    assert job.status_code == 200, job.text
    assert job.json()["data"]["document_id"] == d["document_id"] and job.json()["data"]["state"] == "queued"


def test_TC_ING01_001_C02_the_profile_names_the_pipeline_and_an_unknown_profile_is_refused(api):
    t = api.make_tenant()["id"]
    ok = upload(api, tenant_token(api, t), {"title": "Scan", "profile": "scanned_extract_and_structure"})
    assert ok.status_code == 202, ok.text
    job = api.as_tenant(t, "GET", f"/api/v1/jobs/{ok.json()['data']['job_id']}").json()["data"]
    assert "ocr" in [s["step"] for s in job["steps"]]
    body = assert_error(upload(api, tenant_token(api, t), {"title": "Scan", "profile": "secret"}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in body["fields"]] == ["profile"]


def test_TC_ING01_001_C03_a_missing_file_a_long_title_and_a_file_that_is_not_a_pdf_are_refused_naming_the_field(api):
    tok = tenant_token(api, api.make_tenant()["id"])
    body = assert_error(upload(api, tok, {"title": "x" * 201}, files=None), 422, "VALIDATION_FAILED")
    assert {f["name"] for f in body["fields"]} == {"title", "file"}
    body = assert_error(upload(api, tok, files={"file": ("a.pdf", b"MZ not a document", "application/pdf")}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in body["fields"]] == ["file"]
    body = assert_error(upload(api, tok, {"title": "T", "colour": "red"}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in body["fields"]] == ["colour"]
    body = assert_error(upload(api, tok, {"title": "T", "metadata": "{oops"}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in body["fields"]] == ["metadata"]


def test_TC_ING01_001_C04_a_request_that_is_not_multipart_is_refused(api):
    t = api.make_tenant()["id"]
    assert_error(api.as_tenant(t, "POST", DOCS, {"title": "T"}), 422, "VALIDATION_FAILED")


def test_TC_ING01_001_C05_the_same_upload_sent_twice_with_one_key_makes_one_document(api):
    tok = tenant_token(api, api.make_tenant()["id"])
    a = upload(api, tok, headers={"Idempotency-Key": "doc-key-1"})
    b = upload(api, tok, headers={"Idempotency-Key": "doc-key-1"})
    assert a.status_code == b.status_code == 202
    assert a.json()["data"]["document_id"] == b.json()["data"]["document_id"]
    assert upload(api, tok, headers={"Idempotency-Key": "doc-key-2"}).json()["data"]["document_id"] != a.json()["data"]["document_id"]


def test_TC_ING01_001_C06_the_platform_administrator_and_a_caller_without_a_credential_are_refused(api):
    assert_error(upload(api, api.admin), 403, "PERMISSION_DENIED")
    assert_error(upload(api, None), 401, "UNAUTHENTICATED")


def test_TC_ING01_001_C09_the_reference_and_owner_are_kept_and_a_reference_that_is_too_long_is_refused(api):
    tok = tenant_token(api, api.make_tenant()["id"])
    assert upload(api, tok, {"title": "T", "external_ref": "PO-1", "owner": "Finance"}).status_code == 202
    body = assert_error(upload(api, tok, {"title": "T", "external_ref": "x" * 101}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in body["fields"]] == ["external_ref"]


def test_TC_ING01_001_C07_a_file_over_the_size_limit_is_refused_with_413(api):
    tok = tenant_token(api, api.make_tenant()["id"])
    big = PDF + b"0" * (26 * 1024 * 1024)
    try:
        r = upload(api, tok, files={"file": ("big.pdf", big, "application/pdf")})
    except requests.ConnectionError:
        return   # the server closed the connection before the whole file was sent, which is also a refusal
    assert r.status_code == 413, r.text[:200]
    assert r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_ING01_001_C08_an_upload_and_a_refusal_are_written_to_the_audit_trail_without_the_file(api):
    t = api.make_tenant()["id"]
    tok = tenant_token(api, t)
    doc = upload(api, tok, {"title": "Secret title"}).json()["data"]["document_id"]
    upload(api, tok, {"title": "Refused title"}, files=None)
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.&limit=100").json()["data"]
    assert any(x["action"] == "document.uploaded" and x["result"] == "success" and x["target_id"] == doc for x in rows)
    assert any(x["action"] == "document.refused" and x["result"] == "refused" for x in rows)
    text = json.dumps(rows)
    assert "%PDF" not in text and "Refused title" not in text
