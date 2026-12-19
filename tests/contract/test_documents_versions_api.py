"""
@file    test_documents_versions_api.py
@module  EPIC-DOC-01 Documents, versions and retention
@description Contract tests of version management (US-DOC01-005): API-DOC-14 adds a new file to a document as its next version under the same document number; API-DOC-12 lists the versions and
             API-DOC-13 reads one by number. The earlier files stay stored; a file that fails the checks adds no version.
@story   US-DOC01-005
@ac      AC-DOC-11, AC-DOC-12, AC-DOC-13, AC-DOC-14, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
"""
import uuid
from pathlib import Path

import requests

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS, tenant_token
from test_documents_validation_api import WITH_SCRIPT, pages
from test_tenants_api import UNKNOWN_ID, assert_error


def versions(doc):
    return f"{DOCS}/{doc}/versions"


def add(api, t, doc, content=None, token=None, **kw):
    body = content if content is not None else pages(3) + uuid.uuid4().hex.encode()
    files = {"file": ("next.pdf", body, "application/pdf")}
    headers = {"Authorization": f"Bearer {token or tenant_token(api, t)}", **kw.pop("headers", {})}
    return requests.post(api.base + versions(doc), files=files, data=kw.pop("data", None), headers=headers, timeout=30)


def stored(api, tenant, key):
    return Path(api.storage_dir) / key


