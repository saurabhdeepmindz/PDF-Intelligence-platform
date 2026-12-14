"""
@file    test_pip_security.py
@module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
@description Security pack of the epic (US-PIP01-013): every operation of the epic built so far (API-PIP-01 to 05, 07, 08 and API-JOB-01 to 05)
             is called as each caller type (no sign-in, a wrong token, the platform administrator where the operation is for a tenant,
             a tenant that does not own the record) and with hostile input, and the answer is checked against the contract.
             Uses only the synthetic tenants, pipelines and documents it makes itself. API-PIP-06 (profiles) has no owning story yet.
@story   US-PIP01-013
@ac      AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
@subtask ST-PIP01-013-IN-01
"""
import json
import secrets
import uuid

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error

STEPS = [{"step": "validate"}, {"step": "extract"}, {"step": "structure"}]
RULES = [{"name": "low scan", "when": {"field": "confidence", "op": "lt", "value": 0.8}, "then": {"action": "send_to_review"}}]
# (id, method, path template, who may call: "tenant" = a tenant administrator only, "both" = also the platform administrator, valid body)
# {r} = a ready-made pipeline, {m} = a pipeline of tenant B, {j} = a job of tenant B.
OPS = [
    ("API-PIP-01", "GET", "/api/v1/pipelines", "both", None),
    ("API-PIP-02", "GET", "/api/v1/pipelines/{r}", "both", None),
    ("API-PIP-05", "POST", "/api/v1/pipelines/{r}/runs", "tenant", {"document_ids": ["{d}"]}),
    ("API-PIP-03", "POST", "/api/v1/pipelines/{r}/copy", "tenant", {"name": "{n}"}),
    ("API-PIP-04", "PUT", "/api/v1/pipelines/{m}", "tenant", {"description": "Changed by the pack."}),
    ("API-PIP-07", "GET", "/api/v1/pipelines/{m}/routing-rules", "tenant", None),
    ("API-PIP-08", "PUT", "/api/v1/pipelines/{m}/routing-rules", "tenant", {"rules": RULES}),
    ("API-JOB-01", "GET", "/api/v1/jobs", "both", None),
    ("API-JOB-02", "GET", "/api/v1/jobs/{j}", "both", None),
    ("API-JOB-04", "GET", "/api/v1/jobs/{j}/logs", "both", None),
    ("API-JOB-03", "POST", "/api/v1/jobs/{j}/rerun", "both", None),
    ("API-JOB-05", "POST", "/api/v1/jobs/{j}/cancel", "both", None),
]
BODY_OPS = [o for o in OPS if o[1] in ("POST", "PUT") and o[4] is not None]
ID_OPS = [o for o in OPS if "{" in o[2]]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731
READY = {"standard": "00000000-0000-4000-8100-000000000001"}["standard"]


def new_job(api, t, pid=READY):
    r = api.as_tenant(t, "POST", f"/api/v1/pipelines/{pid}/runs", {"document_ids": [str(uuid.uuid4())]})
    assert r.status_code == 202, r.text
    return r.json()["data"]["jobs"][0]["job_id"]


@pytest.fixture(scope="module")
def world(api):
    """Two synthetic tenants; tenant B owns a copied pipeline."""
    a, b = api.make_tenant(), api.make_tenant()
    m = api.as_tenant(b["id"], "POST", f"/api/v1/pipelines/{READY}/copy", {"name": "pack-" + secrets.token_hex(4)})
    assert m.status_code == 201, m.text
    return {"a": a, "b": b, "m_b": m.json()["data"]["id"]}


def fill(text, world, bad=None):
    j = world.get("j_b", "")
    return text.replace("{r}", bad or READY).replace("{m}", bad or world["m_b"]).replace("{j}", bad or j).replace("{d}", str(uuid.uuid4())).replace("{n}", "pack-" + secrets.token_hex(4))


@pytest.fixture(autouse=True)
def job_of_b(api, world):
    """A fresh queued job of tenant B for every test, so that cancel and rerun do not use each other up."""
    world["j_b"] = new_job(api, world["b"]["id"])


def body_of(op, world):
    return None if op[4] is None else json.loads(fill(json.dumps(op[4]), world))


def url(op, world, bad=None):
    return fill(op[2], world, bad)


def caller(api, op, world):
    """The caller the operation is meant for: tenant B's administrator."""
    return lambda m, p, b=None: api.as_tenant(world["b"]["id"], m, p, b)


# AC-SEC-PIP-01: no operation is open to a caller without sign-in or without the right
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_PIP01_013_S01_no_sign_in_and_a_wrong_token_are_refused(api, world, op):
    for token in (None, "not-a-real-token", "Bearer"):
        assert_error(api.call(op[1], url(op, world), token, body_of(op, world)), 401, "UNAUTHENTICATED")


