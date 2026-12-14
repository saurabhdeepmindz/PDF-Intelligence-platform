"""
@file    test_jobs_api.py
@module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
@description Contract tests of the jobs (API-JOB-01, API-JOB-02) against the running API in test mode.
             A run makes jobs; a tenant reads only its own, the platform administrator reads all. Workers do not exist yet,
             so every job stays queued with progress 0.
@story   US-PIP01-007
@ac      AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-01 to AC-SEC-PADM-14-03, AC-SEC-TADM-14-01 to AC-SEC-TADM-14-03
"""
import uuid

from test_tenants_api import UNKNOWN_ID, assert_error

PIPES = "/api/v1/pipelines"
JOBS = "/api/v1/jobs"


def run_jobs(api, t, name="scanned", n=2):
    pid = {p["name"]: p["id"] for p in api.as_tenant(t, "GET", PIPES + "?limit=100").json()["data"]}[name]
    r = api.as_tenant(t, "POST", f"{PIPES}/{pid}/runs", {"document_ids": [str(uuid.uuid4()) for _ in range(n)]})
    assert r.status_code == 202, r.text
    return pid, r.json()["data"]["jobs"]


def test_TC_PIP01_007_C01_a_run_makes_jobs_that_the_tenant_reads_newest_first(api):
    t = api.make_tenant()["id"]
    pid, jobs = run_jobs(api, t)
    got = api.as_tenant(t, "GET", JOBS + "?limit=100")
    assert got.status_code == 200
    data = got.json()["data"]
    assert {j["id"] for j in data} == {j["job_id"] for j in jobs}
    assert all(j["state"] == "queued" and j["progress"] == 0 and j["retries_used"] == 0 and j["pipeline_id"] == pid and j["pipeline_name"] == "scanned" for j in data)
    assert all(j["tenant_id"] == t for j in data)


def test_TC_PIP01_007_C02_one_job_shows_steps_with_time_limits(api):
    t = api.make_tenant()["id"]
    _, jobs = run_jobs(api, t, "reviewed", 1)
    r = api.as_tenant(t, "GET", f"{JOBS}/{jobs[0]['job_id']}")
    assert r.status_code == 200
    d = r.json()["data"]
    assert [s["step"] for s in d["steps"]] == ["validate", "extract", "structure", "review", "publish"]
    assert [s["time_limit_seconds"] for s in d["steps"]] == [60, 600, 300, 0, 120]
    assert all(s["state"] == "queued" and s["attempts"] == 0 and s["error_code"] is None for s in d["steps"])
    assert d["resume_from_step"] is None and d["started_at"] is None and d["document_id"] == jobs[0]["document_id"]


def test_TC_PIP01_007_C03_the_list_is_filtered_and_paged(api):
    t = api.make_tenant()["id"]
    _, jobs = run_jobs(api, t, "standard", 3)
    ids = [j["job_id"] for j in jobs]
    a = api.as_tenant(t, "GET", JOBS + "?limit=2").json()
    assert len(a["data"]) == 2 and a["meta"]["next_cursor"]
    b = api.as_tenant(t, "GET", JOBS + "?limit=2&cursor=" + a["meta"]["next_cursor"]).json()
    assert {j["id"] for j in a["data"] + b["data"]} == set(ids) and b["meta"]["next_cursor"] is None
    assert len(api.as_tenant(t, "GET", JOBS + "?document_id=" + jobs[1]["document_id"]).json()["data"]) == 1
    assert api.as_tenant(t, "GET", JOBS + "?state=failed").json()["data"] == []
    assert_error(api.as_tenant(t, "GET", JOBS + "?state=paused"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", JOBS + "?limit=0"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", JOBS + "?cursor=bm9wZQ"), 422, "VALIDATION_FAILED")


def test_TC_PIP01_007_C04_a_tenant_never_sees_another_tenants_jobs(api):
    t1, t2 = api.make_tenant()["id"], api.make_tenant()["id"]
    _, mine = run_jobs(api, t1, "standard", 1)
    _, theirs = run_jobs(api, t2, "standard", 1)
    assert {j["id"] for j in api.as_tenant(t1, "GET", JOBS + "?limit=100").json()["data"]} == {mine[0]["job_id"]}
    assert_error(api.as_tenant(t1, "GET", f"{JOBS}/{theirs[0]['job_id']}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t1, "GET", JOBS + "?tenant_id=" + t2), 422, "VALIDATION_FAILED")


def test_TC_PIP01_007_C05_the_platform_administrator_reads_any_job_and_can_narrow_to_a_tenant(api):
    t1, t2 = api.make_tenant()["id"], api.make_tenant()["id"]
    _, a = run_jobs(api, t1, "standard", 1)
    _, b = run_jobs(api, t2, "standard", 1)
    assert api.as_admin("GET", f"{JOBS}/{b[0]['job_id']}").json()["data"]["tenant_id"] == t2
    only = api.as_admin("GET", JOBS + "?tenant_id=" + t1).json()["data"]
    assert [j["id"] for j in only] == [a[0]["job_id"]]
    assert_error(api.as_admin("GET", f"{JOBS}/{UNKNOWN_ID}"), 404, "NOT_FOUND")


def test_TC_PIP01_007_C06_wrong_requests_are_refused(api):
    t = api.make_tenant()["id"]
    assert_error(api.as_tenant(t, "GET", f"{JOBS}/not-an-id"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", JOBS + "?extra=1"), 422, "VALIDATION_FAILED")
    for path in (JOBS, f"{JOBS}/{UNKNOWN_ID}"):
        assert_error(api.call("GET", path, None, None), 401, "UNAUTHENTICATED")
