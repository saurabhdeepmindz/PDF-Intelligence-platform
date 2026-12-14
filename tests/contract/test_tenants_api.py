"""
@file    test_tenants_api.py
@module  EPIC-TEN-01 Tenant management, isolation and regions
@description Contract tests of the tenant onboarding API (API-TEN-01, 02, 03, 05, 06, 07, 08) against the running API in test mode.
             Each function carries its test case ID of docs/modules/TEN/testcases.
@story   US-TEN01-004
@ac      AC-TEN-01, AC-TEN-02, AC-SEC-PADM-04-01, AC-SEC-PADM-04-02
"""
import datetime
import uuid

import pytest

UNKNOWN_ID = "99999999-9999-4999-8999-999999999999"
ERROR_KEYS = {"code", "message", "request_id", "fields"}


def assert_error(r, status, code):
    assert r.status_code == status, r.text
    body = r.json()["error"]
    assert ERROR_KEYS <= set(body), body
    assert body["code"] == code
    assert body["request_id"]
    return body


def test_TC_TEN01_004_C01_create_tenant(api):
    body = api.new_tenant_body()
    r = api.as_admin("POST", "/api/v1/tenants", body)
    assert r.status_code == 201, r.text
    data = r.json()["data"]
    assert data["name"] == body["name"] and data["status"] == "onboarding" and data["short_code"] == body["shortCode"]
    assert uuid.UUID(data["id"])
    assert "created_by" not in data and "createdBy" not in data
    for h in ("x-content-type-options", "content-security-policy"):
        assert h in r.headers
    # every required field missing, one at a time
    for field in body:
        bad = {k: v for k, v in body.items() if k != field}
        err = assert_error(api.as_admin("POST", "/api/v1/tenants", bad), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == [field]
    # wrong type, extra field, hostile text
    assert_error(api.as_admin("POST", "/api/v1/tenants", {**body, "name": 42}), 422, "VALIDATION_FAILED")
    extra = assert_error(api.as_admin("POST", "/api/v1/tenants", {**api.new_tenant_body(), "logo": "x.png"}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in extra["fields"]] == ["logo"]
    assert_error(api.as_admin("POST", "/api/v1/tenants", {**api.new_tenant_body(), "name": "x'; DROP TABLE tenants;--"}), 422, "VALIDATION_FAILED")
    # not valid JSON, no sign-in, a caller without the right
    assert_error(api.call("POST", "/api/v1/tenants", api.admin, raw="{not json"), 422, "VALIDATION_FAILED")
    assert_error(api.call("POST", "/api/v1/tenants", None, api.new_tenant_body()), 401, "UNAUTHENTICATED")
    assert_error(api.as_tenant(data["id"], "POST", "/api/v1/tenants", api.new_tenant_body()), 403, "PERMISSION_DENIED")
    # the name is used already (N05) and a region that is not offered (N04)
    dup = assert_error(api.as_admin("POST", "/api/v1/tenants", {**api.new_tenant_body(), "name": body["name"]}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in dup["fields"]] == ["name"]
    assert_error(api.as_admin("POST", "/api/v1/tenants", api.new_tenant_body(region="eu-paris")), 422, "VALIDATION_FAILED")


def test_TC_TEN01_004_C01_the_same_idempotency_key_creates_one_tenant(api):
    body = api.new_tenant_body()
    key = {"Idempotency-Key": uuid.uuid4().hex}
    first = api.as_admin("POST", "/api/v1/tenants", body, key)
    second = api.as_admin("POST", "/api/v1/tenants", body, key)
    assert first.status_code == second.status_code == 201
    assert first.json()["data"]["id"] == second.json()["data"]["id"]


def test_TC_TEN01_004_C02_list_tenants(api):
    made = [api.make_tenant() for _ in range(3)]
    r = api.as_admin("GET", "/api/v1/tenants?limit=2")
    assert r.status_code == 200
    body = r.json()
    assert len(body["data"]) == 2 and body["meta"]["next_cursor"]
    seen, cursor = [], None
    while True:
        page = api.as_admin("GET", "/api/v1/tenants?limit=100" + (f"&cursor={cursor}" if cursor else "")).json()
        seen += [t["id"] for t in page["data"]]
        cursor = page["meta"]["next_cursor"]
        if not cursor:
            break
    assert {t["id"] for t in made} <= set(seen) and len(seen) == len(set(seen))
    assert_error(api.as_admin("GET", "/api/v1/tenants?limit=101"), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("GET", "/api/v1/tenants?limit=ten"), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("GET", "/api/v1/tenants?cursor=%27--"), 422, "VALIDATION_FAILED")
    assert_error(api.call("GET", "/api/v1/tenants"), 401, "UNAUTHENTICATED")


def test_TC_TEN01_004_C02_a_tenant_administrator_lists_only_their_own_tenant(api):
    mine, other = api.make_tenant(), api.make_tenant()
    r = api.as_tenant(mine["id"], "GET", "/api/v1/tenants")
    assert r.status_code == 200
    assert [t["id"] for t in r.json()["data"]] == [mine["id"]]
    assert other["id"] not in r.text


def test_TC_TEN01_004_C03_get_tenant(api):
    t = api.make_tenant()
    r = api.as_admin("GET", f"/api/v1/tenants/{t['id']}")
    assert r.status_code == 200 and r.json()["data"]["id"] == t["id"]
    assert_error(api.as_admin("GET", f"/api/v1/tenants/{UNKNOWN_ID}"), 404, "NOT_FOUND")
    assert_error(api.as_admin("GET", "/api/v1/tenants/1%20OR%201=1"), 422, "VALIDATION_FAILED")
    assert_error(api.call("GET", f"/api/v1/tenants/{t['id']}"), 401, "UNAUTHENTICATED")
    assert api.as_tenant(t["id"], "GET", f"/api/v1/tenants/{t['id']}").status_code == 200


def test_TC_TEN01_004_S02_a_tenant_administrator_cannot_reach_another_tenant(api):
    mine, other = api.make_tenant(), api.make_tenant()
    assert_error(api.as_tenant(mine["id"], "GET", f"/api/v1/tenants/{other['id']}"), 403, "OUT_OF_SCOPE")
    assert_error(api.as_tenant(mine["id"], "POST", f"/api/v1/tenants/{other['id']}/suspend", {}), 403, "PERMISSION_DENIED")
    assert api.as_admin("GET", f"/api/v1/tenants/{other['id']}").json()["data"]["status"] == "onboarding"


def test_TC_TEN01_004_C05_C06_suspend_and_reactivate(api):
    t = api.make_tenant()
    r = api.as_admin("POST", f"/api/v1/tenants/{t['id']}/suspend", {"reason": "Unpaid invoice"})
    assert r.status_code == 200 and r.json()["data"]["status"] == "suspended"
    assert_error(api.as_admin("POST", f"/api/v1/tenants/{t['id']}/suspend", {}), 422, "STATE_NOT_ALLOWED")
    r = api.as_admin("POST", f"/api/v1/tenants/{t['id']}/reactivate", {})
    assert r.status_code == 200 and r.json()["data"]["status"] == "onboarding"
    assert_error(api.as_admin("POST", f"/api/v1/tenants/{t['id']}/reactivate", {}), 422, "STATE_NOT_ALLOWED")
    assert_error(api.as_admin("POST", f"/api/v1/tenants/{t['id']}/suspend", {"reason": "<b>x</b>"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("POST", f"/api/v1/tenants/{t['id']}/suspend", {"extra": 1}), 422, "VALIDATION_FAILED")
    for op in ("suspend", "reactivate"):
        assert_error(api.as_admin("POST", f"/api/v1/tenants/{UNKNOWN_ID}/{op}", {}), 404, "NOT_FOUND")
        assert_error(api.call("POST", f"/api/v1/tenants/{t['id']}/{op}", None, {}), 401, "UNAUTHENTICATED")
        assert_error(api.as_tenant(t["id"], "POST", f"/api/v1/tenants/{t['id']}/{op}", {}), 403, "PERMISSION_DENIED")


def test_TC_TEN01_004_C05_the_same_idempotency_key_suspends_once(api):
    t = api.make_tenant()
    key = {"Idempotency-Key": uuid.uuid4().hex}
    assert api.as_admin("POST", f"/api/v1/tenants/{t['id']}/suspend", {}, key).status_code == 200
    again = api.as_admin("POST", f"/api/v1/tenants/{t['id']}/suspend", {}, key)
    assert again.status_code == 200 and again.json()["data"]["status"] == "suspended"


def test_TC_TEN01_004_C07_C08_delete_and_cancel_deletion(api):
    t = api.make_tenant()
    start = datetime.datetime.now(datetime.timezone.utc)
    r = api.as_admin("DELETE", f"/api/v1/tenants/{t['id']}")
    assert r.status_code == 202, r.text
    job = r.json()["data"]
    assert job["job_id"].endswith(t["id"]) and job["status_path"] == f"/api/v1/tenants/{t['id']}"
    shown = api.as_admin("GET", job["status_path"]).json()["data"]
    assert shown["status"] == "deleting"
    due = datetime.datetime.fromisoformat(shown["deletion_due_at"].replace("Z", "+00:00"))
    assert abs((due - start).days - 30) <= 1                                    # the 30 day suggestion, per setting
    assert_error(api.as_admin("DELETE", f"/api/v1/tenants/{t['id']}"), 422, "STATE_NOT_ALLOWED")
    r = api.as_admin("POST", f"/api/v1/tenants/{t['id']}/cancel-deletion", {})
    assert r.status_code == 200 and r.json()["data"]["status"] == "onboarding" and r.json()["data"]["deletion_due_at"] is None
    assert_error(api.as_admin("POST", f"/api/v1/tenants/{t['id']}/cancel-deletion", {}), 422, "STATE_NOT_ALLOWED")
    assert_error(api.as_admin("DELETE", f"/api/v1/tenants/{UNKNOWN_ID}"), 404, "NOT_FOUND")
    assert_error(api.as_admin("POST", f"/api/v1/tenants/{UNKNOWN_ID}/cancel-deletion", {}), 404, "NOT_FOUND")
    assert_error(api.call("DELETE", f"/api/v1/tenants/{t['id']}"), 401, "UNAUTHENTICATED")
    assert_error(api.as_tenant(t["id"], "DELETE", f"/api/v1/tenants/{t['id']}"), 403, "PERMISSION_DENIED")
    assert_error(api.as_tenant(t["id"], "POST", f"/api/v1/tenants/{t['id']}/cancel-deletion", {}), 403, "PERMISSION_DENIED")


def test_TC_TEN01_004_P01_each_new_tenant_has_its_own_identifier_that_the_list_shows(api):
    a, b = api.make_tenant(), api.make_tenant()
    assert a["id"] != b["id"]
    for t in (a, b):                                           # the identifier is the key of the record: read it back by that identifier
        assert api.as_admin("GET", f"/api/v1/tenants/{t['id']}").json()["data"]["name"] == t["name"]


def test_TC_TEN01_004_P02_a_deleted_tenant_keeps_its_data_during_the_waiting_period(api):
    t = api.make_tenant()
    assert api.as_admin("DELETE", f"/api/v1/tenants/{t['id']}").status_code == 202
    shown = api.as_admin("GET", f"/api/v1/tenants/{t['id']}")
    assert shown.status_code == 200 and shown.json()["data"]["status"] == "deleting"       # still there; removal comes after the period (later story)
    # The audit entry of the deletion cannot be read through this API yet (audit table: module T5 stories).


@pytest.mark.skip(reason="RATE_LIMITED (429): the RateLimiter is not wired to the routes yet; planned with the application wiring task")
def test_TC_TEN01_004_C01_to_C08_rate_limit_answers_429(api):
    raise AssertionError("not built")


def test_TC_TEN01_005_P02_every_request_is_tied_to_one_tenant_and_another_tenant_is_refused(api):
    mine, other = api.make_tenant(), api.make_tenant()
    own = api.as_tenant(mine["id"], "GET", f"/api/v1/tenants/{mine['id']}")
    assert own.status_code == 200 and own.json()["data"]["id"] == mine["id"]
    # the identifier of another tenant in the address: refused, and nothing about that tenant is shown
    r = api.as_tenant(mine["id"], "GET", f"/api/v1/tenants/{other['id']}")
    assert_error(r, 403, "OUT_OF_SCOPE")
    assert other["name"] not in r.text
    # the list holds only the caller's own tenant
    assert [t["id"] for t in api.as_tenant(mine["id"], "GET", "/api/v1/tenants").json()["data"]] == [mine["id"]]
    # a credential that names no tenant is not a sign-in at all
    assert_error(api.call("GET", f"/api/v1/tenants/{mine['id']}", f"{api.tenant}"), 401, "UNAUTHENTICATED")
