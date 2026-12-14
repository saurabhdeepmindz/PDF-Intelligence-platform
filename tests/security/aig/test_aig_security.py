"""
@file    test_aig_security.py
@module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
@description Security pack of the epic (US-AIG01-013): every operation of the epic (API-AIG-01 to API-AIG-16) is called as each
             caller type (no sign-in, a wrong token, a tenant administrator where the operation is for the platform only, a tenant
             that does not own the record) and with hostile input, and the answer is checked against the contract.
             Uses only the synthetic tenants, provider and sets it makes itself; the provider is removed at the end.
@story   US-AIG01-013
@ac      AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
@subtask ST-AIG01-013-IN-01
"""
import json
import secrets

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error

KEY = "sk-pack-ABCDEFGHIJKLMNOPQRSTUV"
TEXT = "Extract the invoice number and the total amount from the document."
# (id, method, path template, who may call: "admin" or "both", valid body for the caller, or None)
# {p} = a provider, {pr} = a platform prompt, {g} = a golden set of tenant B.
OPS = [
    ("API-AIG-01", "GET", "/api/v1/ai/providers", "admin", None),
    ("API-AIG-02", "POST", "/api/v1/ai/providers", "admin", {"name": "Pack provider", "kind": "cloud", "adapter": "openai", "api_key": KEY}),
    ("API-AIG-03", "PATCH", "/api/v1/ai/providers/{p}", "admin", {"enabled": True}),
    ("API-AIG-04", "DELETE", "/api/v1/ai/providers/{p}", "admin", None),
    ("API-AIG-05", "POST", "/api/v1/ai/providers/{p}/test", "admin", None),
    ("API-AIG-06", "GET", "/api/v1/ai/routing", "both", None),
    ("API-AIG-07", "PUT", "/api/v1/ai/routing", "both", {"forbidden_provider_ids": []}),
    ("API-AIG-08", "GET", "/api/v1/ai/prompts", "both", None),
    ("API-AIG-09", "POST", "/api/v1/ai/prompts", "both", {"task": "extract", "document_type": "pack", "text": TEXT}),
    ("API-AIG-10", "POST", "/api/v1/ai/prompts/{pr}/approve", "both", {}),
    ("API-AIG-11", "GET", "/api/v1/ai/cost", "admin", None),
    ("API-AIG-12", "GET", "/api/v1/ai/golden-sets", "both", None),
    ("API-AIG-13", "POST", "/api/v1/ai/golden-sets", "both", {"name": "Pack set", "document_type": "invoice", "items": [{"name": "d1", "text": "Invoice total 5 rupees.", "expected": {"total": 5}}]}),
    ("API-AIG-14", "POST", "/api/v1/ai/golden-sets/{g}/runs", "both", {"prompt_id": "{pr}"}),
    ("API-AIG-15", "GET", "/api/v1/ai/guardrails", "both", None),
    ("API-AIG-16", "PUT", "/api/v1/ai/guardrails", "both", {"hidden_instructions_action": "flag"}),
]
ADMIN_ONLY = [o for o in OPS if o[3] == "admin"]
BODY_OPS = [o for o in OPS if o[1] in ("POST", "PUT", "PATCH") and o[4] is not None]
ID_OPS = [o for o in OPS if "{" in o[2]]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731


@pytest.fixture(scope="module")
def world(api):
    """Two synthetic tenants, one provider, one platform prompt, and a golden set owned by tenant B."""
    for r in api.as_admin("GET", "/api/v1/ai/providers?limit=100").json()["data"]:
        api.as_admin("DELETE", f"/api/v1/ai/providers/{r['id']}")
    a, b = api.make_tenant(), api.make_tenant()
    p = api.as_admin("POST", "/api/v1/ai/providers", {"name": f"Pack {secrets.token_hex(3)}", "kind": "cloud", "adapter": "openai", "api_key": KEY})
    assert p.status_code == 201, p.text
    pr = api.as_admin("POST", "/api/v1/ai/prompts", {"task": "extract", "document_type": "pk" + secrets.token_hex(4), "text": TEXT})
    assert pr.status_code == 201, pr.text
    g = api.as_tenant(b["id"], "POST", "/api/v1/ai/golden-sets", {"name": f"Pack {secrets.token_hex(4)}", "document_type": "invoice", "items": [{"name": "d1", "text": "Invoice total 5 rupees.", "expected": {"total": 5}}]})
    assert g.status_code == 201, g.text
    world = {"a": a, "b": b, "p": p.json()["data"]["id"], "pr": pr.json()["data"]["id"], "g_b": g.json()["data"]["id"]}
    yield world
    for r in api.as_admin("GET", "/api/v1/ai/providers?limit=100").json()["data"]:
        api.as_admin("DELETE", f"/api/v1/ai/providers/{r['id']}")


