"""
@file    test_job_cancel_api.py
@module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
@description Contract tests of cancelling a job (API-JOB-05) and of scheduled runs (API-PIP-05 with run_at / off_peak)
             against the running API in test mode. A run makes queued jobs in a priority lane; a timed run waits for its time.
@story   US-PIP01-009
@ac      AC-PIP-13, AC-PIP-14, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-04
"""
import uuid
from datetime import datetime, timedelta, timezone

from test_tenants_api import UNKNOWN_ID, assert_error

PIPES = "/api/v1/pipelines"
JOBS = "/api/v1/jobs"


def run(api, t, extra=None, n=1):
    pid = {p["name"]: p["id"] for p in api.as_tenant(t, "GET", PIPES + "?limit=100").json()["data"]}["standard"]
    body = {"document_ids": [str(uuid.uuid4()) for _ in range(n)], **(extra or {})}
    return api.as_tenant(t, "POST", f"{PIPES}/{pid}/runs", body)


def at(hours):
    return (datetime.now(timezone.utc) + timedelta(hours=hours)).strftime("%Y-%m-%dT%H:%M:%SZ")


def test_TC_PIP01_009_C01_a_queued_job_is_cancelled_with_its_steps(api):
    t = api.make_tenant()["id"]
    j = run(api, t).json()["data"]["jobs"][0]
    assert j["priority"] == "normal" and j["run_after"] is None
    r = api.as_tenant(t, "POST", f"{JOBS}/{j['job_id']}/cancel")
    assert r.status_code == 200 and r.json()["data"] == {"job_id": j["job_id"], "state": "cancelled", "status_path": f"{JOBS}/{j['job_id']}"}
    got = api.as_tenant(t, "GET", f"{JOBS}/{j['job_id']}").json()["data"]
    assert got["state"] == "cancelled" and got["finished_at"] and all(s["state"] == "cancelled" for s in got["steps"])
    assert_error(api.as_tenant(t, "POST", f"{JOBS}/{j['job_id']}/cancel"), 409, "CONFLICT")


def test_TC_PIP01_009_C02_the_platform_administrator_may_cancel_any_job(api):
    t = api.make_tenant()["id"]
    j = run(api, t).json()["data"]["jobs"][0]["job_id"]
    assert api.as_admin("POST", f"{JOBS}/{j}/cancel").json()["data"]["state"] == "cancelled"


def test_TC_PIP01_009_C03_another_tenants_job_and_an_unknown_job_are_not_found(api):
    t1, t2 = api.make_tenant()["id"], api.make_tenant()["id"]
    j = run(api, t2).json()["data"]["jobs"][0]["job_id"]
    assert_error(api.as_tenant(t1, "POST", f"{JOBS}/{j}/cancel"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t1, "POST", f"{JOBS}/{UNKNOWN_ID}/cancel"), 404, "NOT_FOUND")
    assert api.as_tenant(t2, "GET", f"{JOBS}/{j}").json()["data"]["state"] == "queued"


def test_TC_PIP01_009_C04_a_run_can_wait_for_a_time_or_for_off_peak_hours(api):
    t = api.make_tenant()["id"]
    when = at(5)
    r = run(api, t, {"run_at": when})
    assert r.status_code == 202, r.text
    j = r.json()["data"]["jobs"][0]
    assert j["run_after"] is not None and j["run_after"].startswith(when[:16])
    assert api.as_tenant(t, "GET", f"{JOBS}/{j['job_id']}").json()["data"]["run_after"] == j["run_after"]
    assert run(api, t, {"off_peak": True}).status_code == 202


def test_TC_PIP01_009_C05_wrong_times_are_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    for extra, field in (({"run_at": at(-2)}, "run_at"), ({"run_at": at(24 * 40)}, "run_at"), ({"run_at": "tomorrow"}, "run_at"), ({"run_at": at(5), "off_peak": True}, "off_peak"), ({"off_peak": "yes"}, "off_peak")):
        r = run(api, t, extra)
        assert_error(r, 422, "VALIDATION_FAILED")
        assert field in [f["name"] for f in r.json()["error"]["fields"]]


def test_TC_PIP01_009_C06_wrong_cancel_requests_are_refused(api):
    t = api.make_tenant()["id"]
    assert_error(api.as_tenant(t, "POST", f"{JOBS}/not-an-id/cancel"), 422, "VALIDATION_FAILED")
    assert_error(api.call("POST", f"{JOBS}/{UNKNOWN_ID}/cancel", None, None), 401, "UNAUTHENTICATED")
