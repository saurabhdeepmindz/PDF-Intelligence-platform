"""
@file    test_golden_sets_api.py
@module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
@description Contract tests of golden sets and evaluation runs (API-AIG-12, API-AIG-13, API-AIG-14) against the running API in test mode.
             A golden set belongs to the platform or to one tenant; a run is asked for (202) and finished later by the AI gateway.
@story   US-AIG01-011
@ac      AC-AIG-17, AC-AIG-19, AC-SEC-AIG-01 to AC-SEC-AIG-04
"""
import secrets

import pytest

from test_tenants_api import assert_error

SETS = "/api/v1/ai/golden-sets"
PROVIDERS = "/api/v1/ai/providers"
PROMPTS = "/api/v1/ai/prompts"
KEY = "sk-contract-ABCDEFGHIJKLMNOPQRST"
TEXT = "Extract the invoice number and the total amount from the document."
MISSING = "00000000-0000-4000-8d00-0000000000ff"


@pytest.fixture(autouse=True)
def clean(api):
    """Providers are platform-wide: each test starts and ends with none (test database only). Golden sets use unique names."""
    def wipe():
        while True:
            rows = api.as_admin("GET", PROVIDERS + "?limit=100").json()["data"]
            if not rows:
                return
            for r in rows:
                api.as_admin("DELETE", f"{PROVIDERS}/{r['id']}")
    wipe()
    yield
    wipe()


def body(name=None, items=None):
    return {"name": name or f"Set {secrets.token_hex(4)}", "document_type": "invoice",
            "items": items or [{"name": "doc-1", "text": "Invoice 42 total 100 rupees.", "expected": {"number": "42", "total": 100}}]}


def provider(api, **over):
    r = api.as_admin("POST", PROVIDERS, {"name": f"Gold {secrets.token_hex(4)}", "kind": "cloud", "adapter": "openai", "api_key": KEY, **over})
    assert r.status_code == 201, r.text
    return r.json()["data"]["id"]


def test_TC_AIG01_011_C01_a_golden_set_is_created_and_listed_without_its_test_text(api):
    r = api.as_admin("POST", SETS, body())
    assert r.status_code == 201, r.text
    d = r.json()["data"]
    assert d["scope"] == "platform" and d["item_count"] == 1 and d["item_names"] == ["doc-1"] and d["last_run"] is None
    listed = api.as_admin("GET", SETS + "?limit=100")
    assert listed.status_code == 200 and d["id"] in [s["id"] for s in listed.json()["data"]]
    assert "Invoice 42" not in listed.text


