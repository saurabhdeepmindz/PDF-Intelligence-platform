"""
@file    test_usage_summary_api.py
@module  EPIC-USG-01 Usage metering, plans, quotas and billing export
@description Contract tests of the usage summary (API-USG-06) against the running API in test mode.
             Nothing counts yet (the workers and the intake are not built), so the figures are zero; the records and the totals are proven in the service and database tests.
@story   US-USG01-004
@ac      AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-PADM-16-03, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
"""
import secrets
import uuid

from test_tenants_api import UNKNOWN_ID, assert_error

SUMMARY = "/api/v1/usage/summary"
TOP = {"scope", "tenant_id", "generated_at", "period", "metrics", "records"}
METRICS = ["documents", "pages", "ocr_pages", "ai_tokens", "storage_mb", "api_calls"]


def tenant_on_new_plan(api, limits):
    r = api.as_admin("POST", "/api/v1/usage/plans", {"code": "u" + secrets.token_hex(5), "name": "Usage plan", "limits": limits})
    assert r.status_code == 201, r.text
    return api.make_tenant(planId=r.json()["data"]["id"])["id"]


def test_TC_USG01_004_C01_a_tenant_sees_its_month_with_a_line_for_each_measure_and_its_limits(api):
    t = tenant_on_new_plan(api, {"documents_per_month": 100, "storage_gb": 10})
    r = api.as_tenant(t, "GET", SUMMARY)
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert set(d) == TOP and d["scope"] == "tenant" and d["tenant_id"] == t and d["records"] == 0
    assert d["period"]["label"] == d["period"]["from"][:7] and d["period"]["from"].endswith("-01T00:00:00.000Z")
    assert [m["metric"] for m in d["metrics"]] == METRICS and all(m["used"] == 0 for m in d["metrics"])
    by = {m["metric"]: m for m in d["metrics"]}
    assert by["documents"]["limit"] == {"hard": 100, "soft": 80} and by["documents"]["state"] == "ok"
    assert by["storage_mb"]["limit"]["hard"] == 10240 and by["ai_tokens"]["limit"] is None


def test_TC_USG01_004_C02_the_platform_administrator_reads_the_platform_or_one_tenant(api):
    t = tenant_on_new_plan(api, {"documents_per_month": 5})
    whole = api.as_admin("GET", SUMMARY).json()["data"]
    assert whole["scope"] == "platform" and whole["tenant_id"] is None and whole["records"] is None
    one = api.as_admin("GET", SUMMARY + f"?tenant_id={t}").json()["data"]
    assert one["scope"] == "tenant" and one["tenant_id"] == t
    older = api.as_admin("GET", SUMMARY + f"?tenant_id={t}&period=2026-01")
    assert older.status_code == 200 and older.json()["data"]["period"]["label"] == "2026-01"


def test_TC_USG01_004_C03_a_tenant_cannot_read_another_tenant(api):
    a = tenant_on_new_plan(api, {"documents_per_month": 5})
    b = tenant_on_new_plan(api, {"documents_per_month": 5})
    assert_error(api.as_tenant(a, "GET", SUMMARY + f"?tenant_id={b}"), 404, "NOT_FOUND")
    assert api.as_tenant(a, "GET", SUMMARY + f"?tenant_id={a}").status_code == 200


def test_TC_USG01_004_C04_wrong_requests_are_refused(api):
    assert_error(api.call("GET", SUMMARY, None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", SUMMARY + f"?tenant_id={UNKNOWN_ID}"), 404, "NOT_FOUND")
    for q in ("?period=2026-13", "?period=december", "?tenant_id=not-an-id", "?extra=1"):
        assert_error(api.as_admin("GET", SUMMARY + q), 422, "VALIDATION_FAILED")
    r = api.as_admin("GET", SUMMARY + "?period=2026-13&extra=1")
    assert {f["name"] for f in r.json()["error"]["fields"]} == {"period", "extra"}


def test_TC_USG01_004_C05_the_quota_of_a_tenant_now_shows_the_use(api):
    t = tenant_on_new_plan(api, {"documents_per_month": 100})
    lines = api.as_admin("GET", f"/api/v1/usage/tenants/{t}/quota").json()["data"]["limits"]
    assert [x["used"] for x in lines] == [0]
