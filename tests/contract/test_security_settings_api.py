"""
@file    test_security_settings_api.py
@module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
@description Contract tests of the sign-in settings and the current user (API-ACC-15, API-ACC-16, API-ACC-18) against the running API in test mode.
@story   US-IDN01-008
@ac      AC-SEC-PADM-08-01 to AC-SEC-PADM-08-07, AC-SEC-TADM-08-01 to AC-SEC-TADM-08-07
"""
import pytest

from test_tenants_api import assert_error

SETTINGS = "/api/v1/access/security-settings"
ME = "/api/v1/access/me"
ON = {"sso_method": "oidc", "issuer": "https://idp.example.org", "audience": "pdf-platform", "jwks_uri": "https://idp.example.org/keys"}


def test_TC_IDN01_008_C01_me_shows_the_caller(api):
    t = api.make_tenant()
    d = api.as_tenant(t["id"], "GET", ME).json()["data"]
    assert d["tenant_id"] == t["id"] and d["role"] == "A4" and [r["name"] for r in d["roles"]] == ["Tenant Admin"] and len(d["rights"]) == 15
    a = api.as_admin("GET", ME).json()["data"]
    assert a["tenant_id"] is None and a["role"] == "A3" and a["roles"] == []
    assert_error(api.call("GET", ME, None), 401, "UNAUTHENTICATED")


def test_TC_IDN01_008_C02_C03_settings_default_then_changed_and_read_back(api):
    t = api.make_tenant()
    assert api.as_tenant(t["id"], "GET", SETTINGS).json()["data"] == {"sso_method": "none", "issuer": None, "audience": None, "jwks_uri": None, "access_token_minutes": 15, "session_max_hours": 8, "allowed_networks": []}
    r = api.as_tenant(t["id"], "PUT", SETTINGS, ON)
    assert r.status_code == 200, r.text
    r2 = api.as_tenant(t["id"], "PUT", SETTINGS, {"session_max_hours": 4})
    assert r2.json()["data"]["session_max_hours"] == 4 and r2.json()["data"]["sso_method"] == "oidc"
    assert api.as_tenant(t["id"], "GET", SETTINGS).json()["data"] == r2.json()["data"]


def test_TC_IDN01_008_S02_each_tenant_has_its_own_settings(api):
    a, b = api.make_tenant(), api.make_tenant()
    api.as_tenant(a["id"], "PUT", SETTINGS, ON)
    assert api.as_tenant(b["id"], "GET", SETTINGS).json()["data"]["sso_method"] == "none"


def test_TC_IDN01_008_S03_S06_bad_or_unsafe_settings_are_refused_and_nothing_is_stored(api):
    t = api.make_tenant()
    cases = [({"sso_method": "oidc"}, ["issuer", "audience", "jwks_uri"]), ({**ON, "jwks_uri": "https://127.0.0.1/keys"}, ["jwks_uri"]),
             ({**ON, "issuer": "http://idp.example.org"}, ["issuer"]), ({**ON, "jwks_uri": "https://localhost/keys"}, ["jwks_uri"]),
             ({"sso_method": "saml"}, ["sso_method"]), ({"access_token_minutes": 500}, ["access_token_minutes"]), ({"admin": True}, ["admin"]),
             ({"audience": "x'; DROP TABLE security_settings;--"}, ["audience"]), ({}, ["(body)"])]
    for body, names in cases:
        err = assert_error(api.as_tenant(t["id"], "PUT", SETTINGS, body), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == names, body
    assert api.as_tenant(t["id"], "GET", SETTINGS).json()["data"]["sso_method"] == "none"


def test_TC_IDN01_008_S01_platform_admin_and_no_session_are_refused(api):
    assert_error(api.call("GET", SETTINGS, None), 401, "UNAUTHENTICATED")
    assert_error(api.call("PUT", SETTINGS, None, ON), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", SETTINGS), 403, "PERMISSION_DENIED")


def test_TC_IDN01_008_S05_the_same_change_sent_twice_has_one_effect(api):
    t = api.make_tenant()
    h = {"Idempotency-Key": "set-1"}
    first = api.as_tenant(t["id"], "PUT", SETTINGS, ON, headers=h)
    second = api.as_tenant(t["id"], "PUT", SETTINGS, {"session_max_hours": 2}, headers=h)
    assert first.status_code == second.status_code == 200 and first.json() == second.json()


LOCAL = ["127.0.0.1", "::1"]
ELSEWHERE = ["203.0.113.0/24"]


def test_TC_IDN01_014_C01_a_list_that_includes_the_callers_address_keeps_working(api):
    t = api.make_tenant()
    r = api.as_tenant(t["id"], "PUT", SETTINGS, {"allowed_networks": LOCAL})
    assert r.status_code == 200, r.text
    assert r.json()["data"]["allowed_networks"] == LOCAL
    assert api.as_tenant(t["id"], "GET", SETTINGS).json()["data"]["allowed_networks"] == LOCAL


def test_TC_IDN01_014_S01_saving_a_list_that_blocks_the_caller_is_warned_first_then_blocks_them(api):
    t = api.make_tenant()
    err = assert_error(api.as_tenant(t["id"], "PUT", SETTINGS, {"allowed_networks": ELSEWHERE}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["allowed_networks"]
    assert api.as_tenant(t["id"], "GET", SETTINGS).json()["data"]["allowed_networks"] == []
    assert api.as_tenant(t["id"], "PUT", SETTINGS, {"allowed_networks": ELSEWHERE, "confirm_lockout": True}).status_code == 200
    # the sign-in proof is valid, but the address is not allowed: every tenant call is refused
    assert_error(api.as_tenant(t["id"], "GET", SETTINGS), 403, "NETWORK_NOT_ALLOWED")
    assert_error(api.as_tenant(t["id"], "GET", "/api/v1/access/roles"), 403, "NETWORK_NOT_ALLOWED")
    # another tenant and the platform administrator are not affected
    other = api.make_tenant()
    assert api.as_tenant(other["id"], "GET", SETTINGS).status_code == 200
    assert api.as_admin("GET", f"/api/v1/tenants/{t['id']}").status_code == 200


def test_TC_IDN01_014_S03_bad_networks_are_refused(api):
    t = api.make_tenant()
    for bad in (["not a network"], ["10.0.0.1/8"], ["1.2.3.4/33"], "10.0.0.0/8", [f"10.0.{i}.0/24" for i in range(51)], ["x'; DROP TABLE security_settings;--"]):
        err = assert_error(api.as_tenant(t["id"], "PUT", SETTINGS, {"allowed_networks": bad, "confirm_lockout": True}), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == ["allowed_networks"], bad
    assert api.as_tenant(t["id"], "GET", SETTINGS).json()["data"]["allowed_networks"] == []


def test_TC_IDN01_008_C04_rate_limit_answers_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet (pending, same owner as the other 429 tests).")
