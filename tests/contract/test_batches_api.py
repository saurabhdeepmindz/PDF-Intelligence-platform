"""
@file    test_batches_api.py
@module  EPIC-ING-01 Document ingestion, batches and connectors
@description Contract tests of the batch upload (US-ING01-002): API-BAT-01 create a batch (several files or one ZIP file),
             API-BAT-02 list batches, API-BAT-03 get a batch with the status of each file. The limits of a batch are the tenant
             settings max_batch_files and max_batch_mb (API-TEN-10).
@story   US-ING01-002
@ac      AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03
"""
import io
import zipfile

import requests

from test_documents_upload_api import tenant_token
from test_tenants_api import UNKNOWN_ID, assert_error

BATCHES = "/api/v1/batches"
CURRENT = "/api/v1/tenants/current"


def pdf(n):
    return f"%PDF-1.7\n% file {n} {'x' * n}\n%%EOF".encode()


def send(api, token, files, data=None, headers=None):
    parts = [(k, (None, v)) for k, v in (data or {}).items()]
    parts += [("file", (name, content, ctype)) for name, content, ctype in files]
    h = {"Authorization": f"Bearer {token}"} if token else {}
    return requests.post(api.base + BATCHES, files=parts or None, data=None if parts else {}, headers={**h, **(headers or {})}, timeout=60)


def make(api, t, names, data=None):
    return send(api, tenant_token(api, t), [(n, pdf(i + 1), "application/pdf") for i, n in enumerate(names)], data)


def zipped(items):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for name, content in items:
            z.writestr(name, content)
    return buf.getvalue()


def test_TC_ING01_002_C01_several_files_become_one_batch_with_a_document_and_a_job_each(api):
    t = api.make_tenant()["id"]
    r = make(api, t, ["a.pdf", "b.pdf", "c.pdf"], {"title": "December", "tags": "dec"})
    assert r.status_code == 202, r.text
    d = r.json()["data"]
    assert d["file_count"] == 3 and d["accepted"] == 3 and d["refused"] == 0 and d["status_path"].endswith(d["batch_id"])
    assert len({f["document_id"] for f in d["files"]}) == 3 and all(f["job_id"] for f in d["files"])
    for f in d["files"]:
        job = api.as_tenant(t, "GET", f"/api/v1/jobs/{f['job_id']}")
        assert job.status_code == 200 and job.json()["data"]["document_id"] == f["document_id"]
    got = api.as_tenant(t, "GET", d["status_path"]).json()["data"]
    assert got["title"] == "December" and got["counts"] == {"complete": 0, "running": 3, "failed": 0}
    assert [(f["file_name"], f["status"]) for f in got["files"]] == [("a.pdf", "Queued"), ("b.pdf", "Queued"), ("c.pdf", "Queued")]
    doc = api.as_tenant(t, "GET", f"/api/v1/documents/{d['files'][0]['document_id']}/status")
    assert doc.status_code == 200


def test_TC_ING01_002_C02_a_file_that_is_refused_does_not_stop_the_others(api):
    t = api.make_tenant()["id"]
    tok = tenant_token(api, t)
    r = send(api, tok, [("a.pdf", pdf(1), "application/pdf"), ("notes.pdf", b"just text", "application/pdf"), ("empty.pdf", b"", "application/pdf"), ("b.pdf", pdf(2), "application/pdf")])
    assert r.status_code == 202, r.text
    d = r.json()["data"]
    assert (d["accepted"], d["refused"]) == (2, 2)
    assert {f["file_name"]: f["reason"] for f in d["files"] if not f["accepted"]} == {"notes.pdf": "is not a PDF document", "empty.pdf": "is empty"}
    got = api.as_tenant(t, "GET", d["status_path"]).json()["data"]
    assert got["file_count"] == 4 and got["refused"] == 2 and len(got["files"]) == 2 and len(got["refused_files"]) == 2


def test_TC_ING01_002_C03_one_zip_file_is_opened_and_each_pdf_in_it_becomes_a_document(api):
    t = api.make_tenant()["id"]
    z = zipped([("in/a.pdf", pdf(1)), ("in/b.pdf", pdf(2)), ("readme.txt", b"hello")])
    r = send(api, tenant_token(api, t), [("files.zip", z, "application/zip")])
    assert r.status_code == 202, r.text
    d = r.json()["data"]
    assert (d["accepted"], d["refused"]) == (2, 1)
    assert sorted(f["file_name"] for f in d["files"] if f["accepted"]) == ["a.pdf", "b.pdf"]
    assert [f["reason"] for f in d["files"] if not f["accepted"]] == ["is not a PDF file"]