@pytest.mark.parametrize("op", [o for o in OPS if o[3] == "tenant" and o[1] != "GET"], ids=ids([o for o in OPS if o[3] == "tenant" and o[1] != "GET"]))
def test_TC_PIP01_013_S01_the_platform_administrator_has_no_tenant_and_cannot_run_copy_or_change(api, world, op):
    r = api.as_admin(op[1], url(op, world), body_of(op, world))
    assert r.status_code in (403, 404), (op[0], r.status_code, r.text)
    assert r.json()["error"]["code"] in ("FORBIDDEN", "PERMISSION_DENIED", "NOT_FOUND")


def test_TC_PIP01_013_S01_the_platform_administrator_reads_but_changes_no_tenant_pipeline(api, world):
    assert_error(api.as_admin("GET", f"/api/v1/pipelines/{world['m_b']}"), 404, "NOT_FOUND")
    assert_error(api.as_admin("GET", f"/api/v1/pipelines/{world['m_b']}/routing-rules"), 404, "NOT_FOUND")
    assert world["m_b"] not in json.dumps(api.as_admin("GET", "/api/v1/pipelines?limit=100").json())


# isolation: another tenant's records are never returned, run or changed
def test_TC_PIP01_013_S01_one_tenant_never_sees_or_changes_the_pipelines_of_another(api, world):
    a, m = world["a"]["id"], world["m_b"]
    assert m not in json.dumps(api.as_tenant(a, "GET", "/api/v1/pipelines?limit=100").json())
    for method, path, body in (("GET", f"/api/v1/pipelines/{m}", None), ("PUT", f"/api/v1/pipelines/{m}", {"description": "x"}), ("POST", f"/api/v1/pipelines/{m}/copy", {"name": "stolen"}),
                               ("POST", f"/api/v1/pipelines/{m}/runs", {"document_ids": [str(uuid.uuid4())]}), ("GET", f"/api/v1/pipelines/{m}/routing-rules", None), ("PUT", f"/api/v1/pipelines/{m}/routing-rules", {"rules": RULES})):
        assert_error(api.as_tenant(a, method, path, body), 404, "NOT_FOUND")
    assert api.as_tenant(world["b"]["id"], "GET", f"/api/v1/pipelines/{m}").json()["data"]["description"] != "x"


