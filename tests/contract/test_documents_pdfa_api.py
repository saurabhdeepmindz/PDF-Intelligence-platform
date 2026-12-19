"""
@file    test_documents_pdfa_api.py
@module  EPIC-OPS-01 PDF core operations
@description Contract tests of PDF/A conversion (US-OPS01-008): API-DOC-37 converts a document to the PDF/A level the caller chooses (1b, 2b or 3b); the answer is 202
             with the job and the level. The worker is not built yet, so the tests check the request, the refusals and the audit entry.
@story   US-OPS01-008
@ac      AC-OPS-29, AC-OPS-30, AC-OPS-31, AC-OPS-32, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
"""
import uuid

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_validation_api import WITH_SCRIPT, send
from test_tenants_api import UNKNOWN_ID, assert_error


def pdfa(doc):
    return f"{DOCS}/{doc}/operations/pdfa"


def test_TC_OPS01_008_C01_converting_gives_a_job_and_shows_the_level(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    r = api.as_tenant(t, "POST", pdfa(d), {"level": "2b"})
    assert r.status_code == 202, r.text
    assert r.json()["data"]["job_id"] and r.json()["data"]["level"] == "2b"


def test_TC_OPS01_008_C02_every_level_is_accepted_and_a_title_may_be_given(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for level in ("1b", "2b", "3b"):
        assert api.as_tenant(t, "POST", pdfa(d), {"level": level, "title": "Archive copy"}).status_code == 202


def test_TC_OPS01_008_C03_the_audit_entry_and_the_operation_route_show_the_request(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    job = api.as_tenant(t, "POST", pdfa(d), {"level": "3b"}).json()["data"]["job_id"]
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.pdfa&limit=20").json()["data"]
    assert rows[0]["target_id"] == job and rows[0]["detail"]["level"] == "3b"
    one = api.as_tenant(t, "GET", f"{DOCS}/operations/{job}").json()["data"]
    assert one["kind"] == "pdfa" and one["state"] == "queued" and one["source_ids"] == [d]


def test_TC_OPS01_008_C04_the_original_is_unchanged(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    before = api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"]
    api.as_tenant(t, "POST", pdfa(d), {"level": "1b"})
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"] == before


def test_TC_OPS01_008_C05_a_wrong_request_is_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    cases = (({}, "level"), ({"level": "4u"}, "level"), ({"level": 2}, "level"), ({"level": "1b", "extra": 1}, "extra"), ({"level": "1b", "title": ""}, "title"))
    for body, name in cases:
        err = assert_error(api.as_tenant(t, "POST", pdfa(d), body), 422, "VALIDATION_FAILED")
        assert err["fields"][0]["name"] == name, (body, err)


def test_TC_OPS01_008_C06_a_document_in_quarantine_cannot_be_used(api):
    t = api.make_tenant()["id"]
    bad = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    err = assert_error(api.as_tenant(t, "POST", pdfa(bad), {"level": "1b"}), 422, "VALIDATION_FAILED")
    assert err["fields"] == [{"name": "document_id", "message": "is in quarantine and cannot be used"}]


def test_TC_OPS01_008_C07_another_tenant_and_a_missing_document_are_not_found(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.as_tenant(other, "POST", pdfa(d), {"level": "1b"}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "POST", pdfa(UNKNOWN_ID), {"level": "1b"}), 404, "NOT_FOUND")


def test_TC_OPS01_008_C08_a_repeat_with_the_same_key_gives_the_first_job(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    h = {"Idempotency-Key": uuid.uuid4().hex}
    assert api.as_tenant(t, "POST", pdfa(d), {"level": "1b"}, h).json() == api.as_tenant(t, "POST", pdfa(d), {"level": "1b"}, h).json()


def test_TC_OPS01_008_C09_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.call("POST", pdfa(d), None, {"level": "1b"}), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", pdfa(d), {"level": "1b"}), 403, "PERMISSION_DENIED")