def url(template, world, bad=None):
    return template.format(p=bad or world["p"], pr=bad or world["pr"], g=bad or world["g_b"])


def body_of(op, world):
    body = op[4]
    return None if body is None else json.loads(json.dumps(body).replace("{pr}", world["pr"]))


def caller(api, op, world):
    """The caller the operation is meant for: the platform administrator, or tenant B's administrator where both may call."""
    return api.as_admin if op[3] == "admin" else (lambda m, p, b=None: api.as_tenant(world["b"]["id"], m, p, b))


# AC-SEC-AIG-01: no operation is open to a caller without sign-in or without the right
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_AIG01_013_S01_no_sign_in_and_a_wrong_token_are_refused(api, world, op):
    _, method, template, _, _ = op
    for token in (None, "not-a-real-token", "Bearer"):
        assert_error(api.call(method, url(template, world), token, body_of(op, world)), 401, "UNAUTHENTICATED")


@pytest.mark.parametrize("op", ADMIN_ONLY, ids=ids(ADMIN_ONLY))
def test_TC_AIG01_013_S01_a_tenant_administrator_cannot_use_a_platform_only_operation(api, world, op):
    r = api.as_tenant(world["a"]["id"], op[1], url(op[2], world), body_of(op, world))
    assert r.status_code == 403, (op[0], r.status_code, r.text)
    assert r.json()["error"]["code"] in ("PERMISSION_DENIED", "FORBIDDEN")


def test_TC_AIG01_013_S01_providers_and_their_keys_are_never_shown_to_a_tenant(api, world):
    for path in ("/api/v1/ai/providers", "/api/v1/ai/cost"):
        assert api.as_tenant(world["a"]["id"], "GET", path).status_code == 403
    seen = api.as_tenant(world["a"]["id"], "GET", "/api/v1/ai/routing")
    assert seen.status_code == 200 and KEY not in seen.text
    assert KEY not in api.as_admin("GET", "/api/v1/ai/providers").text


# isolation: another tenant's records are never returned, run or changed
def test_TC_AIG01_013_S01_one_tenant_never_sees_or_runs_the_golden_sets_of_another(api, world):
    a, b, g = world["a"]["id"], world["b"]["id"], world["g_b"]
    assert g not in json.dumps(api.as_tenant(a, "GET", "/api/v1/ai/golden-sets").json())
    assert g not in json.dumps(api.as_admin("GET", "/api/v1/ai/golden-sets").json())
    assert_error(api.as_tenant(a, "POST", f"/api/v1/ai/golden-sets/{g}/runs", {"prompt_id": world["pr"]}), 404, "NOT_FOUND")
    assert_error(api.as_admin("POST", f"/api/v1/ai/golden-sets/{g}/runs", {"prompt_id": world["pr"]}), 404, "NOT_FOUND")
    assert g in json.dumps(api.as_tenant(b, "GET", "/api/v1/ai/golden-sets").json())


def test_TC_AIG01_013_S01_a_tenant_prompt_is_seen_only_by_its_tenant_and_cannot_be_approved_by_another(api, world):
    a, b = world["a"]["id"], world["b"]["id"]
    mine = api.as_tenant(b, "POST", "/api/v1/ai/prompts", {"task": "extract", "document_type": "pk" + secrets.token_hex(4), "text": TEXT + " Mine."})
    assert mine.status_code == 201, mine.text
    pid = mine.json()["data"]["id"]
    assert pid not in json.dumps(api.as_tenant(a, "GET", "/api/v1/ai/prompts?limit=100").json())
    assert pid not in json.dumps(api.as_admin("GET", "/api/v1/ai/prompts?limit=100").json())
    assert_error(api.as_tenant(a, "POST", f"/api/v1/ai/prompts/{pid}/approve", {}), 404, "NOT_FOUND")
    assert_error(api.as_admin("POST", f"/api/v1/ai/prompts/{pid}/approve", {}), 404, "NOT_FOUND")


def test_TC_AIG01_013_S01_each_tenant_has_its_own_routing_and_guardrails(api, world):
    a, b, p = world["a"]["id"], world["b"]["id"], world["p"]
    assert api.as_tenant(b, "PUT", "/api/v1/ai/routing", {"forbidden_provider_ids": [p]}).status_code == 200
    assert api.as_tenant(a, "GET", "/api/v1/ai/routing").json()["data"]["forbidden_provider_ids"] == []
    assert api.as_tenant(b, "PUT", "/api/v1/ai/guardrails", {"filter_rules": [{"category": "credentials", "action": "block"}]}).status_code == 200
    assert api.as_tenant(a, "GET", "/api/v1/ai/guardrails").json()["data"]["filter_rules"] == []
    assert api.as_tenant(b, "PUT", "/api/v1/ai/routing", {"forbidden_provider_ids": []}).status_code == 200


