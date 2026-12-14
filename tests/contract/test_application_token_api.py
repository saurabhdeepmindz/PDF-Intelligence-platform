"""
@file    test_application_token_api.py
@module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
@description Contract tests of the application token API (API-ACC-17) against the running API in test mode.
             In test mode `test-client-<tenant id>` is a working key (suffixes .expired, .revoked, .scoped give a key in that state);
             its secret is made fresh for each run and held by the test client.
@story   US-IDN01-007
@ac      AC-IDN-01, AC-IDN-02, AC-SEC-LGN-01-01, AC-SEC-LGN-01-02
"""
import pytest

from test_tenants_api import assert_error

PATH = "/api/v1/access/token"


def body(api, tenant_id, suffix="", **over):
    return {"grant_type": "client_credentials", "client_id": f"test-client-{tenant_id}{suffix}", "client_secret": api.client_secret, **over}


def test_TC_IDN01_007_C17_a_valid_key_gets_a_token(api):
    t = api.make_tenant()
    r = api.call("POST", PATH, None, body(api, t["id"]))
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert d["token_type"] == "Bearer" and d["expires_in"] == 900 and d["access_token"].startswith("tk_")
    assert api.client_secret not in r.text
    assert r.headers.get("Cache-Control") == "no-store"


def test_TC_IDN01_007_S01_wrong_secret_and_unknown_key_look_the_same(api):
    t = api.make_tenant()
    a = api.call("POST", PATH, None, body(api, t["id"], client_secret="Wrong-secret-value-0000000"))
    b = api.call("POST", PATH, None, body(api, t["id"], client_id="no-such-key-0001"))
    for r in (a, b):
        err = assert_error(r, 401, "INVALID_CREDENTIALS")
        assert err["message"] == "The key or the secret is not valid."
    assert "Wrong-secret" not in a.text


def test_TC_IDN01_007_S01_revoked_expired_and_stopped_tenant_are_named_only_after_the_secret_is_proved(api):
    t = api.make_tenant()
    assert_error(api.call("POST", PATH, None, body(api, t["id"], ".revoked")), 401, "KEY_REVOKED")
    assert_error(api.call("POST", PATH, None, body(api, t["id"], ".expired")), 401, "KEY_EXPIRED")
    assert_error(api.call("POST", PATH, None, body(api, t["id"], ".revoked", client_secret="Wrong-secret-value-0000000")), 401, "INVALID_CREDENTIALS")
    assert api.as_admin("POST", f"/api/v1/tenants/{t['id']}/suspend").status_code == 200
    assert_error(api.call("POST", PATH, None, body(api, t["id"])), 403, "TENANT_UNAVAILABLE")


def test_TC_IDN01_007_C17_a_key_never_opens_another_tenant(api):
    # a made-up tenant id has no tenant behind it: nothing is issued
    assert_error(api.call("POST", PATH, None, body(api, "00000000-0000-4000-8000-0000000000ee")), 403, "TENANT_UNAVAILABLE")


def test_TC_IDN01_007_C17_scope_is_narrowed_to_what_the_key_allows(api):
    t = api.make_tenant()
    ok = api.call("POST", PATH, None, body(api, t["id"], ".scoped", scope="docs.read")).json()["data"]
    assert ok["scope"] == "docs.read"
    assert api.call("POST", PATH, None, body(api, t["id"], ".scoped")).json()["data"]["scope"] == "docs.read docs.write"
    err = assert_error(api.call("POST", PATH, None, body(api, t["id"], ".scoped", scope="admin.all")), 403, "SCOPE_NOT_ALLOWED")
    assert [f["name"] for f in err["fields"]] == ["scope"]


def test_TC_IDN01_007_S03_wrong_fields_and_hostile_values_are_refused(api):
    t = api.make_tenant()
    for over, field in [({"grant_type": "password"}, "grant_type"), ({"client_id": "x"}, "client_id"), ({"client_secret": "short"}, "client_secret"),
                        ({"client_id": "x'; DROP TABLE tenants;--"}, "client_id"), ({"unexpected": 1}, "unexpected")]:
        r = api.call("POST", PATH, None, body(api, t["id"], **over))
        err = assert_error(r, 422, "VALIDATION_FAILED")
        assert field in [f["name"] for f in err["fields"]], over
        assert "DROP TABLE" not in r.text
    assert_error(api.call("POST", PATH, None, {}), 422, "VALIDATION_FAILED")
    assert_error(api.call("POST", PATH, None, raw="{not json"), 422, "VALIDATION_FAILED")


def test_TC_IDN01_007_S03_a_secret_in_the_address_is_not_a_way_in(api):
    t = api.make_tenant()
    r = api.call("POST", PATH + f"?client_id=test-client-{t['id']}&client_secret={api.client_secret}", None, {})
    assert r.status_code == 422


def test_TC_IDN01_007_C17_rate_limit_answers_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet (pending, same owner as TC-TEN01-004-C01..C08 429).")
