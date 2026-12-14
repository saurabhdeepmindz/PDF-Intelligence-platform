"""
@file    test_region_api.py
@module  EPIC-TEN-01 Tenant management, isolation and regions
@description Contract tests of the data region API (API-TEN-11) against the running API in test mode.
@story   US-TEN01-010
@ac      AC-TEN-17, AC-TEN-18, AC-TEN-19, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
"""
import secrets

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error


def path(tenant_id):
    return f"/api/v1/tenants/{tenant_id}/region"


def get_region(api, tenant_id):
    return api.as_admin("GET", f"/api/v1/tenants/{tenant_id}").json()["data"]["region"]


def test_TC_TEN01_010_C11_pin_a_tenant_being_set_up_and_see_where_its_data_sits(api):
    t = api.make_tenant()
    r = api.as_admin("PUT", path(t["id"]), {"region": "in-hyderabad"})
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert d["region"] == "in-hyderabad"
    res = d["residency"]
    assert res["storage"] == res["processing"] == res["ai_services"] == "in-hyderabad" and res["on_premise"] is False
    assert get_region(api, t["id"]) == "in-hyderabad"
    assert api.as_admin("PUT", path(t["id"]), {"region": "in-hyderabad"}).status_code == 200


def test_TC_TEN01_010_C11_on_premise_is_a_place_of_its_own(api):
    t = api.make_tenant()
    d = api.as_admin("PUT", path(t["id"]), {"region": "on-premise"}).json()["data"]
    assert d["residency"]["on_premise"] is True and "premises" in d["residency"]["storage"]


def test_TC_TEN01_010_S03_unavailable_and_hostile_values_are_refused(api):
    t = api.make_tenant()
    before = get_region(api, t["id"])
    for body, field in [({"region": "eu-frankfurt"}, "region"), ({"region": "x'; DROP TABLE tenants;--"}, "region"),
                        ({}, "region"), ({"region": "in-mumbai", "isolation_tier": "shared"}, "isolation_tier")]:
        err = assert_error(api.as_admin("PUT", path(t["id"]), body), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == [field], body
    assert_error(api.as_admin("PUT", path("not-an-id"), {"region": "in-mumbai"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PUT", path(UNKNOWN_ID), {"region": "in-hyderabad"}), 404, "NOT_FOUND")
    assert get_region(api, t["id"]) == before


def test_TC_TEN01_010_C11_a_tenant_in_use_keeps_its_region_until_a_planned_move_exists(api):
    t = api.make_tenant()
    before = get_region(api, t["id"])
    assert api.as_admin("POST", f"/api/v1/tenants/{t['id']}/suspend").status_code == 200
    assert_error(api.as_admin("PUT", path(t["id"]), {"region": "on-premise"}), 422, "REGION_MOVE_NOT_ALLOWED")
    assert get_region(api, t["id"]) == before


def test_TC_TEN01_010_S01_only_a_platform_administrator_may_set_a_region(api):
    t = api.make_tenant()
    assert_error(api.call("PUT", path(t["id"]), None, {"region": "on-premise"}), 401, "UNAUTHENTICATED")
    assert_error(api.as_tenant(t["id"], "PUT", path(t["id"]), {"region": "on-premise"}), 403, "PERMISSION_DENIED")


def test_TC_TEN01_010_S05_the_same_idempotency_key_changes_the_region_once(api):
    t = api.make_tenant()
    h = {"Idempotency-Key": secrets.token_hex(8)}
    a = api.as_admin("PUT", path(t["id"]), {"region": "in-hyderabad"}, h)
    b = api.as_admin("PUT", path(t["id"]), {"region": "in-hyderabad"}, h)
    assert a.status_code == b.status_code == 200 and a.json() == b.json()


def test_TC_TEN01_010_C11_rate_limit_answers_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet (pending, same owner as TC-TEN01-004-C01..C08 429).")