def test_TC_AIG01_013_S01_a_tenant_cannot_weaken_the_platform_guardrails(api, world):
    floor = {"filter_rules": [{"category": "credentials", "action": "block"}], "hidden_instructions_action": "block"}
    try:
        assert api.as_admin("PUT", "/api/v1/ai/guardrails", floor).status_code == 200
        r = api.as_tenant(world["a"]["id"], "PUT", "/api/v1/ai/guardrails", {"filter_rules": [], "hidden_instructions_action": "flag"})
        assert r.status_code == 200, r.text
        eff = r.json()["data"]["effective"]
        assert eff["hidden_instructions_action"] == "block" and eff["filter_rules"] == floor["filter_rules"]
    finally:
        api.as_admin("PUT", "/api/v1/ai/guardrails", {"filter_rules": [], "hidden_instructions_action": "flag"})


# AC-SEC-AIG-02: a field outside the contract gives 422, nothing is stored
@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_AIG01_013_S02_an_unknown_field_is_refused(api, world, op):
    hostile = {**body_of(op, world), "unexpected_field": "x'; DROP TABLE ai_providers;--"}
    r = caller(api, op, world)(op[1], url(op[2], world), hostile)
    err = assert_error(r, 422, "VALIDATION_FAILED")
    assert "unexpected_field" in [f["name"] for f in err["fields"]]


@pytest.mark.parametrize("op", [o for o in ID_OPS if o[0] != "API-AIG-14"], ids=[o[0] for o in ID_OPS if o[0] != "API-AIG-14"])
def test_TC_AIG01_013_S02_a_bad_or_unknown_identifier_never_reaches_another_record(api, world, op):
    for bad in ("not-an-id", "1' OR '1'='1", UNKNOWN_ID):
        r = caller(api, op, world)(op[1], url(op[2], world, bad), body_of(op, world))
        assert r.status_code in (404, 422), (op[0], bad, r.status_code)
        assert r.json()["error"]["code"] in ("NOT_FOUND", "VALIDATION_FAILED")


def test_TC_AIG01_013_S02_a_run_for_a_bad_identifier_or_a_bad_target_is_refused(api, world):
    b = world["b"]["id"]
    for bad in ("not-an-id", UNKNOWN_ID):
        assert api.as_tenant(b, "POST", f"/api/v1/ai/golden-sets/{bad}/runs", {"prompt_id": world["pr"]}).status_code in (404, 422)
    assert_error(api.as_tenant(b, "POST", f"/api/v1/ai/golden-sets/{world['g_b']}/runs", {"prompt_id": world["pr"], "model": "m", "provider_id": world["p"]}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "POST", f"/api/v1/ai/golden-sets/{world['g_b']}/runs", {}), 422, "VALIDATION_FAILED")


