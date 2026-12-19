"""
@file    test_documents_flatten_api.py
@module  EPIC-OPS-01 PDF core operations
@description Contract tests of flatten and sanitise (US-OPS01-007): API-DOC-24 flattens forms and annotations and removes metadata, scripts and hidden content as the caller chooses; the answer is 202
             with the job and the actions. The worker is not built yet, so the tests check the request, the refusals and the audit entry.
@story   US-OPS01-007
@ac      AC-OPS-25, AC-OPS-26, AC-OPS-27, AC-OPS-28, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
"""
import uuid

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_validation_api import WITH_SCRIPT, send
from test_tenants_api import UNKNOWN_ID, assert_error

ALL = ["flatten_forms", "flatten_annotations", "remove_metadata", "remove_scripts", "remove_hidden_content"]


def flatten(doc):
    return f"{DOCS}/{doc}/operations/flatten"


def test_TC_OPS01_007_C01_flattening_gives_a_job_and_lists_the_actions(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    r = api.as_tenant(t, "POST", flatten(d), {"actions": ["remove_scripts", "flatten_forms"]})
    assert r.status_code == 202, r.text
    assert r.json()["data"]["job_id"] and r.json()["data"]["actions"] == ["flatten_forms", "remove_scripts"]


def test_TC_OPS01_007_C02_every_action_is_accepted_and_metadata_can_be_kept(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert api.as_tenant(t, "POST", flatten(d), {"actions": ALL, "title": "Clean copy"}).status_code == 202
    kept = api.as_tenant(t, "POST", flatten(d), {"actions": [a for a in ALL if a != "remove_metadata"]})
    assert kept.status_code == 202 and "remove_metadata" not in kept.json()["data"]["actions"]


def test_TC_OPS01_007_C03_the_audit_entry_and_the_operation_route_show_the_request(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    job = api.as_tenant(t, "POST", flatten(d), {"actions": ["remove_hidden_content"]}).json()["data"]["job_id"]
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.flatten&limit=20").json()["data"]
    assert rows[0]["target_id"] == job and rows[0]["detail"]["actions"] == ["remove_hidden_content"]
    one = api.as_tenant(t, "GET", f"{DOCS}/operations/{job}").json()["data"]
    assert one["kind"] == "flatten" and one["state"] == "queued"


def test_TC_OPS01_007_C04_the_original_is_unchanged(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    before = api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"]
    api.as_tenant(t, "POST", flatten(d), {"actions": ALL})
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"] == before


def test_TC_OPS01_007_C05_a_wrong_request_is_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    cases = (({}, "actions"), ({"actions": []}, "actions"), ({"actions": ["shred"]}, "actions[0]"), ({"actions": ["flatten_forms", "flatten_forms"]}, "actions[1]"),
             ({"actions": ["flatten_forms"], "extra": 1}, "extra"), ({"actions": ["flatten_forms"], "title": ""}, "title"))
    for body, name in cases:
        err = assert_error(api.as_tenant(t, "POST", flatten(d), body), 422, "VALIDATION_FAILED")
        assert err["fields"][0]["name"] == name, (body, err)


def test_TC_OPS01_007_C06_a_document_in_quarantine_cannot_be_used(api):
    t = api.make_tenant()["id"]
    bad = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    err = assert_error(api.as_tenant(t, "POST", flatten(bad), {"actions": ["flatten_forms"]}), 422, "VALIDATION_FAILED")
    assert err["fields"] == [{"name": "document_id", "message": "is in quarantine and cannot be used"}]


def test_TC_OPS01_007_C07_another_tenant_and_a_missing_document_are_not_found(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t)
    body = {"actions": ["flatten_forms"]}
    assert_error(api.as_tenant(other, "POST", flatten(d), body), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "POST", flatten(UNKNOWN_ID), body), 404, "NOT_FOUND")


def test_TC_OPS01_007_C08_a_repeat_with_the_same_key_gives_the_first_job(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    h = {"Idempotency-Key": uuid.uuid4().hex}
    body = {"actions": ["flatten_forms"]}
    assert api.as_tenant(t, "POST", flatten(d), body, h).json() == api.as_tenant(t, "POST", flatten(d), body, h).json()


def test_TC_OPS01_007_C09_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    body = {"actions": ["flatten_forms"]}
    assert_error(api.call("POST", flatten(d), None, body), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", flatten(d), body), 403, "PERMISSION_DENIED")
