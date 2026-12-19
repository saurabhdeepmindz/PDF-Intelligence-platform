"""
@file    test_documents_compression_api.py
@module  EPIC-OPS-01 PDF core operations
@description Contract tests of compression (US-OPS01-003): API-DOC-21 asks to shrink a document at a quality level; the answer is 202 with the job and the size before;
             the original is kept unless the caller asks to replace it. The worker is not built yet, so the tests check the request, the refusals, the audit entry and
             what the operation route shows.
@story   US-OPS01-003
@ac      AC-OPS-09, AC-OPS-10, AC-OPS-11, AC-OPS-12, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
"""
import uuid

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_validation_api import WITH_SCRIPT, send
from test_tenants_api import UNKNOWN_ID, assert_error


def compress(doc):
    return f"{DOCS}/{doc}/operations/compress"


def test_TC_OPS01_003_C01_a_quality_level_gives_a_job_and_the_size_before(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    size = api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"]
    r = api.as_tenant(t, "POST", compress(d), {"quality": "medium"})
    assert r.status_code == 202, r.text
    data = r.json()["data"]
    assert data["job_id"] and data["size_before_bytes"] > 0
    assert size["document_id"] == d


def test_TC_OPS01_003_C02_every_quality_level_and_both_options_are_accepted(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for body in ({"quality": "low"}, {"quality": "medium", "web_optimise": False}, {"quality": "high", "web_optimise": True, "replace_original": False}, {"quality": "low", "replace_original": True}):
        assert api.as_tenant(t, "POST", compress(d), body).status_code == 202, body


def test_TC_OPS01_003_C03_the_original_is_kept_unless_the_caller_asks_to_replace_it(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    before = api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"]
    keep = api.as_tenant(t, "POST", compress(d), {"quality": "low"}).json()["data"]["job_id"]
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"] == before
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.compress&limit=20").json()["data"]
    assert rows[0]["target_id"] == keep and rows[0]["detail"]["replace_original"] is False
    swap = api.as_tenant(t, "POST", compress(d), {"quality": "low", "replace_original": True}).json()["data"]["job_id"]
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.compress&limit=20").json()["data"]
    assert rows[0]["target_id"] == swap and rows[0]["detail"]["replace_original"] is True


def test_TC_OPS01_003_C04_the_operation_route_shows_the_size_before_and_no_size_after_yet(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    job = api.as_tenant(t, "POST", compress(d), {"quality": "high"}).json()["data"]
    one = api.as_tenant(t, "GET", f"{DOCS}/operations/{job['job_id']}").json()["data"]
    assert one["kind"] == "compress" and one["state"] == "queued" and one["size_before_bytes"] == job["size_before_bytes"] and one["size_after_bytes"] is None


def test_TC_OPS01_003_C05_a_wrong_request_is_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for body, name in (({}, "quality"), ({"quality": "best"}, "quality"), ({"quality": 3}, "quality"), ({"quality": "low", "web_optimise": "yes"}, "web_optimise"),
                       ({"quality": "low", "replace_original": 1}, "replace_original"), ({"quality": "low", "extra": 1}, "extra")):
        err = assert_error(api.as_tenant(t, "POST", compress(d), body), 422, "VALIDATION_FAILED")
        assert err["fields"][0]["name"] == name, (body, err)


def test_TC_OPS01_003_C06_a_document_in_quarantine_cannot_be_compressed(api):
    t = api.make_tenant()["id"]
    bad = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    err = assert_error(api.as_tenant(t, "POST", compress(bad), {"quality": "low"}), 422, "VALIDATION_FAILED")
    assert err["fields"] == [{"name": "document_id", "message": "is in quarantine and cannot be used"}]


def test_TC_OPS01_003_C07_another_tenant_and_a_missing_document_are_not_found(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.as_tenant(other, "POST", compress(d), {"quality": "low"}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "POST", compress(UNKNOWN_ID), {"quality": "low"}), 404, "NOT_FOUND")


def test_TC_OPS01_003_C08_a_repeat_with_the_same_key_gives_the_first_job(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    h = {"Idempotency-Key": uuid.uuid4().hex}
    assert api.as_tenant(t, "POST", compress(d), {"quality": "low"}, h).json() == api.as_tenant(t, "POST", compress(d), {"quality": "low"}, h).json()


def test_TC_OPS01_003_C09_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.call("POST", compress(d), None, {"quality": "low"}), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", compress(d), {"quality": "low"}), 403, "PERMISSION_DENIED")
