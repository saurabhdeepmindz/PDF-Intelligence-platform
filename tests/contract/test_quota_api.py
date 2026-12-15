"""
@file    test_quota_api.py
@module  EPIC-USG-01 Usage metering, plans, quotas and billing export
@description Contract tests of quotas and limits (API-USG-04, API-USG-05) against the running API in test mode.
             The use so far is empty until metering is built, so the limits are checked here without use.
@story   US-USG01-005
@ac      AC-USG-03, AC-USG-04, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-04
"""
import secrets
import uuid

from test_tenants_api import UNKNOWN_ID, assert_error

PLANS = "/api/v1/usage/plans"
LINE = {"limit", "hard", "soft", "hard_source", "soft_source", "used"}


def quota(t):
    return f"/api/v1/usage/tenants/{t}/quota"


def tenant_on_new_plan(api, limits=None):
    r = api.as_admin("POST", PLANS, {"code": "q" + secrets.token_hex(5), "name": "Quota plan", "limits": limits or {"documents_per_month": 100, "storage_gb": 10}})
    assert r.status_code == 201, r.text
    return api.make_tenant(planId=r.json()["data"]["id"])["id"]


def test_TC_USG01_005_C01_the_limits_of_the_plan_are_shown_with_a_default_soft_limit(api):
    t = tenant_on_new_plan(api)
    r = api.as_admin("GET", quota(t))
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert set(d) == {"tenant_id", "limits", "updated_at"} and d["tenant_id"] == t and d["updated_at"] is None
    by = {x["limit"]: x for x in d["limits"]}
    assert set(by["storage_gb"]) == LINE
    assert (by["storage_gb"]["hard"], by["storage_gb"]["soft"], by["storage_gb"]["hard_source"], by["storage_gb"]["used"]) == (10, 8, "plan", None)


def test_TC_USG01_005_C02_limits_set_for_one_tenant_win_over_the_plan_and_can_be_cleared(api):
    t = tenant_on_new_plan(api)
    other = tenant_on_new_plan(api)
    r = api.as_admin("PUT", quota(t), {"limits": {"storage_gb": {"soft": 40, "hard": 50}}})
    assert r.status_code == 200, r.text
    by = {x["limit"]: x for x in r.json()["data"]["limits"]}
    assert (by["storage_gb"]["hard"], by["storage_gb"]["soft"], by["storage_gb"]["hard_source"]) == (50, 40, "tenant")
    assert r.json()["data"]["updated_at"]
    assert {x["limit"]: x for x in api.as_admin("GET", quota(other)).json()["data"]["limits"]}["storage_gb"]["hard"] == 10
    cleared = api.as_admin("PUT", quota(t), {"limits": {}}).json()["data"]["limits"]
    assert {x["limit"]: x for x in cleared}["storage_gb"]["hard_source"] == "plan"


def test_TC_USG01_005_C03_a_tenant_administrator_reads_only_its_own_quota_and_cannot_write(api):
    t = tenant_on_new_plan(api)
    other = tenant_on_new_plan(api)
    assert api.as_tenant(t, "GET", quota(t)).status_code == 200
    assert_error(api.as_tenant(t, "GET", quota(other)), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "PUT", quota(t), {"limits": {}}), 403, "PERMISSION_DENIED")


def test_TC_USG01_005_C04_wrong_requests_are_refused_with_the_field_named(api):
    t = tenant_on_new_plan(api)
    assert_error(api.call("GET", quota(t), None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", quota(UNKNOWN_ID)), 404, "NOT_FOUND")
    assert_error(api.as_admin("PUT", quota(UNKNOWN_ID), {"limits": {}}), 404, "NOT_FOUND")
    r = api.as_admin("PUT", quota(t), {"limits": {"storage_gb": {"hard": 0}, "bogus": {"hard": 1}}, "extra": 1})
    assert_error(r, 422, "VALIDATION_FAILED")
    assert {f["name"] for f in r.json()["error"]["fields"]} == {"limits.storage_gb.hard", "limits.bogus", "extra"}
    r = api.as_admin("PUT", quota(t), {"limits": {"storage_gb": {"soft": 11}}})
    assert_error(r, 422, "VALIDATION_FAILED")
    assert [f["name"] for f in r.json()["error"]["fields"]] == ["limits.storage_gb.soft"]
    assert_error(api.as_admin("PUT", quota("not-an-id"), {"limits": {}}), 422, "VALIDATION_FAILED")


def test_TC_USG01_005_C05_a_repeated_key_has_no_second_effect(api):
    t = tenant_on_new_plan(api)
    h = {"Idempotency-Key": secrets.token_hex(8)}
    a = api.as_admin("PUT", quota(t), {"limits": {"storage_gb": {"hard": 7}}}, h)
    b = api.as_admin("PUT", quota(t), {"limits": {"storage_gb": {"hard": 7}}}, h)
    assert a.status_code == b.status_code == 200 and a.json() == b.json()
