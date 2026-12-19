"""
@file    test_documents_render_api.py
@module  EPIC-OPS-01 PDF core operations
@description Contract tests of page pictures (US-OPS01-009): API-DOC-17 asks for one page, a range or the whole document as PNG, JPEG or WebP at a chosen resolution, or as a thumbnail; the answer is 202
             with the job while the pictures are made and the same request made again gives the same job. The worker is not built yet, so the tests check the request, the reuse, the refusals and the audit entry.
@story   US-OPS01-009
@ac      AC-OPS-33, AC-OPS-34, AC-OPS-35, AC-OPS-36, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
"""
import uuid

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_validation_api import WITH_SCRIPT, send
from test_tenants_api import UNKNOWN_ID, assert_error



def img(doc, page, query=""):
    return f"{DOCS}/{doc}/pages/{page}/image{query}"


def test_TC_OPS01_009_C01_asking_for_a_page_gives_a_job_with_the_settings(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    r = api.as_tenant(t, "GET", img(d, 1))
    assert r.status_code == 202, r.text
    data = r.json()["data"]
    assert data["job_id"] and data["state"] == "queued" and data["pages"] == 1 and data["format"] == "png" and data["dpi"] == 150


def test_TC_OPS01_009_C02_a_range_the_whole_document_formats_resolution_and_thumbnail_are_accepted(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert api.as_tenant(t, "GET", img(d, "1-2", "?format=webp&dpi=72")).json()["data"]["format"] == "webp"
    assert api.as_tenant(t, "GET", img(d, "all", "?format=jpeg")).json()["data"]["pages"] >= 1
    th = api.as_tenant(t, "GET", img(d, 1, "?thumbnail=true")).json()["data"]
    assert th["width"] == 256 and "dpi" not in th


def test_TC_OPS01_009_C03_the_same_request_is_answered_from_the_first_job(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    a = api.as_tenant(t, "GET", img(d, 1, "?format=jpeg&dpi=96")).json()["data"]["job_id"]
    assert api.as_tenant(t, "GET", img(d, 1, "?format=jpeg&dpi=96")).json()["data"]["job_id"] == a
    assert api.as_tenant(t, "GET", img(d, 1, "?format=jpeg&dpi=97")).json()["data"]["job_id"] != a


def test_TC_OPS01_009_C04_the_operation_route_and_the_audit_entry_show_the_request_once(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    job = api.as_tenant(t, "GET", img(d, 1)).json()["data"]["job_id"]
    api.as_tenant(t, "GET", img(d, 1))
    one = api.as_tenant(t, "GET", f"{DOCS}/operations/{job}").json()["data"]
    assert one["kind"] == "render" and one["state"] == "queued" and one["source_ids"] == [d]
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.render&limit=20").json()["data"]
    assert [r["target_id"] for r in rows].count(job) == 1


def test_TC_OPS01_009_C05_a_wrong_request_is_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    cases = ((img(d, "x"), "page_number"), (img(d, 1, "?format=gif"), "format"), (img(d, 1, "?dpi=500"), "dpi"), (img(d, 1, "?extra=1"), "extra"),
             (img(d, 1, "?thumbnail=yes"), "thumbnail"), (img(d, 1, "?thumbnail=true&dpi=72"), "dpi"), (img(d, "5-2"), "page_number"))
    for path, name in cases:
        err = assert_error(api.as_tenant(t, "GET", path), 422, "VALIDATION_FAILED")
        assert err["fields"][0]["name"] == name, (path, err)


def test_TC_OPS01_009_C06_a_page_outside_the_document_is_named(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    err = assert_error(api.as_tenant(t, "GET", img(d, 500)), 422, "VALIDATION_FAILED")
    assert err["fields"][0]["name"] == "page_number"


def test_TC_OPS01_009_C07_a_document_in_quarantine_cannot_be_used(api):
    t = api.make_tenant()["id"]
    bad = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    err = assert_error(api.as_tenant(t, "GET", img(bad, 1)), 422, "VALIDATION_FAILED")
    assert err["fields"] == [{"name": "document_id", "message": "is in quarantine and cannot be used"}]


def test_TC_OPS01_009_C08_another_tenant_and_a_missing_document_are_not_found(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.as_tenant(other, "GET", img(d, 1)), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", img(UNKNOWN_ID, 1)), 404, "NOT_FOUND")


def test_TC_OPS01_009_C09_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.call("GET", img(d, 1), None, None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", img(d, 1)), 403, "PERMISSION_DENIED")