def test_TC_ING01_002_C04_the_limits_of_the_tenant_are_kept_and_nothing_is_stored_when_they_are_passed(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "PATCH", CURRENT, {"max_batch_files": 2, "max_batch_mb": 1}).status_code == 200
    tok = tenant_token(api, t)
    err = assert_error(make(api, t, ["a.pdf", "b.pdf", "c.pdf"]), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["files"]
    err = assert_error(send(api, tok, [("big.zip", zipped([(f"f{i}.pdf", pdf(i + 1)) for i in range(60)]), "application/zip")]), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["files"]
    bomb = zipped([("bomb.pdf", b"%PDF-" + b"0" * (3 * 1024 * 1024))])
    assert len(bomb) < 100_000
    err = assert_error(send(api, tok, [("bomb.zip", bomb, "application/zip")]), 422, "VALIDATION_FAILED")
    assert "unpack" in err["fields"][0]["message"]
    assert_error(send(api, tok, [("big.pdf", b"%PDF-" + b"0" * (2 * 1024 * 1024), "application/pdf")]), 413, "PAYLOAD_TOO_LARGE")
    assert_error(send(api, tok, [("bad.zip", b"this is not a zip file", "application/zip")]), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "GET", BATCHES).json()["data"] == []


def test_TC_ING01_002_C05_batches_are_listed_newest_first_with_counts_and_pages(api):
    t = api.make_tenant()["id"]
    first = make(api, t, ["a.pdf"], {"title": "one"}).json()["data"]["batch_id"]
    second = make(api, t, ["b.pdf", "c.pdf"], {"title": "two"}).json()["data"]["batch_id"]
    r = api.as_tenant(t, "GET", BATCHES)
    assert r.status_code == 200
    rows = r.json()["data"]
    assert [b["batch_id"] for b in rows] == [second, first] and rows[0]["counts"] == {"complete": 0, "running": 2, "failed": 0}
    p1 = api.as_tenant(t, "GET", BATCHES + "?limit=1").json()
    assert [b["batch_id"] for b in p1["data"]] == [second] and p1["meta"]["next_cursor"]
    p2 = api.as_tenant(t, "GET", BATCHES + "?limit=1&cursor=" + p1["meta"]["next_cursor"]).json()
    assert [b["batch_id"] for b in p2["data"]] == [first] and p2["meta"]["next_cursor"] is None


def test_TC_ING01_002_C06_the_duplicate_choice_applies_to_each_file_and_the_rest_of_the_batch_goes_on(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "PATCH", CURRENT, {"duplicate_policy": "refuse"}).status_code == 200
    tok = tenant_token(api, t)
    r = send(api, tok, [("a.pdf", pdf(1), "application/pdf"), ("a-copy.pdf", pdf(1), "application/pdf"), ("b.pdf", pdf(2), "application/pdf")])
    d = r.json()["data"]
    assert (d["accepted"], d["refused"]) == (2, 1)
    dup = [f for f in d["files"] if not f["accepted"]][0]
    assert dup["file_name"] == "a-copy.pdf" and "duplicate" in dup["reason"] and d["files"][0]["document_id"] in dup["reason"]


def test_TC_ING01_002_S01_only_the_owner_tenant_can_see_a_batch_and_the_numbers_are_checked(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    batch = make(api, a, ["a.pdf"]).json()["data"]["batch_id"]
    assert_error(api.as_tenant(b, "GET", f"{BATCHES}/{batch}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", f"{BATCHES}/{UNKNOWN_ID}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", f"{BATCHES}/not-a-number"), 422, "VALIDATION_FAILED")
    assert api.as_tenant(b, "GET", BATCHES).json()["data"] == []
    assert_error(api.as_tenant(a, "GET", BATCHES + "?limit=0"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(a, "GET", BATCHES + "?cursor=%25%25%25"), 422, "VALIDATION_FAILED")


def test_TC_ING01_002_S02_no_sign_in_and_the_platform_administrator_are_refused_and_bad_requests_are_named(api):
    t = api.make_tenant()["id"]
    assert send(api, None, [("a.pdf", pdf(1), "application/pdf")]).status_code == 401
    assert api.call("GET", BATCHES, None).status_code == 401
    assert send(api, api.admin, [("a.pdf", pdf(1), "application/pdf")]).status_code == 403
    assert api.as_admin("GET", BATCHES).status_code == 403
    tok = tenant_token(api, t)
    err = assert_error(send(api, tok, [("a.pdf", pdf(1), "application/pdf")], {"surprise": "x"}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["surprise"]
    err = assert_error(send(api, tok, [("a.pdf", pdf(1), "application/pdf")], {"profile": "reviewed"}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["profile"]
    err = assert_error(send(api, tok, [], {"title": "no files"}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["files"]


def test_TC_ING01_002_S03_the_batch_limits_are_whole_numbers_in_range(api):
    t = api.make_tenant()["id"]
    ing = api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["ingestion"]
    assert ing["max_batch_files"] == 20 and ing["max_batch_mb"] == 50
    for field, bad in (("max_batch_files", 0), ("max_batch_files", 101), ("max_batch_mb", 101), ("max_batch_mb", 1.5), ("max_batch_mb", "5")):
        err = assert_error(api.as_tenant(t, "PATCH", CURRENT, {field: bad}), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == [field], (field, bad)
