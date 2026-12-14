"""
@file    test_job_logs_api.py
@module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
@description Contract tests of the processing log of a job (API-JOB-04) against the running API in test mode.
             The log is read only. No worker writes lines yet, so the lines seen here come from actions over HTTP (cancel).
@story   US-PIP01-012
@ac      AC-PIP-24, AC-PIP-25, AC-PIP-26, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-04
"""
import uuid

from test_tenants_api import UNKNOWN_ID, assert_error

PIPES = "/api/v1/pipelines"
JOBS = "/api/v1/jobs"


def one_job(api, t):
    pid = {p["name"]: p["id"] for p in api.as_tenant(t, "GET", PIPES + "?limit=100").json()["data"]}["standard"]
    r = api.as_tenant(t, "POST", f"{PIPES}/{pid}/runs", {"document_ids": [str(uuid.uuid4())]})
    assert r.status_code == 202, r.text
    return r.json()["data"]["jobs"][0]["job_id"]


def test_TC_PIP01_012_C01_a_new_job_has_an_empty_log(api):
    t = api.make_tenant()["id"]
    j = one_job(api, t)
    r = api.as_tenant(t, "GET", f"{JOBS}/{j}/logs")
    assert r.status_code == 200 and r.json() == {"data": [], "meta": {"next_cursor": None}}


def test_TC_PIP01_012_C02_a_cancel_leaves_a_line_with_the_fields_of_the_contract(api):
    t = api.make_tenant()["id"]
    j = one_job(api, t)
    assert api.as_tenant(t, "POST", f"{JOBS}/{j}/cancel").status_code == 200
    data = api.as_tenant(t, "GET", f"{JOBS}/{j}/logs").json()["data"]
    assert len(data) == 1
    line = data[0]
    assert line["event"] == "job.cancelled" and line["result"] == "info" and line["job_id"] == j and line["created_at"]
    assert set(line) == {"id", "job_id", "position", "step", "event", "result", "error_code", "reason", "attempt", "started_at", "finished_at", "created_at"}
    assert api.as_tenant(t, "GET", f"{JOBS}/{j}/logs?result=failed").json()["data"] == []
    assert len(api.as_tenant(t, "GET", f"{JOBS}/{j}/logs?result=info&limit=5").json()["data"]) == 1


def test_TC_PIP01_012_C03_the_platform_support_reads_any_job_and_a_tenant_only_its_own(api):
    t1, t2 = api.make_tenant()["id"], api.make_tenant()["id"]
    j = one_job(api, t2)
    api.as_tenant(t2, "POST", f"{JOBS}/{j}/cancel")
    assert len(api.as_admin("GET", f"{JOBS}/{j}/logs").json()["data"]) == 1
    assert_error(api.as_tenant(t1, "GET", f"{JOBS}/{j}/logs"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t1, "GET", f"{JOBS}/{UNKNOWN_ID}/logs"), 404, "NOT_FOUND")


def test_TC_PIP01_012_C04_the_log_is_read_only(api):
    t = api.make_tenant()["id"]
    j = one_job(api, t)
    for method in ("POST", "PUT", "PATCH", "DELETE"):
        assert api.as_tenant(t, method, f"{JOBS}/{j}/logs", {} if method != "DELETE" else None).status_code in (404, 405)


def test_TC_PIP01_012_C05_wrong_requests_are_refused(api):
    t = api.make_tenant()["id"]
    j = one_job(api, t)
    assert_error(api.as_tenant(t, "GET", f"{JOBS}/not-an-id/logs"), 422, "VALIDATION_FAILED")
    for q in ("limit=0", "limit=500", "result=maybe", "step=OCR", "extra=1", "cursor=bm9wZQ"):
        assert_error(api.as_tenant(t, "GET", f"{JOBS}/{j}/logs?{q}"), 422, "VALIDATION_FAILED")
    assert_error(api.call("GET", f"{JOBS}/{j}/logs", None, None), 401, "UNAUTHENTICATED")
