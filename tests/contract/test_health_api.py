"""
@file    test_health_api.py
@module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
@description Contract tests of the health view (API-AUD-06) against the running API in test mode.
             Workers and the queue are not built yet, so their state is "unknown" and jobs stay queued.
@story   US-ADM01-009
@ac      AC-ADM-12, AC-SEC-PADM-17-01, AC-SEC-PADM-17-02, AC-SEC-PADM-17-03
"""
import uuid

from test_tenants_api import assert_error

HEALTH = "/api/v1/audit/health"
PIPES = "/api/v1/pipelines"
TOP = {"status", "generated_at", "scope", "components", "work", "alerts", "tenants", "history"}
WORK = {"queued", "running", "completed_1h", "failed_1h", "oldest_wait_seconds", "failure_rate", "per_minute"}


def one_job(api, t):
    pid = {p["name"]: p["id"] for p in api.as_tenant(t, "GET", PIPES + "?limit=100").json()["data"]}["standard"]
    r = api.as_tenant(t, "POST", f"{PIPES}/{pid}/runs", {"document_ids": [str(uuid.uuid4())]})
    assert r.status_code == 202, r.text


def test_TC_ADM01_009_C01_platform_administrator_sees_the_whole_platform(api):
    t = api.make_tenant()["id"]
    one_job(api, t)
    r = api.as_admin("GET", HEALTH)
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert set(d) == TOP and set(d["work"]) == WORK
    assert d["scope"] == "platform" and d["status"] in ("ok", "degraded", "down")
    assert {c["name"]: c["state"] for c in d["components"]} == {"api": "up", "database": "up", "queue": "unknown", "workers": "unknown"}
    assert d["work"]["queued"] >= 1
    assert t in [x["tenant_id"] for x in d["tenants"]] or len(d["tenants"]) == 20


def test_TC_ADM01_009_C02_tenant_administrator_sees_only_its_own_work(api):
    a = api.make_tenant()["id"]
    b = api.make_tenant()["id"]
    one_job(api, a)
    one_job(api, a)
    one_job(api, b)
    d = api.as_tenant(a, "GET", HEALTH).json()["data"]
    assert d["scope"] == "tenant" and d["work"]["queued"] == 2
    assert d["components"] is None and d["tenants"] is None
    assert b not in str(d)


def test_TC_ADM01_009_C03_no_credential_and_unknown_query_field_are_refused(api):
    assert_error(api.call("GET", HEALTH, None), 401, "UNAUTHENTICATED")
    r = api.as_admin("GET", HEALTH + "?tenant_id=" + str(uuid.uuid4()))
    assert_error(r, 422, "VALIDATION_FAILED")
    assert "tenant_id" in [f["name"] for f in r.json()["error"]["fields"]]


def test_TC_ADM01_009_C04_the_answer_carries_no_secrets_or_document_text(api):
    text = api.as_admin("GET", HEALTH).text.lower()
    for word in ("password", "secret", "token", "content", "file_name"):
        assert word not in text
