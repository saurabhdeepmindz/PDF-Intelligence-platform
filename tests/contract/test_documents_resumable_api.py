"""
@file    test_documents_resumable_api.py
@module  EPIC-ING-01 Document ingestion, batches and connectors
@description Contract tests of the large file and resumable upload (API-DOC-02, API-DOC-03, API-DOC-04) against the running API in test mode.
@story   US-ING01-003
@ac      AC-ING-11 to AC-ING-15, AC-SEC-ING-01 to AC-SEC-ING-04
"""
import hashlib
import json

import requests

from test_documents_status_api import DOCS
from test_documents_upload_api import PDF, tenant_token
from test_tenants_api import UNKNOWN_ID, assert_error

UPLOADS = DOCS + "/uploads"
PART = 256 * 1024
BODY = PDF + b"A" * (PART * 2 + 1234 - len(PDF))
SHA = hashlib.sha256(BODY).hexdigest()


def piece(n):
    return BODY[(n - 1) * PART: n * PART]


def start(api, tenant_id, **over):
    return api.as_tenant(tenant_id, "POST", UPLOADS, {"file_name": "big.pdf", "size_bytes": len(BODY), "part_size_bytes": PART, "sha256": SHA, "title": "Big file", **over})


def put_part(api, tenant_id, upload_id, n, data, content_type="application/octet-stream"):
    return requests.put(f"{api.base}{UPLOADS}/{upload_id}/parts/{n}", data=data, headers={"Authorization": f"Bearer {tenant_token(api, tenant_id)}", "Content-Type": content_type}, timeout=30)


def complete(api, tenant_id, upload_id, headers=None):
    return api.as_tenant(tenant_id, "POST", f"{UPLOADS}/{upload_id}/complete", None, headers)


def test_TC_ING01_003_C01_a_large_file_sent_in_parts_out_of_order_is_joined_into_one_document(api):
    t = api.make_tenant()["id"]
    s = start(api, t)
    assert s.status_code == 201, s.text
    u = s.json()["data"]
    assert u["total_parts"] == 3 and u["part_size_bytes"] == PART and u["parts_received"] == [] and u["next_part"] == 1 and u["expires_at"]
    for n in (3, 1, 2):
        r = put_part(api, t, u["upload_id"], n, piece(n))
        assert r.status_code == 200, r.text
    done = complete(api, t, u["upload_id"])
    assert done.status_code == 202, done.text
    d = done.json()["data"]
    assert set(d) >= {"document_id", "job_id", "status_path"}
    assert api.as_tenant(t, "GET", f"{DOCS}/{d['document_id']}/status").json()["data"]["status"] == "Queued"
    assert api.as_tenant(t, "GET", f"/api/v1/jobs/{d['job_id']}").json()["data"]["document_id"] == d["document_id"]


def test_TC_ING01_003_C02_an_interrupted_upload_continues_from_the_first_missing_part(api):
    t = api.make_tenant()["id"]
    u = start(api, t).json()["data"]
    put_part(api, t, u["upload_id"], 1, piece(1))
    r = put_part(api, t, u["upload_id"], 3, piece(3)).json()["data"]
    assert r["parts_received"] == [1, 3] and r["next_part"] == 2 and r["part_sha256"] == hashlib.sha256(piece(3)).hexdigest()
    again = put_part(api, t, u["upload_id"], 1, piece(1))   # a part sent again is accepted
    assert again.status_code == 200 and again.json()["data"]["parts_received"] == [1, 3]
    early = assert_error(complete(api, t, u["upload_id"]), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in early["fields"]] == ["parts"] and "2" in early["fields"][0]["message"]
    assert put_part(api, t, u["upload_id"], 2, piece(2)).json()["data"]["next_part"] is None
    assert complete(api, t, u["upload_id"]).status_code == 202


def test_TC_ING01_003_C03_a_joined_file_that_does_not_match_the_checksum_is_refused_and_no_document_is_made(api):
    t = api.make_tenant()["id"]
    u = start(api, t, sha256="f" * 64).json()["data"]
    for n in (1, 2, 3):
        put_part(api, t, u["upload_id"], n, piece(n))
    body = assert_error(complete(api, t, u["upload_id"]), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in body["fields"]] == ["file"]
    again = assert_error(complete(api, t, u["upload_id"]), 422, "VALIDATION_FAILED")   # still open, still refused
    assert [f["name"] for f in again["fields"]] == ["file"]


