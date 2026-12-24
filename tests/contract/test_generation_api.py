"""
@file    test_generation_api.py
@module  EPIC-GEN-01 Generation, conversion and export
@description Contract tests of the export of structured output (US-GEN01-001): a document of the own tenant is exported as JSON, Markdown, HTML, plain text or DOCX, the file carries the document number and version and the page of each section, can be fetched again, uses the reviewed sections when a review exists, and is never reached by another tenant.
@story   US-GEN01-001
@ac      AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
@subtask ST-GEN01-001-BE-05
"""
import io
import json
import zipfile

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_review_api import H1, REVIEWS, op
from test_tenants_api import UNKNOWN_ID, assert_error

TYPES = {"json": "application/json", "markdown": "text/markdown", "html": "text/html", "text": "text/plain",
         "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"}


def export(api, t, d, body):
    return api.as_tenant(t, "POST", f"{DOCS}/{d}/exports", body)


def file_of(api, t, d, e):
    return api.as_tenant(t, "GET", f"{DOCS}/{d}/exports/{e}/file")


def events(api, t, action):
    return [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == action]


def test_TC_GEN01_001_C01_a_document_is_exported_in_each_format_and_the_file_is_fetched_again(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    for fmt, ctype in TYPES.items():
        r = export(api, t, d, {"format": fmt})
        assert r.status_code == 201, r.text
        e = r.json()["data"]
        assert e["document_id"] == d and e["format"] == fmt and e["version"] >= 1 and e["section_count"] >= 2 and e["content_type"] == ctype
        assert e["file_path"] == f"{DOCS}/{d}/exports/{e['id']}/file" and "storage" not in json.dumps(e).lower()
        f = file_of(api, t, d, e["id"])
        assert f.status_code == 200 and f.headers["Content-Type"] == ctype and len(f.content) == e["size_bytes"]
        assert f.headers["Content-Disposition"].startswith("attachment; filename=") and f.headers["X-Content-Type-Options"] == "nosniff"
        body = f.content
        if fmt == "json":
            j = json.loads(body)
            assert j["document"]["id"] == d and j["document"]["version"] == e["version"] and [s["title"] for s in j["sections"]][:2] == ["Fees", "Warranty"]
            assert j["sections"][0]["source"]["page"] == 1
        elif fmt == "docx":
            z = zipfile.ZipFile(io.BytesIO(body))
            assert z.testzip() is None
            xml = z.read("word/document.xml").decode("utf8")
            assert "Fees" in xml and "Warranty" in xml and d in xml
        else:
            assert d.encode() in body and b"Fees" in body and b"Warranty" in body
    assert len(events(api, t, "document.exported")) == 5 and len(events(api, t, "document.export_downloaded")) == 5


def test_TC_GEN01_001_C02_once_a_review_exists_the_reviewed_sections_are_exported_without_removed_ones(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    first = export(api, t, d, {"format": "json"}).json()["data"]
    assert first["content_source"] == "structure" and first["review_revision"] is None
    v = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]
    warranty = next(n for n in v["nodes"] if n["title"] == "Warranty")
    assert op(api, t, d, {"base_revision": v["revision"], "operation": "remove", "node_id": warranty["id"]}).status_code == 200
    again = export(api, t, d, {"format": "json"}).json()["data"]
    assert again["content_source"] == "review" and again["review_revision"] >= 2 and again["section_count"] == first["section_count"] - 1
    titles = [s["title"] for s in json.loads(file_of(api, t, d, again["id"]).content)["sections"]]
    assert "Fees" in titles and "Warranty" not in titles


def test_TC_GEN01_001_S01_other_tenants_unknown_ids_no_sign_in_and_bad_bodies_change_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, other = make(api, a, content=H1), make(api, a, content=H1 + b"\n% another")
    e = export(api, a, d, {"format": "json"}).json()["data"]
    assert_error(export(api, b, d, {"format": "json"}), 404, "NOT_FOUND")
    assert_error(file_of(api, b, d, e["id"]), 404, "NOT_FOUND")
    for bad in (UNKNOWN_ID, "not-an-id", "..%2F..%2Fetc%2Fpasswd", "%00"):
        assert_error(export(api, a, bad, {"format": "json"}), 404, "NOT_FOUND")
        assert_error(file_of(api, a, d, bad), 404, "NOT_FOUND")
    assert_error(file_of(api, a, other, e["id"]), 404, "NOT_FOUND")
    assert_error(api.call("POST", f"{DOCS}/{d}/exports", None, {"format": "json"}), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", f"{DOCS}/{d}/exports/{e['id']}/file", None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", f"{DOCS}/{d}/exports", {"format": "json"}), 403, "PERMISSION_DENIED")
    for bad in ({}, {"format": "pdf"}, {"format": "JSON"}, {"format": 5}, {"format": "json", "tenant_id": b}, {"format": "json", "path": "../x"}, [], "json"):
        assert_error(export(api, a, d, bad), 422, "VALIDATION_FAILED")
    assert len(events(api, a, "document.exported")) == 1
