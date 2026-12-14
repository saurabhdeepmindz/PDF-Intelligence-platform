"""
@file    test_permissions_api.py
@module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
@description Contract tests of the permissions list (API-ACC-08) against the running API in test mode.
@story   US-IDN01-010
@ac      AC-IDN-12, AC-SEC-IDN-01
"""
import pytest

from test_tenants_api import assert_error

PERMS = "/api/v1/access/permissions"


def test_TC_IDN01_010_C01_the_rights_are_listed_with_their_standard_roles(api):
    t = api.make_tenant()
    r = api.as_tenant(t["id"], "GET", PERMS)
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert len(data) == 15 and len({e["right"] for e in data}) == 15
    one = next(e for e in data if e["right"] == "documents:read")
    assert one["resource"] == "documents" and one["action"] == "read"
    assert one["standard_roles"] == ["Tenant Admin", "Reviewer", "Publisher", "Viewer", "Contributor"]
    assert all(e["can_give"] is True for e in data)  # the test tenant administrator holds every right


def test_TC_IDN01_010_S01_no_session_is_refused_and_a_platform_admin_has_no_own_tenant(api):
    assert_error(api.call("GET", PERMS, None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", PERMS), 403, "PERMISSION_DENIED")


def test_TC_IDN01_010_S02_an_unknown_query_is_ignored_and_never_echoed(api):
    # the narrow-rights case (a person sees as givable only what they hold) is proved in the service spec; test mode has no session for the stand-in viewer
    t = api.make_tenant()
    r = api.as_tenant(t["id"], "GET", PERMS + "?x=<script>")
    assert r.status_code == 200 and "<script>" not in r.text


def test_TC_IDN01_010_C02_rate_limit_answers_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet (pending, same owner as the other 429 tests).")
