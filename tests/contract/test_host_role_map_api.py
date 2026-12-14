"""
@file    test_host_role_map_api.py
@module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
@description Contract tests of the host role map (API-ACC-13, API-ACC-14) against the running API in test mode.
@story   US-IDN01-011
@ac      AC-IDN-13, AC-IDN-14, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
"""
import pytest

from test_tenants_api import assert_error

MAP = "/api/v1/access/host-role-map"
REVIEWER, VIEWER, PLATFORM_ADMIN = (f"00000000-0000-4000-8000-00000000010{n}" for n in (3, 5, 1))


def entry(host, *ids):
    return {"host_role": host, "role_ids": list(ids)}


def test_TC_IDN01_011_C01_C02_an_empty_map_is_saved_and_read_back(api):
    t = api.make_tenant()
    assert api.as_tenant(t["id"], "GET", MAP).json() == {"data": {"entries": []}}
    r = api.as_tenant(t["id"], "PUT", MAP, {"entries": [entry("Reader", VIEWER), entry("Editor", REVIEWER, VIEWER)]})
    assert r.status_code == 200, r.text
    got = api.as_tenant(t["id"], "GET", MAP).json()["data"]["entries"]
    assert [e["host_role"] for e in got] == ["Editor", "Reader"]
    assert got[0]["role_ids"] == sorted([REVIEWER, VIEWER])
    # replaced as a whole; an empty list clears the map
    assert api.as_tenant(t["id"], "PUT", MAP, {"entries": []}).json() == {"data": {"entries": []}}


def test_TC_IDN01_011_S02_each_tenant_has_its_own_map(api):
    a, b = api.make_tenant(), api.make_tenant()
    api.as_tenant(a["id"], "PUT", MAP, {"entries": [entry("Editor", VIEWER)]})
    assert api.as_tenant(b["id"], "GET", MAP).json()["data"]["entries"] == []


def test_TC_IDN01_011_S03_bad_bodies_are_refused_and_nothing_is_stored(api):
    t = api.make_tenant()
    bad = [{}, {"entries": "x"}, {"entries": [entry("x'; DROP TABLE roles;--", VIEWER)]}, {"entries": [entry("A")]},
           {"entries": [entry("Editor", VIEWER), entry("EDITOR", VIEWER)]}, {"entries": [], "extra": 1},
           {"entries": [entry("Editor", "not-an-id")]}, {"entries": [{"host_role": "A", "role_ids": [VIEWER], "admin": True}]}]
    for body in bad:
        err = assert_error(api.as_tenant(t["id"], "PUT", MAP, body), 422, "VALIDATION_FAILED")
        assert err["fields"], body
    assert api.as_tenant(t["id"], "GET", MAP).json()["data"]["entries"] == []


def test_TC_IDN01_011_S04_a_platform_role_or_a_missing_role_cannot_be_mapped(api):
    t = api.make_tenant()
    for rid in (PLATFORM_ADMIN, "00000000-0000-4000-8000-0000000009ff"):
        err = assert_error(api.as_tenant(t["id"], "PUT", MAP, {"entries": [entry("Editor", rid)]}), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == ["entries"]


def test_TC_IDN01_011_S01_no_session_and_platform_admin_are_refused(api):
    assert_error(api.call("GET", MAP, None), 401, "UNAUTHENTICATED")
    assert_error(api.call("PUT", MAP, None, {"entries": []}), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", MAP), 403, "PERMISSION_DENIED")


def test_TC_IDN01_011_C03_the_same_change_sent_twice_has_one_effect(api):
    t = api.make_tenant()
    body = {"entries": [entry("Editor", VIEWER)]}
    h = {"Idempotency-Key": "map-1"}
    first = api.as_tenant(t["id"], "PUT", MAP, body, headers=h)
    second = api.as_tenant(t["id"], "PUT", MAP, body, headers=h)
    assert first.status_code == second.status_code == 200 and first.json() == second.json()


def test_TC_IDN01_011_C04_rate_limit_answers_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet (pending, same owner as the other 429 tests).")
