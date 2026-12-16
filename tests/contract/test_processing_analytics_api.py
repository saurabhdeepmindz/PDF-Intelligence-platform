"""
@file    test_processing_analytics_api.py
@module  EPIC-AUD-01 Audit and analytics
@description Contract tests of the processing analytics (API-AUD-03) against the running API in test mode.
             Jobs are made by running a ready-made pipeline; they stay queued because no worker is built, so only waiting work is counted here.
             The rates, averages and day and step figures over finished work are proven in the service and database tests.
@story   US-AUD01-005
@ac      AC-AUD-01, AC-AUD-02, AC-SEC-PADM-19-01, AC-SEC-PADM-19-02, AC-SEC-PADM-19-03, AC-SEC-PADM-19-04
"""
import uuid

from test_tenants_api import UNKNOWN_ID, assert_error

PROCESSING = "/api/v1/audit/analytics/processing"
READY = "00000000-0000-4000-8100-000000000001"
KEYS = {"period", "tenant_id", "jobs", "succeeded", "failed", "cancelled", "in_progress", "success_rate", "failure_rate", "avg_processing_seconds", "ocr_share", "usage"}


def run(api, t, n=1):
    for _ in range(n):
        assert api.as_tenant(t, "POST", f"/api/v1/pipelines/{READY}/runs", {"document_ids": [str(uuid.uuid4())]}).status_code == 202


def test_TC_AUD01_005_C01_a_tenant_with_no_work_shows_none_and_zero(api):
    t = api.make_tenant()["id"]
    d = api.as_admin("GET", PROCESSING + f"?tenant_id={t}").json()["data"]
    assert set(d) >= KEYS and d["jobs"] == 0 and d["success_rate"] is None and d["avg_processing_seconds"] is None and d["ocr_share"] is None
    assert d["usage"] == {"documents": 0, "pages": 0, "ocr_pages": 0, "ai_tokens": 0}


def test_TC_AUD01_005_C02_waiting_work_is_counted_and_not_in_a_rate(api):
    t = api.make_tenant()["id"]
    run(api, t, 3)
    d = api.as_admin("GET", PROCESSING + f"?tenant_id={t}").json()["data"]
    assert (d["jobs"], d["in_progress"], d["succeeded"], d["failed"]) == (3, 3, 0, 0)
    assert d["success_rate"] is None and d["failure_rate"] is None


def test_TC_AUD01_005_C03_the_figures_can_be_grouped_by_step_and_by_day(api):
    t = api.make_tenant()["id"]
    run(api, t, 2)
    steps = api.as_admin("GET", PROCESSING + f"?tenant_id={t}&group_by=step").json()["data"]["steps"]
    assert [s["step"] for s in steps][:2] == ["validate", "extract"] and all(s["runs"] == 2 and s["failed"] == 0 for s in steps)
    days = api.as_admin("GET", PROCESSING + f"?tenant_id={t}&group_by=day").json()["data"]["days"]
    assert len(days) == 1 and days[0]["jobs"] == 2


def test_TC_AUD01_005_C04_the_month_can_be_named_and_other_tenants_work_is_not_counted(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    run(api, a, 2)
    assert api.as_admin("GET", PROCESSING + f"?tenant_id={b}").json()["data"]["jobs"] == 0
    assert api.as_admin("GET", PROCESSING + f"?tenant_id={a}&period=2020-01").json()["data"]["jobs"] == 0
    assert api.as_admin("GET", PROCESSING).json()["data"]["jobs"] >= 2


def test_TC_AUD01_005_C05_only_the_platform_administrator_and_only_wellformed_requests(api):
    t = api.make_tenant()["id"]
    assert_error(api.call("GET", PROCESSING, None), 401, "UNAUTHENTICATED")
    assert_error(api.as_tenant(t, "GET", PROCESSING), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("GET", PROCESSING + f"?tenant_id={UNKNOWN_ID}"), 404, "NOT_FOUND")
    for q in ("period=2026-13", "period=x", "tenant_id=not-an-id", "group_by=document_type", "extra=1", "period=2026-01%27%20OR%20%271%27=%271"):
        assert_error(api.as_admin("GET", PROCESSING + "?" + q), 422, "VALIDATION_FAILED")
