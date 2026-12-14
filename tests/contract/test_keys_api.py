"""
@file    test_keys_api.py
@module  EPIC-TEN-01 Tenant management, isolation and regions
@description Contract tests of the tenant keys API (API-TEN-13) against the running API in test mode.
@story   US-TEN01-009
@ac      AC-TEN-15, AC-TEN-16, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
"""
import base64
import secrets

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error

DATA_KEY = base64.b64encode(bytes([7]) * 32).decode()
DATA_KEY_2 = base64.b64encode(bytes([3]) * 32).decode()
PROVIDER_KEY = "sk-live-ABCDEFGHIJKLMNOPQRSTUV"


def path(tenant_id):
    return f"/api/v1/tenants/{tenant_id}/encryption-keys"


def test_TC_TEN01_009_C13_set_a_data_key_and_see_only_a_masked_reference(api):
    t = api.make_tenant()
    r = api.as_admin("PUT", path(t["id"]), {"purpose": "data", "action": "set", "key": DATA_KEY})
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert d["origin"] == "customer" and d["status"] == "set" and d["key_ref_masked"].startswith("****")
    assert DATA_KEY not in r.text


def test_TC_TEN01_009_C13_rotate_then_withdraw_states_the_impact(api):
    t = api.make_tenant()
    api.as_admin("PUT", path(t["id"]), {"purpose": "data", "action": "set", "key": DATA_KEY})
    r = api.as_admin("PUT", path(t["id"]), {"purpose": "data", "action": "set", "key": DATA_KEY_2})
    assert r.json()["data"]["status"] == "rotated" and DATA_KEY_2 not in r.text
    w = api.as_admin("PUT", path(t["id"]), {"purpose": "data", "action": "withdraw"})
    assert w.status_code == 200 and w.json()["data"]["status"] == "withdrawn" and w.json()["data"]["impact"]
    assert_error(api.as_admin("PUT", path(t["id"]), {"purpose": "data", "action": "withdraw"}), 404, "NOT_FOUND")


def test_TC_TEN01_009_C13_provider_key_per_provider(api):
    t = api.make_tenant()
    r = api.as_admin("PUT", path(t["id"]), {"purpose": "provider", "provider": "openai", "action": "set", "key": PROVIDER_KEY})
    assert r.status_code == 200 and r.json()["data"]["provider"] == "openai" and PROVIDER_KEY not in r.text


def test_TC_TEN01_009_S03_bad_keys_and_hostile_values_are_refused_without_echoing_the_key(api):
    t = api.make_tenant()
    for body, field in [({"purpose": "data", "action": "set", "key": "SECRETSECRETSECRETSECRET"}, "key"),
                        ({"purpose": "data", "action": "set"}, "key"),
                        ({"purpose": "provider", "action": "set", "key": PROVIDER_KEY}, "provider"),
                        ({"purpose": "data", "action": "withdraw", "key": DATA_KEY}, "key"),
                        ({"purpose": "other", "action": "set", "key": DATA_KEY}, "purpose"),
                        ({"purpose": "data", "action": "x'; DROP TABLE tenants;--"}, "action")]:
        r = api.as_admin("PUT", path(t["id"]), body)
        err = assert_error(r, 422, "VALIDATION_FAILED")
        assert field in [f["name"] for f in err["fields"]], body
        assert "SECRETSECRET" not in r.text and DATA_KEY not in r.text
    assert_error(api.as_admin("PUT", path("not-an-id"), {"purpose": "data", "action": "set", "key": DATA_KEY}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PUT", path(UNKNOWN_ID), {"purpose": "data", "action": "set", "key": DATA_KEY}), 404, "NOT_FOUND")


def test_TC_TEN01_009_S01_only_a_platform_administrator_may_set_keys(api):
    t = api.make_tenant()
    body = {"purpose": "data", "action": "set", "key": DATA_KEY}
    assert_error(api.call("PUT", path(t["id"]), None, body), 401, "UNAUTHENTICATED")
    assert_error(api.as_tenant(t["id"], "PUT", path(t["id"]), body), 403, "PERMISSION_DENIED")


def test_TC_TEN01_009_S05_the_same_idempotency_key_stores_once(api):
    t = api.make_tenant()
    h = {"Idempotency-Key": secrets.token_hex(8)}
    body = {"purpose": "data", "action": "set", "key": DATA_KEY}
    a = api.as_admin("PUT", path(t["id"]), body, h)
    b = api.as_admin("PUT", path(t["id"]), body, h)
    assert a.status_code == b.status_code == 200 and a.json() == b.json()


def test_TC_TEN01_009_C13_rate_limit_answers_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet (pending, same owner as TC-TEN01-004-C01..C08 429).")