def test_TC_ING01_003_C04_a_wrong_part_a_part_number_out_of_range_and_a_wrong_content_type_are_refused(api):
    t = api.make_tenant()["id"]
    u = start(api, t).json()["data"]["upload_id"]
    assert [f["name"] for f in assert_error(put_part(api, t, u, 2, b"short"), 422, "VALIDATION_FAILED")["fields"]] == ["part"]
    assert [f["name"] for f in assert_error(put_part(api, t, u, 4, piece(1)), 422, "VALIDATION_FAILED")["fields"]] == ["part_number"]
    assert [f["name"] for f in assert_error(put_part(api, t, u, 1, b" " * PART), 422, "VALIDATION_FAILED")["fields"]] == ["file"]
    assert [f["name"] for f in assert_error(put_part(api, t, u, 1, piece(1), "application/json"), 422, "VALIDATION_FAILED")["fields"]] == ["(body)"]
    assert_error(put_part(api, t, u, "abc", piece(1)), 422, "VALIDATION_FAILED")


def test_TC_ING01_003_C05_another_tenant_an_unknown_upload_the_platform_administrator_and_no_credential_are_refused(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    u = start(api, a).json()["data"]["upload_id"]
    assert_error(put_part(api, b, u, 1, piece(1)), 404, "NOT_FOUND")
    assert_error(complete(api, b, u), 404, "NOT_FOUND")
    assert_error(complete(api, a, UNKNOWN_ID), 404, "NOT_FOUND")
    assert_error(api.as_admin("POST", UPLOADS, {"file_name": "x.pdf", "size_bytes": 10, "title": "t"}), 403, "PERMISSION_DENIED")
    assert_error(api.call("POST", UPLOADS, None, {"file_name": "x.pdf", "size_bytes": 10, "title": "t"}), 401, "UNAUTHENTICATED")
    assert_error(requests.put(f"{api.base}{UPLOADS}/{u}/parts/1", data=piece(1), headers={"Content-Type": "application/octet-stream"}, timeout=15), 401, "UNAUTHENTICATED")


def test_TC_ING01_003_C06_a_file_larger_than_the_platform_maximum_wrong_fields_and_an_oversize_part_are_refused(api):
    t = api.make_tenant()["id"]
    body = assert_error(start(api, t, size_bytes=600 * 1024 * 1024), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in body["fields"]] == ["size_bytes"]
    body = assert_error(start(api, t, title="", colour="red", part_size_bytes=10), 422, "VALIDATION_FAILED")
    assert {f["name"] for f in body["fields"]} == {"title", "colour", "part_size_bytes"}
    u = start(api, t).json()["data"]["upload_id"]
    try:
        r = put_part(api, t, u, 1, b"%PDF" + b"0" * (9 * 1024 * 1024))
    except requests.ConnectionError:
        return
    assert r.status_code == 413 and r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_ING01_003_C07_the_finish_called_again_gives_the_same_document(api):
    t = api.make_tenant()["id"]
    u = start(api, t).json()["data"]["upload_id"]
    for n in (1, 2, 3):
        put_part(api, t, u, n, piece(n))
    a = complete(api, t, u).json()["data"]
    b = complete(api, t, u)
    assert b.status_code == 202 and b.json()["data"]["document_id"] == a["document_id"]
    assert_error(put_part(api, t, u, 1, piece(1)), 422, "STATE_NOT_ALLOWED")


def test_TC_ING01_003_C08_the_start_the_finish_and_a_refusal_are_written_to_the_audit_trail_without_the_file(api):
    t = api.make_tenant()["id"]
    u = start(api, t).json()["data"]["upload_id"]
    for n in (1, 2, 3):
        put_part(api, t, u, n, piece(n))
    doc = complete(api, t, u).json()["data"]["document_id"]
    put_part(api, t, u, 2, b"x")
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.&limit=100").json()["data"]
    actions = {(x["action"], x["result"]) for x in rows}
    assert {("document.upload_started", "success"), ("document.uploaded", "success"), ("document.refused", "refused")} <= actions
    assert any(x["action"] == "document.uploaded" and x["target_id"] == doc for x in rows)
    assert "%PDF" not in json.dumps(rows) and "Big file" not in json.dumps(rows)
