"""
@file    test_routing_rules_api.py
@module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
@description Contract tests of the routing rules of a pipeline (API-PIP-07, API-PIP-08) against the running API in test mode.
             A rule is one condition and one action; the list can be tried on a sample before it is saved; a ready-made
             pipeline has no rules and cannot be given any; a tenant sees and changes only its own pipelines.
@story   US-PIP01-011
@ac      AC-PIP-21, AC-PIP-22, AC-PIP-23, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-04
"""
import uuid

from test_tenants_api import UNKNOWN_ID, assert_error

PIPES = "/api/v1/pipelines"
RULES = [{"name": "low scan", "when": {"field": "confidence", "op": "lt", "value": 0.8}, "then": {"action": "send_to_review"}},
         {"name": "skip ocr", "when": {"field": "document_type", "op": "in", "value": ["invoice", "form"]}, "then": {"action": "skip_step", "step": "ocr"}}]


def own_pipeline(api, t):
    ready = {p["name"]: p["id"] for p in api.as_tenant(t, "GET", PIPES + "?limit=100").json()["data"]}["scanned"]
    r = api.as_tenant(t, "POST", f"{PIPES}/{ready}/copy", {"name": "mine-" + uuid.uuid4().hex[:8]})
    assert r.status_code == 201, r.text
    return ready, r.json()["data"]["id"]


def test_TC_PIP01_011_C01_a_new_pipeline_has_no_rules_and_the_low_confidence_line_is_shown(api):
    t = api.make_tenant()["id"]
    ready, mine = own_pipeline(api, t)
    for pid in (ready, mine):
        r = api.as_tenant(t, "GET", f"{PIPES}/{pid}/routing-rules")
        assert r.status_code == 200
        assert r.json()["data"] | {"updated_at": None} == {"pipeline_id": pid, "rules": [], "version": 0, "updated_at": None, "saved": True, "low_confidence_below": 0.6}


def test_TC_PIP01_011_C02_rules_are_saved_as_versions_and_read_back(api):
    t = api.make_tenant()["id"]
    _, mine = own_pipeline(api, t)
    a = api.as_tenant(t, "PUT", f"{PIPES}/{mine}/routing-rules", {"rules": RULES})
    assert a.status_code == 200, a.text
    assert a.json()["data"]["version"] == 1 and [r["name"] for r in a.json()["data"]["rules"]] == ["low scan", "skip ocr"]
    got = api.as_tenant(t, "GET", f"{PIPES}/{mine}/routing-rules").json()["data"]
    assert got["rules"] == RULES and got["version"] == 1 and got["updated_at"]
    b = api.as_tenant(t, "PUT", f"{PIPES}/{mine}/routing-rules", {"rules": RULES[:1], "if_version": 1}).json()["data"]
    assert b["version"] == 2 and len(b["rules"]) == 1


def test_TC_PIP01_011_C03_a_change_on_an_old_version_is_refused(api):
    t = api.make_tenant()["id"]
    _, mine = own_pipeline(api, t)
    api.as_tenant(t, "PUT", f"{PIPES}/{mine}/routing-rules", {"rules": RULES})
    assert_error(api.as_tenant(t, "PUT", f"{PIPES}/{mine}/routing-rules", {"rules": [], "if_version": 0}), 409, "CONFLICT")
    assert len(api.as_tenant(t, "GET", f"{PIPES}/{mine}/routing-rules").json()["data"]["rules"]) == 2


def test_TC_PIP01_011_C04_rules_can_be_tried_on_a_sample_without_saving(api):
    t = api.make_tenant()["id"]
    _, mine = own_pipeline(api, t)
    r = api.as_tenant(t, "PUT", f"{PIPES}/{mine}/routing-rules", {"rules": RULES, "dry_run": True, "sample": {"confidence": 0.5}})
    d = r.json()["data"]
    assert r.status_code == 200 and d["saved"] is False and d["version"] == 0
    assert d["sample_result"] == {"route": "send_to_review", "step": None, "rule": "low scan", "reason": 'rule "low scan": confidence is below 0.8'}
    assert api.as_tenant(t, "GET", f"{PIPES}/{mine}/routing-rules").json()["data"]["rules"] == []
    low = api.as_tenant(t, "PUT", f"{PIPES}/{mine}/routing-rules", {"rules": [], "dry_run": True, "sample": {"confidence": 0.3}}).json()["data"]["sample_result"]
    assert low["route"] == "send_to_review" and low["rule"] is None and "below 0.6" in low["reason"]


def test_TC_PIP01_011_C05_wrong_rules_are_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    _, mine = own_pipeline(api, t)
    cases = [({"rules": [{"name": "x", "when": {"field": "colour", "op": "eq", "value": "red"}, "then": {"action": "reject"}}]}, "rules[0].when.field"),
             ({"rules": [{"name": "ok name", "when": {"field": "confidence", "op": "lt", "value": 3}, "then": {"action": "reject"}}]}, "rules[0].when.value"),
             ({"rules": [{"name": "ok name", "when": {"field": "language", "op": "eq", "value": "hi"}, "then": {"action": "skip_step"}}]}, "rules[0].then.step"),
             ({"rules": [], "extra": 1}, "extra"), ({"rules": "no"}, "rules"), ({"rules": [], "sample": {"confidence": 5}}, "sample.confidence")]
    for body, field in cases:
        r = api.as_tenant(t, "PUT", f"{PIPES}/{mine}/routing-rules", body)
        assert_error(r, 422, "VALIDATION_FAILED")
        assert field in [f["name"] for f in r.json()["error"]["fields"]], (body, r.text)


def test_TC_PIP01_011_C06_a_ready_made_pipeline_cannot_be_given_rules_and_other_tenants_are_not_found(api):
    t1, t2 = api.make_tenant()["id"], api.make_tenant()["id"]
    ready, mine = own_pipeline(api, t1)
    assert_error(api.as_tenant(t1, "PUT", f"{PIPES}/{ready}/routing-rules", {"rules": RULES}), 403, "FORBIDDEN")
    assert_error(api.as_tenant(t2, "GET", f"{PIPES}/{mine}/routing-rules"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t2, "PUT", f"{PIPES}/{mine}/routing-rules", {"rules": RULES}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t1, "GET", f"{PIPES}/{UNKNOWN_ID}/routing-rules"), 404, "NOT_FOUND")
    assert_error(api.as_admin("PUT", f"{PIPES}/{ready}/routing-rules", {"rules": RULES}), 403, "FORBIDDEN")
    assert api.as_admin("GET", f"{PIPES}/{ready}/routing-rules").status_code == 200
    assert_error(api.as_admin("GET", f"{PIPES}/{mine}/routing-rules"), 404, "NOT_FOUND")


def test_TC_PIP01_011_C07_bad_ids_and_no_sign_in_are_refused(api):
    t = api.make_tenant()["id"]
    assert_error(api.as_tenant(t, "GET", f"{PIPES}/not-an-id/routing-rules"), 422, "VALIDATION_FAILED")
    for method, body in (("GET", None), ("PUT", {"rules": []})):
        assert_error(api.call(method, f"{PIPES}/{UNKNOWN_ID}/routing-rules", None, body), 401, "UNAUTHENTICATED")
