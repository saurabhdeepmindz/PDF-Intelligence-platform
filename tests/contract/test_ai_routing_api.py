"""
@file    test_ai_routing_api.py
@module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
@description Contract tests of model routing and fall-back (API-AIG-06, API-AIG-07) against the running API in test mode.
             The platform administrator owns the rules and the time limit; a tenant administrator owns only the providers it forbids.
@story   US-AIG01-006
@ac      AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01 to AC-SEC-AIG-04
"""
import secrets
import uuid

import pytest

from test_tenants_api import assert_error

ROUTING = "/api/v1/ai/routing"
PROVIDERS = "/api/v1/ai/providers"
KEY = "sk-contract-ABCDEFGHIJKLMNOPQRST"


@pytest.fixture(autouse=True)
def clean(api):
    """Providers and the platform rules belong to the whole platform: each test starts and ends with none (test database only)."""
    def wipe():
        api.as_admin("PUT", ROUTING, {"rules": [], "timeout_seconds": 30})
        while True:
            rows = api.as_admin("GET", PROVIDERS + "?limit=100").json()["data"]
            if not rows:
                return
            for r in rows:
                api.as_admin("DELETE", f"{PROVIDERS}/{r['id']}")
    wipe()
    yield
    wipe()


def provider(api, **over):
    body = {"name": f"Route {secrets.token_hex(4)}", "kind": "cloud", "adapter": "openai", "api_key": KEY, **over}
    r = api.as_admin("POST", PROVIDERS, body)
    assert r.status_code == 201, r.text
    return r.json()["data"]["id"]


def rules(*ids):
    return [{"task": "extract", "cost_tier": "standard", "chain": [{"provider_id": i, "model": "m-1"} for i in ids]}]


def test_TC_AIG01_006_C01_the_platform_administrator_sets_and_reads_the_rules(api):
    a, b = provider(api), provider(api)
    r = api.as_admin("PUT", ROUTING, {"rules": rules(a, b), "timeout_seconds": 20})
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert d["scope"] == "platform" and d["timeout_seconds"] == 20 and [s["provider_id"] for s in d["rules"][0]["chain"]] == [a, b]
    assert api.as_admin("GET", ROUTING).json()["data"] == d
    assert api.as_admin("PUT", ROUTING, {"rules": []}).json()["data"]["rules"] == []


def test_TC_AIG01_006_C02_a_tenant_forbids_a_provider_and_sees_what_it_may_use(api):
    a, b = provider(api), provider(api)
    api.as_admin("PUT", ROUTING, {"rules": rules(a, b)})
    t = api.make_tenant()
    d = api.as_tenant(t["id"], "PUT", ROUTING, {"forbidden_provider_ids": [a]}).json()["data"]
    assert d["scope"] == "tenant" and d["forbidden_provider_ids"] == [a] and d["private_models_only"] is False
    assert [s["usable"] for s in d["rules"][0]["chain"]] == [False, True]
    api.as_tenant(t["id"], "PUT", ROUTING, {"forbidden_provider_ids": [a, b]})
    assert api.as_tenant(t["id"], "GET", ROUTING).json()["data"]["uncovered"] == [{"task": "extract", "cost_tier": "standard"}]
    other = api.make_tenant()
    assert api.as_tenant(other["id"], "GET", ROUTING).json()["data"]["forbidden_provider_ids"] == []


def test_TC_AIG01_006_C03_a_private_only_tenant_sees_cloud_providers_as_not_usable(api):
    a = provider(api)
    api.as_admin("PUT", ROUTING, {"rules": rules(a)})
    t = api.make_tenant()
    api.as_tenant(t["id"], "PATCH", "/api/v1/tenants/current", {"ai_private_models_only": True})
    d = api.as_tenant(t["id"], "GET", ROUTING).json()["data"]
    assert d["private_models_only"] is True and d["rules"][0]["chain"][0]["usable"] is False


def test_TC_AIG01_006_S01_access(api):
    t = api.make_tenant()
    for method in ("GET", "PUT"):
        assert_error(api.call(method, ROUTING, None, {} if method == "PUT" else None), 401, "UNAUTHENTICATED")
        assert_error(api.call(method, ROUTING, "not-a-token", {} if method == "PUT" else None), 401, "UNAUTHENTICATED")
    assert api.as_tenant(t["id"], "GET", ROUTING).status_code == 200


def test_TC_AIG01_006_S02_each_caller_sends_only_its_own_fields_and_providers_must_exist(api):
    a = provider(api)
    t = api.make_tenant()
    ghost = str(uuid.uuid4())
    err = assert_error(api.as_admin("PUT", ROUTING, {"rules": rules(a, ghost)}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["rules[0].chain[1].provider_id"]
    err = assert_error(api.as_tenant(t["id"], "PUT", ROUTING, {"forbidden_provider_ids": [ghost]}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["forbidden_provider_ids"]
    assert "rules" in [f["name"] for f in assert_error(api.as_tenant(t["id"], "PUT", ROUTING, {"rules": rules(a)}), 422, "VALIDATION_FAILED")["fields"]]
    assert "(body).forbidden_provider_ids" in [f["name"] for f in assert_error(api.as_admin("PUT", ROUTING, {"forbidden_provider_ids": []}), 422, "VALIDATION_FAILED")["fields"]]
    for body in ({}, {"timeout_seconds": 1}, {"rules": "x"}, {"rules": [{"task": "dance", "cost_tier": "standard", "chain": []}]}):
        assert_error(api.as_admin("PUT", ROUTING, body), 422, "VALIDATION_FAILED")
    assert api.as_admin("GET", ROUTING).json()["data"]["rules"] == []


def test_TC_AIG01_006_S03_the_same_key_twice_changes_once(api):
    a = provider(api)
    key = {"Idempotency-Key": str(uuid.uuid4())}
    api.call("PUT", ROUTING, api.admin, {"rules": rules(a)}, headers=key)
    api.call("PUT", ROUTING, api.admin, {"rules": []}, headers=key)
    assert len(api.as_admin("GET", ROUTING).json()["data"]["rules"]) == 1
