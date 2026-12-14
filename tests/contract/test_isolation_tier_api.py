"""
@file    test_isolation_tier_api.py
@module  EPIC-TEN-01 Tenant management, isolation and regions
@description Contract tests of the isolation tier API (API-TEN-12) against the running API in test mode.
@story   US-TEN01-008
@ac      AC-TEN-12, AC-SEC-PADM-06-01, AC-SEC-PADM-06-03, AC-SEC-PADM-06-05
"""
import secrets

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error


def path(tenant_id):
    return f"/api/v1/tenants/{tenant_id}/isolation-tier"


def test_TC_TEN01_008_C12_set_the_tier_of_a_tenant_being_set_up(api):
    t = api.make_tenant()
    assert t["isolation_tier"] == "shared"
    r = api.as_admin("PUT", path(t["id"]), {"isolation_tier": "dedicated_db"})
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert d["isolation_tier"] == "dedicated_db" and "own database" in d["isolation_tier_description"]
    assert api.as_admin("GET", f"/api/v1/tenants/{t['id']}").json()["data"]["isolation_tier"] == "dedicated_db"
    # the same tier again is not a change
    assert api.as_admin("PUT", path(t["id"]), {"isolation_tier": "dedicated_db"}).status_code == 200


def test_TC_TEN01_008_S03_wrong_unavailable_and_hostile_values_are_refused(api):
    t = api.make_tenant()
    for body, field in [({"isolation_tier": "dedicated_deployment"}, "isolation_tier"), ({"isolation_tier": "cloud"}, "isolation_tier"),
                        ({"isolation_tier": "x'; DROP TABLE tenants;--"}, "isolation_tier"), ({}, "isolation_tier"), ({"isolation_tier": "shared", "region": "x"}, "region")]:
        err = assert_error(api.as_admin("PUT", path(t["id"]), body), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == [field], body
    assert_error(api.as_admin("PUT", path("not-an-id"), {"isolation_tier": "shared"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PUT", path(UNKNOWN_ID), {"isolation_tier": "dedicated_db"}), 404, "NOT_FOUND")
    assert api.as_admin("GET", f"/api/v1/tenants/{t['id']}").json()["data"]["isolation_tier"] == "shared"


def test_TC_TEN01_008_C12_a_tenant_in_use_keeps_its_tier_until_a_planned_move_exists(api):
    t = api.make_tenant()
    assert api.as_admin("POST", f"/api/v1/tenants/{t['id']}/suspend").status_code == 200
    assert_error(api.as_admin("PUT", path(t["id"]), {"isolation_tier": "dedicated_db"}), 422, "TIER_MOVE_NOT_ALLOWED")
    assert api.as_admin("GET", f"/api/v1/tenants/{t['id']}").json()["data"]["isolation_tier"] == "shared"


def test_TC_TEN01_008_S01_only_a_platform_administrator_may_set_a_tier(api):
    t = api.make_tenant()
    assert_error(api.call("PUT", path(t["id"]), None, {"isolation_tier": "dedicated_db"}), 401, "UNAUTHENTICATED")
    assert_error(api.as_tenant(t["id"], "PUT", path(t["id"]), {"isolation_tier": "dedicated_db"}), 403, "PERMISSION_DENIED")
    assert api.as_admin("GET", f"/api/v1/tenants/{t['id']}").json()["data"]["isolation_tier"] == "shared"


def test_TC_TEN01_008_S05_the_same_idempotency_key_changes_the_tier_once(api):
    t = api.make_tenant()
    h = {"Idempotency-Key": secrets.token_hex(8)}
    a = api.as_admin("PUT", path(t["id"]), {"isolation_tier": "dedicated_db"}, h)
    b = api.as_admin("PUT", path(t["id"]), {"isolation_tier": "dedicated_db"}, h)
    assert a.status_code == b.status_code == 200 and a.json() == b.json()


def test_TC_TEN01_008_C12_rate_limit_answers_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet (pending, same owner as TC-TEN01-004-C01..C08 429).")
