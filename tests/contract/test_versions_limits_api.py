"""
@file    test_versions_limits_api.py
@module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
@description Contract tests of the version list and the rate limits (API-DEV-01, API-DEV-02) against the running API in test mode.
@story   US-DEV01-009, US-DEV01-011
@ac      AC-DEV-25, AC-DEV-26, AC-DEV-31 to AC-DEV-33, AC-SEC-DEV-01 to AC-SEC-DEV-03
"""
from test_tenants_api import assert_error

VERSIONS = "/api/v1/developer/versions"
LIMITS = "/api/v1/developer/limits"


def test_TC_DEV01_009_C01_both_administrators_read_the_versions(api):
    t = api.make_tenant()
    for r in (api.as_admin("GET", VERSIONS), api.as_tenant(t["id"], "GET", VERSIONS)):
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["data"][0]["version"] == "v1" and d["data"][0]["status"] == "current" and d["data"][0]["notice"] is None
        assert d["data"][0]["changes"] and d["meta"]["deprecation_notice_months"] == 12 and d["meta"]["next_cursor"] is None


def test_TC_DEV01_009_S01_S03_no_session_and_bad_input(api):
    t = api.make_tenant()
    assert_error(api.call("GET", VERSIONS, None), 401, "UNAUTHENTICATED")
    for q in ("?q=x", "?limit=0", "?limit=abc", "?cursor=bogus"):
        r = api.as_tenant(t["id"], "GET", VERSIONS + q)
        assert r.status_code in (422, 400), (q, r.text)


def test_TC_DEV01_011_C01_tenant_sees_the_limit_of_its_own_plan(api):
    t = api.make_tenant()
    r = api.as_tenant(t["id"], "GET", LIMITS)
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert d["tenant_id"] == t["id"] and d["window_seconds"] == 60 and d["idempotency_header"] == "Idempotency-Key"
    assert d["applied_per"] == ["tenant", "credential"] and "Retry-After" in d["headers"] and d["idempotency_window_hours"] == 24
    assert "requests_per_minute" in d and "source" in d


def test_TC_DEV01_011_C02_platform_administrator_names_the_tenant(api):
    t = api.make_tenant()
    ok = api.as_admin("GET", LIMITS + "?tenant_id=" + t["id"])
    assert ok.status_code == 200 and ok.json()["data"]["tenant_id"] == t["id"]
    assert_error(api.as_admin("GET", LIMITS), 422, "VALIDATION_FAILED")


def test_TC_DEV01_011_S01_S02_other_tenants_and_no_session_are_refused(api):
    a, b = api.make_tenant(), api.make_tenant()
    assert_error(api.call("GET", LIMITS, None), 401, "UNAUTHENTICATED")
    assert_error(api.as_tenant(a["id"], "GET", LIMITS + "?tenant_id=" + b["id"]), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a["id"], "GET", LIMITS + "?extra=1"), 422, "VALIDATION_FAILED")