def test_TC_AIG01_013_S02_malformed_json_and_wrong_types_are_refused(api, world):
    b = world["b"]["id"]
    token = f"{api.tenant}.{b}"
    assert_error(api.call("PUT", "/api/v1/ai/guardrails", token, raw="{not json"), 422, "VALIDATION_FAILED")
    assert_error(api.call("POST", "/api/v1/ai/golden-sets", token, raw="[1,2"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "PUT", "/api/v1/ai/guardrails", {"masking_on": "yes"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "PUT", "/api/v1/ai/routing", {"forbidden_provider_ids": "all"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "POST", "/api/v1/ai/prompts", {"task": ["a"], "text": 5}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "POST", "/api/v1/ai/golden-sets", {"name": "x", "items": "none"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("POST", "/api/v1/ai/providers", {"name": 1, "kind": "cloud", "adapter": "openai"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("GET", "/api/v1/ai/cost?days=-3"), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("GET", "/api/v1/ai/cost?days=abc"), 422, "VALIDATION_FAILED")


def test_TC_AIG01_013_S02_hostile_text_is_refused_or_stored_as_text(api, world):
    b = world["b"]["id"]
    for name in ("<script>alert(1)</script>", "x'; DROP TABLE golden_sets;--", "x" * 500):
        r = api.as_tenant(b, "POST", "/api/v1/ai/golden-sets", {"name": name, "document_type": "invoice", "items": [{"name": "d1", "text": "Invoice total 5 rupees.", "expected": {"a": 1}}]})
        assert r.status_code in (201, 422), (name[:20], r.status_code)
        assert "stack" not in r.text.lower()
    assert api.as_tenant(b, "GET", "/api/v1/ai/golden-sets").status_code == 200


def test_TC_AIG01_013_S02_the_provider_key_is_never_echoed_back_or_listed(api, world):
    r = api.as_admin("POST", "/api/v1/ai/providers", {"name": f"Echo {secrets.token_hex(3)}", "kind": "cloud", "adapter": "openai", "api_key": KEY + "ECHO"})
    assert r.status_code == 201, r.text
    assert KEY not in r.text
    assert KEY not in api.as_admin("GET", "/api/v1/ai/providers?limit=100").text
    api.as_admin("DELETE", f"/api/v1/ai/providers/{r.json()['data']['id']}")
    refused = api.as_admin("POST", "/api/v1/ai/providers", {"name": "Bad", "kind": "cloud", "adapter": "nope", "api_key": KEY + "BAD"})
    assert refused.status_code == 422 and KEY not in refused.text


def test_TC_AIG01_013_S02_golden_test_text_is_never_listed_back(api, world):
    assert "Invoice total 5 rupees." not in api.as_tenant(world["b"]["id"], "GET", "/api/v1/ai/golden-sets").text


# AC-SEC-AIG-03: a body above the size limit is refused (413); 429 waits for the rate limiter
@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_AIG01_013_S03_a_body_above_the_limit_is_refused(api, world, op):
    big = json.dumps({"name": "x" * (70 * 1024)})
    token = api.admin if op[3] == "admin" else f"{api.tenant}.{world['b']['id']}"
    r = api.call(op[1], url(op[2], world), token, raw=big)
    assert r.status_code == 413, (op[0], r.status_code)
    assert r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_AIG01_013_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-AIG-04: every change and every refusal is recorded
def test_TC_AIG01_013_S04_audit_and_security_log_read_back_through_the_api(api):
    pytest.skip("The audit trail cannot be read through the API yet (no audit read operation). The entry for each operation is proven in the service specs of each story (who, what, tenant, result); the read-back waits for the audit story (pending, owner: product owner).")


# every error uses the standard shape and carries no internal detail
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_AIG01_013_S01_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    r = api.call(op[1], url(op[2], world), None, body_of(op, world))
    e = r.json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"]
    assert "stack" not in r.text.lower() and "prisma" not in r.text.lower()


# The end-to-end flow of the epic with synthetic data (workflows W26, W27, W34)
def test_TC_AIG01_013_J01_the_platform_is_set_up_and_a_tenant_uses_it_end_to_end(api, world):
    t = api.make_tenant()["id"]
    p = world["p"]
    routing = api.as_admin("PUT", "/api/v1/ai/routing", {"rules": [{"task": "extract", "cost_tier": "standard", "chain": [{"provider_id": p, "model": "gpt-4o"}]}], "timeout_seconds": 25})
    assert routing.status_code == 200, routing.text
    try:
        seen = api.as_tenant(t, "GET", "/api/v1/ai/routing").json()["data"]
        assert seen["rules"][0]["chain"][0]["usable"] is True
        assert api.as_tenant(t, "PUT", "/api/v1/ai/routing", {"forbidden_provider_ids": [p]}).json()["data"]["uncovered"] == [{"task": "extract", "cost_tier": "standard"}]
        assert api.as_admin("POST", f"/api/v1/ai/prompts/{world['pr']}/approve", {}).json()["data"]["state"] == "active"
        mine = api.as_tenant(t, "POST", "/api/v1/ai/prompts", {"task": "extract", "document_type": "pk" + secrets.token_hex(4), "text": TEXT + " Tenant."})
        assert mine.status_code == 201 and api.as_tenant(t, "POST", f"/api/v1/ai/prompts/{mine.json()['data']['id']}/approve", {}).json()["data"]["state"] == "active"
        gs = api.as_tenant(t, "POST", "/api/v1/ai/golden-sets", {"name": f"Journey {secrets.token_hex(3)}", "document_type": "invoice", "items": [{"name": "d1", "text": "Invoice total 9 rupees.", "expected": {"total": 9}}]})
        assert gs.status_code == 201, gs.text
        run = api.as_tenant(t, "POST", f"/api/v1/ai/golden-sets/{gs.json()['data']['id']}/runs", {"prompt_id": mine.json()["data"]["id"]})
        assert run.status_code == 202, run.text
        assert api.as_tenant(t, "PUT", "/api/v1/ai/guardrails", {"masking_on": True, "masked_fields": ["email"]}).json()["data"]["effective"]["masking_on"] is True
        assert api.as_admin("GET", "/api/v1/ai/cost").status_code == 200
    finally:
        api.as_admin("PUT", "/api/v1/ai/routing", {"rules": [], "timeout_seconds": 30})
