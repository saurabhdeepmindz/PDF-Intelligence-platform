"""
@file    test_pipelines_api.py
@module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
@description Contract tests of the predefined pipelines (API-PIP-01, API-PIP-02, API-PIP-05) against the running API in test mode.
             The four ready-made pipelines belong to the platform; a tenant sees them and its own. A run makes one queued job
             with its steps for each document. Documents are not checked yet: the document modules do not exist.
@story   US-PIP01-005
@ac      AC-PIP-01, AC-PIP-02, AC-PIP-03, AC-SEC-PADM-13-01 to AC-SEC-PADM-13-05
"""
import uuid

from test_tenants_api import UNKNOWN_ID, assert_error

PIPES = "/api/v1/pipelines"
READY = {"standard": ["validate", "extract", "structure"], "scanned": ["validate", "ocr", "extract", "structure"],
         "reviewed": ["validate", "extract", "structure", "review", "publish"], "extract-only": ["validate", "extract"], "scanned-extract-only": ["validate", "ocr", "extract"], "scanned-reviewed": ["validate", "ocr", "extract", "structure", "review", "publish"]}


def docs(n=1):
    return [str(uuid.uuid4()) for _ in range(n)]


def by_name(api, who):
    return {p["name"]: p for p in who("GET", PIPES + "?limit=100").json()["data"]}


def test_TC_PIP01_005_C01_a_tenant_and_the_platform_see_the_four_ready_made_pipelines_with_their_steps(api):
    t = api.make_tenant()["id"]
    for who in (api.as_admin, lambda m, p, b=None: api.as_tenant(t, m, p, b)):
        got = by_name(api, who)
        assert {n: [s["step"] for s in got[n]["steps"]] for n in READY} == READY
        assert all(got[n]["predefined"] is True and got[n]["scope"] == "platform" and got[n]["description"] for n in READY)
    first = api.as_tenant(t, "GET", PIPES + "?limit=100").json()["data"]
    assert [p["name"] for p in first[:6]] == ["extract-only", "reviewed", "scanned", "scanned-extract-only", "scanned-reviewed", "standard"]


def test_TC_PIP01_005_C02_the_list_is_paged(api):
    t = api.make_tenant()["id"]
    a = api.as_tenant(t, "GET", PIPES + "?limit=3").json()
    assert len(a["data"]) == 3 and a["meta"]["next_cursor"]
    b = api.as_tenant(t, "GET", PIPES + "?limit=3&cursor=" + a["meta"]["next_cursor"]).json()
    assert [p["id"] for p in b["data"]][0] not in [p["id"] for p in a["data"]]
    assert_error(api.as_tenant(t, "GET", PIPES + "?limit=0"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", PIPES + "?cursor=bm9wZQ"), 422, "VALIDATION_FAILED")


def test_TC_PIP01_005_C03_one_pipeline_is_read_by_its_identifier(api):
    t = api.make_tenant()["id"]
    pid = by_name(api, lambda m, p, b=None: api.as_tenant(t, m, p, b))["scanned"]["id"]
    r = api.as_tenant(t, "GET", f"{PIPES}/{pid}")
    assert r.status_code == 200 and [s["step"] for s in r.json()["data"]["steps"]] == READY["scanned"] and r.json()["data"]["version"] == 1
    assert_error(api.as_tenant(t, "GET", f"{PIPES}/{UNKNOWN_ID}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", f"{PIPES}/not-an-id"), 422, "VALIDATION_FAILED")


def test_TC_PIP01_005_C04_a_run_is_accepted_and_makes_one_queued_job_with_steps_for_each_document(api):
    t = api.make_tenant()["id"]
    pid = by_name(api, lambda m, p, b=None: api.as_tenant(t, m, p, b))["reviewed"]["id"]
    ids = docs(2)
    r = api.as_tenant(t, "POST", f"{PIPES}/{pid}/runs", {"document_ids": ids})
    assert r.status_code == 202, r.text
    d = r.json()["data"]
    assert d["pipeline_id"] == pid and d["pipeline_version"] == 1 and [j["document_id"] for j in d["jobs"]] == ids
    for j in d["jobs"]:
        assert j["state"] == "queued" and j["status_path"] == f"/api/v1/jobs/{j['job_id']}"
        assert [s["step"] for s in j["steps"]] == READY["reviewed"] and all(s["state"] == "queued" for s in j["steps"])


def test_TC_PIP01_005_C05_the_same_run_sent_twice_with_one_key_gives_the_first_answer(api):
    t = api.make_tenant()["id"]
    pid = by_name(api, lambda m, p, b=None: api.as_tenant(t, m, p, b))["standard"]["id"]
    body = {"document_ids": docs()}
    h = {"Idempotency-Key": uuid.uuid4().hex}
    a = api.as_tenant(t, "POST", f"{PIPES}/{pid}/runs", body, h).json()
    b = api.as_tenant(t, "POST", f"{PIPES}/{pid}/runs", body, h).json()
    assert a == b


def test_TC_PIP01_005_C06_wrong_runs_are_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    pid = by_name(api, lambda m, p, b=None: api.as_tenant(t, m, p, b))["standard"]["id"]
    r = api.as_tenant(t, "POST", f"{PIPES}/{pid}/runs", {"document_ids": ["x"], "steps": ["publish"]})
    assert_error(r, 422, "VALIDATION_FAILED")
    assert {f["name"] for f in r.json()["error"]["fields"]} == {"document_ids[0]", "steps"}
    assert_error(api.as_tenant(t, "POST", f"{PIPES}/{pid}/runs", {}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "POST", f"{PIPES}/{UNKNOWN_ID}/runs", {"document_ids": docs()}), 404, "NOT_FOUND")


def test_TC_PIP01_005_C07_a_platform_administrator_has_no_tenant_to_run_for_and_nobody_signed_out_gets_in(api):
    t = api.make_tenant()["id"]
    pid = by_name(api, lambda m, p, b=None: api.as_tenant(t, m, p, b))["standard"]["id"]
    assert_error(api.as_admin("POST", f"{PIPES}/{pid}/runs", {"document_ids": docs()}), 403, "FORBIDDEN")
    for method, path, body in [("GET", PIPES, None), ("GET", f"{PIPES}/{pid}", None), ("POST", f"{PIPES}/{pid}/runs", {"document_ids": docs()})]:
        assert_error(api.call(method, path, None, body), 401, "UNAUTHENTICATED")