def test_TC_DOC01_005_C01_a_document_that_was_never_versioned_shows_one_current_version(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    r = api.as_tenant(t, "GET", versions(d))
    assert r.status_code == 200, r.text
    rows = r.json()["data"]
    assert len(rows) == 1 and r.json()["meta"]["next_cursor"] is None
    assert rows[0]["version"] == 1 and rows[0]["current"] is True and rows[0]["document_id"] == d
    assert set(rows[0]) >= {"original_name", "size_bytes", "content_hash", "page_count", "source", "uploaded_by", "created_at"}
    assert "storage" not in str(rows[0]).lower()
    assert api.as_tenant(t, "GET", f"{versions(d)}/1").json()["data"]["version"] == 1


def test_TC_DOC01_005_C02_a_new_file_becomes_the_next_version_under_the_same_document_number(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    r = add(api, t, d)
    assert r.status_code == 202, r.text
    got = r.json()["data"]
    assert got["document_id"] == d and got["version"] == 2 and got["job_id"] and got["status_path"].endswith(f"/{d}/status")
    doc = api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]
    assert doc["version"] == 2 and doc["original_name"] == "next.pdf" and doc["status"] == "Queued"
    rows = api.as_tenant(t, "GET", versions(d)).json()["data"]
    assert [(x["version"], x["current"]) for x in rows] == [(2, True), (1, False)]
    assert rows[0]["original_name"] == "next.pdf" and rows[0]["uploaded_by"]
    one = api.as_tenant(t, "GET", f"{versions(d)}/1").json()["data"]
    assert one["current"] is False and one["version"] == 1


def test_TC_DOC01_005_C03_the_earlier_files_stay_stored_and_are_kept_in_locked_form(api):
    t = api.make_tenant()["id"]
    first = pages(2) + b"first-file-marker-11"
    d = make(api, t, content=first)
    before = {p.name for p in (Path(api.storage_dir) / t).iterdir()}
    assert add(api, t, d, pages(3) + b"second-file-marker-22").status_code == 202
    assert add(api, t, d, pages(4) + b"third-file-marker-33").status_code == 202
    after = {p.name for p in (Path(api.storage_dir) / t).iterdir()}
    assert before <= after and len(after) >= len(before) + 2
    for name in after:
        raw = (Path(api.storage_dir) / t / name).read_bytes()
        assert raw.startswith(b"PDFE1") and b"%PDF" not in raw
    assert [x["version"] for x in api.as_tenant(t, "GET", versions(d)).json()["data"]] == [3, 2, 1]


def test_TC_DOC01_005_C04_a_file_that_fails_the_checks_adds_no_version_and_the_current_one_stays(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    files_before = len(list((Path(api.storage_dir) / t).iterdir()))
    err = assert_error(add(api, t, d, WITH_SCRIPT), 422, "VALIDATION_FAILED")
    assert err["fields"][0]["name"] == "file"
    assert_error(add(api, t, d, b"MZ not a pdf"), 422, "VALIDATION_FAILED")
    assert_error(add(api, t, d, b"%PDF-1.7\n garbage with no structure"), 422, "VALIDATION_FAILED")
    doc = api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]
    assert doc["version"] == 1 and doc["status"] == "Queued"
    assert len(api.as_tenant(t, "GET", versions(d)).json()["data"]) == 1
    assert len(list((Path(api.storage_dir) / t).iterdir())) == files_before


def test_TC_DOC01_005_C05_the_same_file_as_the_current_version_is_refused(api):
    t = api.make_tenant()["id"]
    body = pages(2) + b"same-bytes-5"
    d = make(api, t, content=body)
    err = assert_error(add(api, t, d, body), 422, "VALIDATION_FAILED")
    assert "same file" in err["fields"][0]["message"]
    assert add(api, t, d, pages(2) + b"other-bytes-5").status_code == 202
    assert_error(add(api, t, d, pages(2) + b"other-bytes-5"), 422, "VALIDATION_FAILED")


def test_TC_DOC01_005_C06_the_list_is_read_in_pages_newest_first_with_a_checked_cursor(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for _ in range(4):
        assert add(api, t, d).status_code == 202
    first = api.as_tenant(t, "GET", versions(d) + "?limit=2").json()
    second = api.as_tenant(t, "GET", versions(d) + f"?limit=2&cursor={first['meta']['next_cursor']}").json()
    third = api.as_tenant(t, "GET", versions(d) + f"?limit=2&cursor={second['meta']['next_cursor']}").json()
    assert [x["version"] for p in (first, second, third) for x in p["data"]] == [5, 4, 3, 2, 1]
    assert third["meta"]["next_cursor"] is None
    for q, name in (("?limit=101", "limit"), ("?limit=0", "limit"), ("?cursor=garbage", "cursor"), ("?extra=1", "extra")):
        assert assert_error(api.as_tenant(t, "GET", versions(d) + q), 422, "VALIDATION_FAILED")["fields"][0]["name"] == name


def test_TC_DOC01_005_C07_one_version_is_read_by_number_and_a_wrong_number_is_refused(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert add(api, t, d).status_code == 202
    assert api.as_tenant(t, "GET", f"{versions(d)}/2").json()["data"]["current"] is True
    assert_error(api.as_tenant(t, "GET", f"{versions(d)}/9"), 404, "NOT_FOUND")
    for bad in ("0", "abc", "1;drop", "01"):
        assert assert_error(api.as_tenant(t, "GET", f"{versions(d)}/{bad}"), 422, "VALIDATION_FAILED")["fields"][0]["name"] == "version_id"


def test_TC_DOC01_005_S01_another_tenant_sees_and_changes_nothing(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.as_tenant(other, "GET", versions(d)), 404, "NOT_FOUND")
    assert_error(api.as_tenant(other, "GET", f"{versions(d)}/1"), 404, "NOT_FOUND")
    assert_error(add(api, other, d), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", versions(UNKNOWN_ID)), 404, "NOT_FOUND")
    assert_error(add(api, t, UNKNOWN_ID), 404, "NOT_FOUND")
    assert len(api.as_tenant(t, "GET", versions(d)).json()["data"]) == 1


def test_TC_DOC01_005_S02_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for method, path in (("GET", versions(d)), ("GET", f"{versions(d)}/1")):
        assert_error(api.call(method, path, None), 401, "UNAUTHENTICATED")
        assert_error(api.as_admin(method, path), 403, "PERMISSION_DENIED")
    assert requests.post(api.base + versions(d), files={"file": ("a.pdf", pages(1), "application/pdf")}, timeout=30).status_code == 401


def test_TC_DOC01_005_S03_other_fields_and_a_second_file_are_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    err = assert_error(add(api, t, d, data={"title": "no"}), 422, "VALIDATION_FAILED")
    assert err["fields"][0]["name"] == "title"
    err = assert_error(requests.post(api.base + versions(d), data={"password": "x"}, files={}, headers={"Authorization": f"Bearer {tenant_token(api, t)}"}, timeout=30), 422, "VALIDATION_FAILED")
    assert err["fields"]


def test_TC_DOC01_005_S04_the_same_idempotency_key_gives_the_first_result_and_adds_one_version(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    body = pages(2) + b"idem-5"
    a = add(api, t, d, body, headers={"Idempotency-Key": "ver-key-1"})
    b = add(api, t, d, body, headers={"Idempotency-Key": "ver-key-1"})
    assert a.status_code == 202 and b.status_code == 202 and a.json()["data"]["version"] == b.json()["data"]["version"] == 2
    assert len(api.as_tenant(t, "GET", versions(d)).json()["data"]) == 2


def test_TC_DOC01_005_S05_each_new_version_and_each_refusal_is_in_the_audit_trail_without_the_content(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert add(api, t, d, pages(2) + b"audit-marker-55").status_code == 202
    add(api, t, d, WITH_SCRIPT)
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    added = [x for x in rows if x["action"] == "document.version_added"]
    assert added and added[0]["target_id"] == d and added[0]["detail"]["version"] == 2
    assert any(x["action"] == "document.refused" and x["detail"].get("operation") == "version" for x in rows)
    assert "audit-marker-55" not in str(rows) and "%PDF" not in str(rows)
