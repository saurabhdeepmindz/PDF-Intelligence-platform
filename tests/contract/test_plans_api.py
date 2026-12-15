"""
@file    test_plans_api.py
@module  EPIC-USG-01 Usage metering, plans, quotas and billing export
@description Contract tests of plans and entitlements (API-USG-01, API-USG-02, API-USG-03) against the running API in test mode.
             The cap of 50 plans is raised in test mode (the test database keeps every plan its runs made); the cap itself is proven in the service tests.
@story   US-USG01-006
@ac      AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
"""
import secrets
import uuid

from test_tenants_api import UNKNOWN_ID, assert_error

PLANS = "/api/v1/usage/plans"
FIELDS = {"id", "code", "name", "features", "limits", "status", "pending_change", "tenant_count", "created_at", "updated_at"}


def new_plan(api, **over):
    body = {"code": "p" + secrets.token_hex(5), "name": "Contract plan", "features": ["pipelines", "search"], "limits": {"documents_per_month": 100}, **over}
    r = api.as_admin("POST", PLANS, body)
    assert r.status_code == 201, r.text
    return r.json()["data"]


def test_TC_USG01_006_C01_a_plan_is_created_and_listed_with_the_fields_of_the_contract(api):
    p = new_plan(api)
    assert set(p) == FIELDS and p["status"] == "active" and p["tenant_count"] == 0 and p["pending_change"] is None
    page = api.as_admin("GET", PLANS + "?limit=100").json()
    assert p["id"] in [x["id"] for x in page["data"]] or page["meta"]["next_cursor"]
    assert set(page["meta"]) == {"next_cursor"}


def test_TC_USG01_006_C02_a_plan_is_changed_at_once_or_for_the_next_period(api):
    p = new_plan(api)
    now = api.as_admin("PATCH", f"{PLANS}/{p['id']}", {"name": "Renamed plan", "features": ["pipelines"]}).json()["data"]
    assert now["name"] == "Renamed plan" and now["features"] == ["pipelines"]
    later = api.as_admin("PATCH", f"{PLANS}/{p['id']}", {"features": ["pipelines", "review"], "apply": "next_period"}).json()["data"]
    assert later["features"] == ["pipelines"] and later["pending_change"]["features"] == ["pipelines", "review"]
    assert later["pending_change"]["effective_from"].endswith("-01T00:00:00.000Z")


def test_TC_USG01_006_C03_a_used_code_and_a_plan_with_tenants_are_refused(api):
    p = new_plan(api)
    assert_error(api.as_admin("POST", PLANS, {"code": p["code"], "name": "Twice"}), 422, "PLAN_CODE_TAKEN")
    api.make_tenant(planId=p["id"])
    assert_error(api.as_admin("PATCH", f"{PLANS}/{p['id']}", {"status": "retired"}), 409, "CONFLICT")
    listed = [x for x in api.as_admin("GET", PLANS + "?limit=100").json()["data"] if x["id"] == p["id"]]
    assert not listed or listed[0]["tenant_count"] == 1


def test_TC_USG01_006_C04_a_tenant_administrator_reads_only_its_own_plan_and_cannot_write(api):
    p = new_plan(api)
    t = api.make_tenant(planId=p["id"])["id"]
    r = api.as_tenant(t, "GET", PLANS)
    assert r.status_code == 200 and [x["id"] for x in r.json()["data"]] == [p["id"]] and r.json()["data"][0]["tenant_count"] is None
    assert_error(api.as_tenant(t, "POST", PLANS, {"code": "mine", "name": "Mine"}), 403, "PERMISSION_DENIED")
    assert_error(api.as_tenant(t, "PATCH", f"{PLANS}/{p['id']}", {"name": "Mine"}), 403, "PERMISSION_DENIED")


def test_TC_USG01_006_C05_wrong_requests_are_refused_with_the_field_named(api):
    assert_error(api.call("GET", PLANS, None), 401, "UNAUTHENTICATED")
    r = api.as_admin("POST", PLANS, {"code": "Bad Code", "name": "x", "features": ["nope"], "limits": {"storage_gb": 0}})
    assert_error(r, 422, "VALIDATION_FAILED")
    assert {f["name"] for f in r.json()["error"]["fields"]} == {"code", "name", "features", "limits.storage_gb"}
    assert_error(api.as_admin("PATCH", f"{PLANS}/{UNKNOWN_ID}", {"name": "Okay"}), 404, "NOT_FOUND")
    assert_error(api.as_admin("PATCH", f"{PLANS}/not-an-id", {"name": "Okay"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PATCH", f"{PLANS}/{uuid.uuid4()}", {}), 422, "VALIDATION_FAILED")


def test_TC_USG01_006_C06_a_repeated_key_makes_one_plan(api):
    code = "p" + secrets.token_hex(5)
    h = {"Idempotency-Key": secrets.token_hex(8)}
    a = api.as_admin("POST", PLANS, {"code": code, "name": "Keyed plan"}, h)
    b = api.as_admin("POST", PLANS, {"code": code, "name": "Keyed plan"}, h)
    assert a.status_code == b.status_code == 201 and a.json()["data"]["id"] == b.json()["data"]["id"]
