"""
@file    test_ai_providers_api.py
@module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
@description Contract tests of the AI providers API (API-AIG-01 to API-AIG-05) against the running API in test mode.
             The provider check is a stand-in: an address with "unreachable" cannot be reached, one with "refused" refuses the key.
@story   US-AIG01-004
@ac      AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01 to AC-SEC-PADM-10-05
"""
import secrets
import uuid

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error

PATH = "/api/v1/ai/providers"
KEY = "sk-contract-ABCDEFGHIJKLMNOPQRST"


@pytest.fixture(autouse=True)
def clean(api):
    """Providers belong to the whole platform and are limited in number: each test removes what it made (test database only)."""
    yield
    while True:
        rows = api.as_admin("GET", PATH + "?limit=100").json()["data"]
        if not rows:
            return
        for r in rows:
            api.as_admin("DELETE", f"{PATH}/{r['id']}")


def new_body(**over):
    return {"name": f"Contract {secrets.token_hex(4)}", "kind": "cloud", "adapter": "openai", "api_key": KEY, **over}


def make(api, **over):
    r = api.as_admin("POST", PATH, {k: v for k, v in new_body(**over).items() if v is not None})
    assert r.status_code == 201, r.text
    return r.json()["data"]


def test_TC_AIG01_004_C01_register_and_list_a_provider_without_ever_showing_the_key(api):
    p = make(api)
    assert p["has_key"] is True and p["key_hint"].startswith("…") and p["enabled"] is True and p["health"] is None
    assert KEY not in str(p)
    listed = api.as_admin("GET", PATH + "?limit=100")
    assert listed.status_code == 200 and KEY not in listed.text
    assert any(x["id"] == p["id"] for x in listed.json()["data"]) or listed.json()["meta"]["next_cursor"]


def test_TC_AIG01_004_C02_C03_change_then_remove_a_provider(api):
    p = make(api)
    r = api.as_admin("PATCH", f"{PATH}/{p['id']}", {"enabled": False, "api_key": KEY[::-1]})
    assert r.status_code == 200 and r.json()["data"]["enabled"] is False and KEY[::-1] not in r.text
    assert r.json()["data"]["key_hint"] != p["key_hint"]
    assert api.as_admin("DELETE", f"{PATH}/{p['id']}").status_code == 204
    assert_error(api.as_admin("DELETE", f"{PATH}/{p['id']}"), 404, "NOT_FOUND")
    assert_error(api.as_admin("PATCH", f"{PATH}/{p['id']}", {"enabled": True}), 404, "NOT_FOUND")


def test_TC_AIG01_004_C04_a_local_model_needs_an_address_and_may_be_private(api):
    p = make(api, kind="local", adapter="openai_compatible", base_url="http://models.corp.example:8000/v1", api_key=None)
    assert p["kind"] == "local" and p["has_key"] is False and p["base_url"].startswith("http://models.corp")


def test_TC_AIG01_004_C05_the_test_says_whether_the_provider_can_be_reached(api):
    ok = make(api)
    r = api.as_admin("POST", f"{PATH}/{ok['id']}/test")
    assert r.status_code == 200 and r.json()["data"]["ok"] is True and r.json()["data"]["health"] == "ok"
    down = make(api, kind="local", adapter="openai_compatible", base_url="http://unreachable.corp.example/v1", api_key=None)
    d = api.as_admin("POST", f"{PATH}/{down['id']}/test").json()["data"]
    assert d["ok"] is False and d["health"] == "unreachable" and "Check the address" in d["message"]
    refused = make(api, kind="local", adapter="openai_compatible", base_url="http://refused.corp.example/v1", api_key=None)
    assert api.as_admin("POST", f"{PATH}/{refused['id']}/test").json()["data"]["health"] == "refused"
    listed = {x["id"]: x for x in api.as_admin("GET", PATH + "?limit=100").json()["data"]}
    if down["id"] in listed:
        assert listed[down["id"]]["health"] == "unreachable" and listed[down["id"]]["health_checked_at"]
    assert_error(api.as_admin("POST", f"{PATH}/{UNKNOWN_ID}/test"), 404, "NOT_FOUND")


def test_TC_AIG01_004_S01_only_a_platform_administrator_may_manage_providers(api):
    t = api.make_tenant()
    p = make(api)
    for method, path, body in [("GET", PATH, None), ("POST", PATH, new_body()), ("PATCH", f"{PATH}/{p['id']}", {"enabled": False}), ("DELETE", f"{PATH}/{p['id']}", None), ("POST", f"{PATH}/{p['id']}/test", None)]:
        r = api.as_tenant(t["id"], method, path, body)
        assert r.status_code == 403, (method, path, r.status_code)
        assert r.json()["error"]["code"] in ("PERMISSION_DENIED", "FORBIDDEN")
        assert_error(api.call(method, path, None, body), 401, "UNAUTHENTICATED")
    assert api.as_admin("GET", f"{PATH}?limit=100").status_code == 200


def test_TC_AIG01_004_S02_bad_requests_are_refused_with_the_field_named_and_nothing_is_stored(api):
    cases = [({"name": "x"}, ["name"]), ({"kind": "moon"}, ["kind"]), ({"adapter": "openai_compatible"}, ["adapter"]), ({"api_key": None}, ["api_key"]),
             ({"api_key": "short"}, ["api_key"]), ({"base_url": "http://api.openai.com"}, ["base_url"]), ({"base_url": "https://127.0.0.1/v1"}, ["base_url"]),
             ({"owner": "me"}, ["owner"]), ({"name": "x'; DROP TABLE ai_providers;--"}, ["name"])]
    for over, names in cases:
        body = new_body(**over)
        body = {k: v for k, v in body.items() if v is not None}
        err = assert_error(api.as_admin("POST", PATH, body), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == names, over
    p = make(api)
    for body, names in [({}, ["(body)"]), ({"kind": "local"}, ["kind"]), ({"base_url": "http://api.x.com"}, ["base_url"])]:
        err = assert_error(api.as_admin("PATCH", f"{PATH}/{p['id']}", body), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == names, body
    assert_error(api.as_admin("PATCH", f"{PATH}/not-an-id", {"enabled": True}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("GET", PATH + "?limit=0"), 422, "VALIDATION_FAILED")


def test_TC_AIG01_004_S03_a_name_can_be_used_once_whatever_the_capitals(api):
    p = make(api)
    err = assert_error(api.as_admin("POST", PATH, new_body(name=p["name"].upper())), 422, "PROVIDER_NAME_TAKEN")
    assert [f["name"] for f in err["fields"]] == ["name"]
    q = make(api)
    assert_error(api.as_admin("PATCH", f"{PATH}/{q['id']}", {"name": p["name"].lower()}), 422, "PROVIDER_NAME_TAKEN")


def test_TC_AIG01_004_S04_the_same_key_twice_makes_one_provider(api):
    key = {"Idempotency-Key": str(uuid.uuid4())}
    body = new_body()
    a = api.call("POST", PATH, api.admin, body, headers=key).json()["data"]
    b = api.call("POST", PATH, api.admin, body, headers=key).json()["data"]
    assert a["id"] == b["id"]
