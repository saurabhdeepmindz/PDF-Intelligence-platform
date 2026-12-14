"""
@file    test_job_rerun_api.py
@module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
@description Contract tests of running a failed job again (API-JOB-03) against the running API in test mode.
             No workers exist yet, so no job can fail over HTTP: the restart itself is proven in the service and database
             tests. Here the guards are proven: only a failed job can be run again, only the owner tenant (or the platform
             administrator) may ask, wrong ids and no sign-in are refused.
@story   US-PIP01-008
@ac      AC-PIP-10, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-04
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


def test_TC_PIP01_008_C01_a_job_that_has_not_failed_cannot_be_run_again(api):
    t = api.make_tenant()["id"]
    j = one_job(api, t)
    assert_error(api.as_tenant(t, "POST", f"{JOBS}/{j}/rerun"), 409, "CONFLICT")
    assert_error(api.as_admin("POST", f"{JOBS}/{j}/rerun"), 409, "CONFLICT")
    got = api.as_tenant(t, "GET", f"{JOBS}/{j}").json()["data"]
    assert got["state"] == "queued" and all(s["attempts"] == 0 for s in got["steps"])


def test_TC_PIP01_008_C02_another_tenants_job_and_an_unknown_job_are_not_found(api):
    t1, t2 = api.make_tenant()["id"], api.make_tenant()["id"]
    j = one_job(api, t2)
    assert_error(api.as_tenant(t1, "POST", f"{JOBS}/{j}/rerun"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t1, "POST", f"{JOBS}/{UNKNOWN_ID}/rerun"), 404, "NOT_FOUND")
    assert_error(api.as_admin("POST", f"{JOBS}/{UNKNOWN_ID}/rerun"), 404, "NOT_FOUND")


def test_TC_PIP01_008_C03_wrong_requests_are_refused(api):
    t = api.make_tenant()["id"]
    assert_error(api.as_tenant(t, "POST", f"{JOBS}/not-an-id/rerun"), 422, "VALIDATION_FAILED")
    for path in (f"{JOBS}/{UNKNOWN_ID}/rerun",):
        assert_error(api.call("POST", path, None, None), 401, "UNAUTHENTICATED")