def test_TC_PIP01_013_S01_one_tenant_never_sees_reruns_cancels_or_reads_the_jobs_of_another(api, world):
    a, b, j = world["a"]["id"], world["b"]["id"], world["j_b"]
    assert j not in json.dumps(api.as_tenant(a, "GET", "/api/v1/jobs?limit=100").json())
    for method, path in (("GET", f"/api/v1/jobs/{j}"), ("GET", f"/api/v1/jobs/{j}/logs"), ("POST", f"/api/v1/jobs/{j}/rerun"), ("POST", f"/api/v1/jobs/{j}/cancel")):
        assert_error(api.as_tenant(a, method, path), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", f"/api/v1/jobs?tenant_id={b}"), 422, "VALIDATION_FAILED")
    assert api.as_tenant(b, "GET", f"/api/v1/jobs/{j}").json()["data"]["state"] == "queued"


def test_TC_PIP01_013_S01_a_run_by_tenant_a_only_makes_jobs_of_tenant_a(api, world):
    a = world["a"]["id"]
    j = new_job(api, a)
    assert api.as_tenant(a, "GET", f"/api/v1/jobs/{j}").json()["data"]["tenant_id"] == a
    assert j not in json.dumps(api.as_tenant(world["b"]["id"], "GET", "/api/v1/jobs?limit=100").json())


def test_TC_PIP01_013_S01_a_ready_made_pipeline_cannot_be_changed_or_given_rules(api, world):
    b = world["b"]["id"]
    assert_error(api.as_tenant(b, "PUT", f"/api/v1/pipelines/{READY}", {"description": "x"}), 403, "FORBIDDEN")
    assert_error(api.as_tenant(b, "PUT", f"/api/v1/pipelines/{READY}/routing-rules", {"rules": RULES}), 403, "FORBIDDEN")
    assert api.as_tenant(b, "GET", f"/api/v1/pipelines/{READY}").json()["data"]["description"] != "x"


def test_TC_PIP01_013_S01_a_job_in_a_wrong_state_cannot_be_rerun_or_cancelled_twice(api, world):
    b, j = world["b"]["id"], world["j_b"]
    assert_error(api.as_tenant(b, "POST", f"/api/v1/jobs/{j}/rerun"), 409, "CONFLICT")
    assert api.as_tenant(b, "POST", f"/api/v1/jobs/{j}/cancel").status_code == 200
    assert_error(api.as_tenant(b, "POST", f"/api/v1/jobs/{j}/cancel"), 409, "CONFLICT")
    assert_error(api.as_tenant(b, "POST", f"/api/v1/jobs/{j}/rerun"), 409, "CONFLICT")


# AC-SEC-PIP-02: a field outside the contract gives 422, nothing is stored
@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_PIP01_013_S02_an_unknown_field_is_refused(api, world, op):
    hostile = {**body_of(op, world), "unexpected_field": "x'; DROP TABLE pipelines;--"}
    err = assert_error(caller(api, op, world)(op[1], url(op, world), hostile), 422, "VALIDATION_FAILED")
    assert "unexpected_field" in [f["name"] for f in err["fields"]]


@pytest.mark.parametrize("op", ID_OPS, ids=ids(ID_OPS))
def test_TC_PIP01_013_S02_a_bad_or_unknown_identifier_never_reaches_another_record(api, world, op):
    for bad in ("not-an-id", "1' OR '1'='1", UNKNOWN_ID):
        r = caller(api, op, world)(op[1], url(op, world, bad), body_of(op, world))
        assert r.status_code in (404, 422), (op[0], bad, r.status_code)
        assert r.json()["error"]["code"] in ("NOT_FOUND", "VALIDATION_FAILED")


def test_TC_PIP01_013_S02_malformed_json_and_wrong_types_are_refused(api, world):
    b = world["b"]["id"]
    token = f"{api.tenant}.{b}"
    assert_error(api.call("PUT", f"/api/v1/pipelines/{world['m_b']}", token, raw="{not json"), 422, "VALIDATION_FAILED")
    assert_error(api.call("POST", f"/api/v1/pipelines/{READY}/runs", token, raw="[1,2"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "POST", f"/api/v1/pipelines/{READY}/runs", {"document_ids": "all"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "POST", f"/api/v1/pipelines/{READY}/runs", {"document_ids": [str(uuid.uuid4())], "run_at": 5}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "POST", f"/api/v1/pipelines/{READY}/runs", {"document_ids": [str(uuid.uuid4())], "off_peak": "yes"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "PUT", f"/api/v1/pipelines/{world['m_b']}", {"steps": "none"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "PUT", f"/api/v1/pipelines/{world['m_b']}/routing-rules", {"rules": {"a": 1}}), 422, "VALIDATION_FAILED")
    for q in ("limit=-1", "limit=abc", "state=paused", "cursor=bm9wZQ"):
        assert_error(api.as_tenant(b, "GET", f"/api/v1/jobs?{q}"), 422, "VALIDATION_FAILED")


def test_TC_PIP01_013_S02_steps_that_cannot_work_together_are_refused_with_the_reason(api, world):
    r = api.as_tenant(world["b"]["id"], "PUT", f"/api/v1/pipelines/{world['m_b']}", {"steps": [{"step": "publish"}, {"step": "extract"}]})
    err = assert_error(r, 422, "VALIDATION_FAILED")
    assert any("publish" in f["message"] for f in err["fields"])
    assert_error(api.as_tenant(world["b"]["id"], "PUT", f"/api/v1/pipelines/{world['m_b']}", {"steps": [{"step": "custom.nothing"}]}), 422, "VALIDATION_FAILED")


def test_TC_PIP01_013_S02_documents_runs_and_times_are_limited(api, world):
    b = world["b"]["id"]
    docs = [str(uuid.uuid4()) for _ in range(51)]
    assert_error(api.as_tenant(b, "POST", f"/api/v1/pipelines/{READY}/runs", {"document_ids": docs}), 422, "VALIDATION_FAILED")
    one = str(uuid.uuid4())
    assert_error(api.as_tenant(b, "POST", f"/api/v1/pipelines/{READY}/runs", {"document_ids": [one, one]}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "POST", f"/api/v1/pipelines/{READY}/runs", {"document_ids": []}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "POST", f"/api/v1/pipelines/{READY}/runs", {"document_ids": [one], "run_at": "2020-01-01T00:00:00Z"}), 422, "VALIDATION_FAILED")


def test_TC_PIP01_013_S02_hostile_text_is_refused_or_stored_as_text(api, world):
    b = world["b"]["id"]
    for name in ("<script>alert(1)</script>", "x'; DROP TABLE pipelines;--", "x" * 500):
        r = api.as_tenant(b, "POST", f"/api/v1/pipelines/{READY}/copy", {"name": name})
        assert r.status_code in (201, 422), (name[:20], r.status_code)
        assert "stack" not in r.text.lower()
    assert api.as_tenant(b, "GET", "/api/v1/pipelines").status_code == 200


def test_TC_PIP01_013_S02_the_log_shows_no_document_text_and_no_internal_detail(api, world):
    b, j = world["b"]["id"], world["j_b"]
    api.as_tenant(b, "POST", f"/api/v1/jobs/{j}/cancel")
    text = api.as_tenant(b, "GET", f"/api/v1/jobs/{j}/logs").text
    assert "stack" not in text.lower() and "prisma" not in text.lower() and "select " not in text.lower()


def test_TC_PIP01_013_S02_the_log_cannot_be_written_or_deleted_over_http(api, world):
    b, j = world["b"]["id"], world["j_b"]
    for method in ("POST", "PUT", "PATCH", "DELETE"):
        assert api.as_tenant(b, method, f"/api/v1/jobs/{j}/logs", {} if method != "DELETE" else None).status_code in (404, 405)
        assert api.as_tenant(b, method, f"/api/v1/jobs/{j}", {} if method != "DELETE" else None).status_code in (404, 405)


def test_TC_PIP01_013_S02_the_same_key_repeats_the_answer_and_makes_no_second_job(api, world):
    b = world["b"]["id"]
    h = {"Idempotency-Key": uuid.uuid4().hex}
    body = {"document_ids": [str(uuid.uuid4())]}
    one = api.as_tenant(b, "POST", f"/api/v1/pipelines/{READY}/runs", body, h).json()
    two = api.as_tenant(b, "POST", f"/api/v1/pipelines/{READY}/runs", body, h).json()
    assert one == two
    assert len([j for j in api.as_tenant(b, "GET", "/api/v1/jobs?limit=100").json()["data"] if j["document_id"] == body["document_ids"][0]]) == 1


# AC-SEC-PIP-03: a body above the size limit is refused (413); 429 waits for the rate limiter
@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_PIP01_013_S03_a_body_above_the_limit_is_refused(api, world, op):
    big = json.dumps({"name": "x" * (70 * 1024)})
    r = api.call(op[1], url(op, world), f"{api.tenant}.{world['b']['id']}", raw=big)
    assert r.status_code == 413, (op[0], r.status_code)
    assert r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_PIP01_013_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-PIP-04: every change and every refusal is recorded
def test_TC_PIP01_013_S04_audit_and_security_log_read_back_through_the_api(api):
    pytest.skip("The audit trail cannot be read through the API yet (no audit read operation). The entry for each operation is proven in the service specs of each story (who, what, tenant, result); the read-back waits for the audit story (pending, owner: product owner).")


# every error uses the standard shape and carries no internal detail
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_PIP01_013_S01_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    r = api.call(op[1], url(op, world), None, body_of(op, world))
    e = r.json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"]
    assert "stack" not in r.text.lower() and "prisma" not in r.text.lower()


# The end-to-end flow of the epic with synthetic data (workflows W01, W02, W04, W05, W07, W08)
def test_TC_PIP01_013_J01_a_tenant_builds_a_pipeline_routes_runs_watches_and_stops_a_job(api, world):
    t = api.make_tenant()["id"]
    mine = api.as_tenant(t, "POST", f"/api/v1/pipelines/{READY}/copy", {"name": "journey-" + secrets.token_hex(3)})
    assert mine.status_code == 201, mine.text
    pid = mine.json()["data"]["id"]
    assert api.as_tenant(t, "PUT", f"/api/v1/pipelines/{pid}", {"steps": STEPS + [{"step": "review"}]}).json()["data"]["version"] == 2
    assert api.as_tenant(t, "PUT", f"/api/v1/pipelines/{pid}/routing-rules", {"rules": RULES, "dry_run": True, "sample": {"confidence": 0.5}}).json()["data"]["sample_result"]["route"] == "send_to_review"
    assert api.as_tenant(t, "PUT", f"/api/v1/pipelines/{pid}/routing-rules", {"rules": RULES}).json()["data"]["version"] == 1
    run = api.as_tenant(t, "POST", f"/api/v1/pipelines/{pid}/runs", {"document_ids": [str(uuid.uuid4()), str(uuid.uuid4())], "off_peak": True})
    assert run.status_code == 202, run.text
    jobs = run.json()["data"]["jobs"]
    first = api.as_tenant(t, "GET", f"/api/v1/jobs/{jobs[0]['job_id']}").json()["data"]
    assert first["state"] == "queued" and [s["step"] for s in first["steps"]] == ["validate", "extract", "structure", "review"] and first["pipeline_version"] == 2
    assert len(api.as_tenant(t, "GET", "/api/v1/jobs?limit=10").json()["data"]) == 2
    assert api.as_tenant(t, "POST", f"/api/v1/jobs/{jobs[0]['job_id']}/cancel").json()["data"]["state"] == "cancelled"
    assert [l["event"] for l in api.as_tenant(t, "GET", f"/api/v1/jobs/{jobs[0]['job_id']}/logs").json()["data"]] == ["job.cancelled"]
    assert api.as_admin("GET", f"/api/v1/jobs/{jobs[1]['job_id']}").json()["data"]["tenant_id"] == t