def test_TC_AIG01_011_C02_a_tenant_keeps_its_own_sets_apart_from_the_platform_and_other_tenants(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    mine = api.as_tenant(t, "POST", SETS, body())
    assert mine.status_code == 201 and mine.json()["data"]["scope"] == "tenant"
    assert [s["id"] for s in api.as_tenant(t, "GET", SETS).json()["data"]] == [mine.json()["data"]["id"]]
    assert api.as_tenant(other, "GET", SETS).json()["data"] == []
    plat = api.as_admin("POST", SETS, body()).json()["data"]["id"]
    assert plat not in [s["id"] for s in api.as_tenant(t, "GET", SETS).json()["data"]]


def test_TC_AIG01_011_C03_a_run_is_asked_for_and_accepted_once_at_a_time(api):
    s = api.as_admin("POST", SETS, body()).json()["data"]["id"]
    p = provider(api)
    r = api.as_admin("POST", f"{SETS}/{s}/runs", {"provider_id": p, "model": "gpt-4o"})
    assert r.status_code == 202, r.text
    d = r.json()["data"]
    assert d["state"] == "queued" and d["golden_set_id"] == s and d["model"] == "gpt-4o"
    assert_error(api.as_admin("POST", f"{SETS}/{s}/runs", {"provider_id": p, "model": "gpt-4o"}), 422, "RUN_IN_PROGRESS")


def test_TC_AIG01_011_C04_a_run_can_use_a_prompt_version(api):
    s = api.as_admin("POST", SETS, body()).json()["data"]["id"]
    doc = "t" + secrets.token_hex(5)
    pr = api.as_admin("POST", PROMPTS, {"task": "extract", "document_type": doc, "text": TEXT}).json()["data"]["id"]
    r = api.as_admin("POST", f"{SETS}/{s}/runs", {"prompt_id": pr})
    assert r.status_code == 202 and r.json()["data"]["prompt_id"] == pr


def test_TC_AIG01_011_S01_sign_in_is_needed_and_only_the_owner_finds_a_set(api):
    assert_error(api.call("GET", SETS, None), 401, "UNAUTHENTICATED")
    assert_error(api.call("POST", SETS, None, body()), 401, "UNAUTHENTICATED")
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    mine = api.as_tenant(t, "POST", SETS, body()).json()["data"]["id"]
    p = provider(api)
    assert_error(api.as_tenant(other, "POST", f"{SETS}/{mine}/runs", {"provider_id": p, "model": "m-1"}), 404, "NOT_FOUND")
    assert_error(api.as_admin("POST", f"{SETS}/{mine}/runs", {"provider_id": p, "model": "m-1"}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "POST", f"{SETS}/{MISSING}/runs", {"provider_id": p, "model": "m-1"}), 404, "NOT_FOUND")


def test_TC_AIG01_011_S02_wrong_bodies_are_refused_with_the_field_name(api):
    def names(r):
        assert_error(r, 422, "VALIDATION_FAILED")
        return sorted(f["name"] for f in r.json()["error"]["fields"])
    assert names(api.as_admin("POST", SETS, {**body(), "extra": 1})) == ["extra"]
    assert names(api.as_admin("POST", SETS, body(items=[{"name": "x", "text": "x", "expected": {"a": 1}}]))) == ["items[0].text"]
    assert names(api.as_admin("POST", SETS, {**body(), "items": []})) == ["items"]
    assert names(api.as_admin("GET", SETS + "?limit=0")) == ["limit"]
    s = api.as_admin("POST", SETS, body()).json()["data"]["id"]
    assert names(api.as_admin("POST", f"{SETS}/{s}/runs", {})) == ["(body)"]
    assert names(api.as_admin("POST", f"{SETS}/{s}/runs", {"model": "gpt-4o"})) == ["provider_id"]
    assert names(api.as_admin("POST", f"{SETS}/{s}/runs", {"provider_id": MISSING.replace("8d00", "9000"), "model": "m-1"})) == ["provider_id"]
    assert names(api.as_admin("POST", f"{SETS}/not-an-id/runs", {"model": "m-1", "provider_id": MISSING})) == ["golden_set_id"]


def test_TC_AIG01_011_S03_a_name_is_used_once_per_owner_and_a_repeat_with_the_same_key_is_one_write(api):
    name = f"Once {secrets.token_hex(4)}"
    assert api.as_admin("POST", SETS, body(name)).status_code == 201
    assert_error(api.as_admin("POST", SETS, body(name.lower())), 422, "GOLDEN_NAME_TAKEN")
    key = {"Idempotency-Key": secrets.token_hex(8)}
    b1 = api.as_admin("POST", SETS, body(), headers=key)
    b2 = api.as_admin("POST", SETS, body(), headers=key)
    assert b1.status_code == b2.status_code == 201 and b1.json()["data"]["id"] == b2.json()["data"]["id"]


def test_TC_AIG01_011_S04_a_tenant_set_to_private_models_only_cannot_run_a_cloud_provider(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "PATCH", "/api/v1/tenants/current", {"ai_private_models_only": True})
    s = api.as_tenant(t, "POST", SETS, body()).json()["data"]["id"]
    assert_error(api.as_tenant(t, "POST", f"{SETS}/{s}/runs", {"provider_id": provider(api), "model": "gpt-4o"}), 422, "PRIVATE_MODELS_ONLY")
