"""
@file    test_rbac_api.py
@module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
@description Contract tests of the users and roles API (API-ACC-01 to API-ACC-07) against the running API in test mode.
             In test mode a tenant gets three stand-in users (administrator, reviewer, viewer) the first time its users are listed.
@story   US-IDN01-009
@ac      AC-IDN-06, AC-IDN-07, AC-IDN-08, AC-SEC-PADM-07-01, AC-SEC-PADM-07-02, AC-SEC-PADM-07-03, AC-SEC-PADM-07-05
"""
import secrets

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error

ROLES = "/api/v1/access/roles"
USERS = "/api/v1/access/users"
TENANT_ADMIN, REVIEWER, VIEWER, PLATFORM_ADMIN = (f"00000000-0000-4000-8000-00000000010{n}" for n in (2, 3, 5, 1))


def users_of(api, t):
    r = api.as_tenant(t["id"], "GET", USERS)
    assert r.status_code == 200, r.text
    return {u["email"].split("@")[0]: u for u in r.json()["data"]}


def test_TC_IDN01_009_C04_the_six_standard_roles_are_listed_and_fixed(api):
    t = api.make_tenant()
    r = api.as_tenant(t["id"], "GET", ROLES)
    assert r.status_code == 200
    names = [x["name"] for x in r.json()["data"] if x["standard"]]
    assert names == ["Platform Admin", "Tenant Admin", "Reviewer", "Publisher", "Viewer", "Contributor"]
    assert_error(api.as_tenant(t["id"], "PUT", f"{ROLES}/{VIEWER}", {"name": "Looker"}), 422, "STANDARD_ROLE_FIXED")
    assert_error(api.as_tenant(t["id"], "DELETE", f"{ROLES}/{VIEWER}"), 422, "STANDARD_ROLE_FIXED")


def test_TC_IDN01_009_C05_C06_C07_make_change_and_delete_a_custom_role(api):
    t = api.make_tenant()
    r = api.as_tenant(t["id"], "POST", ROLES, {"name": "Auditor", "rights": ["audit:read", "documents:read"]})
    assert r.status_code == 201, r.text
    role = r.json()["data"]
    assert role["standard"] is False and role["rights"] == ["audit:read", "documents:read"]
    c = api.as_tenant(t["id"], "PUT", f"{ROLES}/{role['id']}", {"name": "Audit reader", "rights": ["audit:read"]})
    assert c.status_code == 200 and c.json()["data"]["name"] == "Audit reader"
    listed = api.as_tenant(t["id"], "GET", ROLES).json()["data"]
    assert [x["name"] for x in listed if not x["standard"]] == ["Audit reader"]
    assert api.as_tenant(t["id"], "DELETE", f"{ROLES}/{role['id']}").status_code == 204
    assert_error(api.as_tenant(t["id"], "DELETE", f"{ROLES}/{role['id']}"), 404, "NOT_FOUND")


def test_TC_IDN01_009_S03_bad_roles_are_refused_and_nothing_is_stored(api):
    t = api.make_tenant()
    for body, field in [({"name": "Bad", "rights": ["sky:fall"]}, "rights"), ({"name": "Bad", "rights": []}, "rights"), ({"name": "Bad"}, "rights"),
                        ({"name": "viewer", "rights": ["audit:read"]}, "name"), ({"name": "x'; DROP TABLE roles;--", "rights": ["audit:read"]}, "name"),
                        ({"name": "Bad", "rights": ["audit:read"], "standard": True}, "standard"), ({"name": "Bad", "rights": "audit:read"}, "rights")]:
        err = assert_error(api.as_tenant(t["id"], "POST", ROLES, body), 422, "VALIDATION_FAILED")
        assert field in [f["name"] for f in err["fields"]], body
    assert [x for x in api.as_tenant(t["id"], "GET", ROLES).json()["data"] if not x["standard"]] == []
    assert_error(api.as_tenant(t["id"], "PUT", f"{ROLES}/not-an-id", {"name": "Zed"}), 422, "VALIDATION_FAILED")


def test_TC_IDN01_009_S02_a_role_of_another_tenant_does_not_exist(api):
    a, b = api.make_tenant(), api.make_tenant()
    other = api.as_tenant(b["id"], "POST", ROLES, {"name": "Theirs", "rights": ["audit:read"]}).json()["data"]
    assert_error(api.as_tenant(a["id"], "PUT", f"{ROLES}/{other['id']}", {"name": "Mine"}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a["id"], "DELETE", f"{ROLES}/{other['id']}"), 404, "NOT_FOUND")
    assert "Theirs" not in api.as_tenant(a["id"], "GET", ROLES).text
    # the same name may be used in another tenant
    assert api.as_tenant(a["id"], "POST", ROLES, {"name": "Theirs", "rights": ["audit:read"]}).status_code == 201


def test_TC_IDN01_009_C01_C02_users_are_listed_paged_and_read(api):
    t = api.make_tenant()
    u = users_of(api, t)
    assert set(u) == {"admin", "reviewer", "viewer"}
    assert u["reviewer"]["role_ids"] == [REVIEWER] and u["admin"]["role_ids"] == [TENANT_ADMIN]
    p1 = api.as_tenant(t["id"], "GET", USERS + "?limit=2").json()
    assert len(p1["data"]) == 2 and p1["meta"]["next_cursor"]
    p2 = api.as_tenant(t["id"], "GET", USERS + "?limit=2&cursor=" + p1["meta"]["next_cursor"]).json()
    assert len(p2["data"]) == 1 and p2["meta"]["next_cursor"] is None
    assert api.as_tenant(t["id"], "GET", f"{USERS}/{u['viewer']['id']}").json()["data"]["email"] == "viewer@tenant.test"
    assert api.as_tenant(t["id"], "GET", USERS + "?status=disabled").json()["data"] == []
    assert_error(api.as_tenant(t["id"], "GET", USERS + "?limit=0"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t["id"], "GET", f"{USERS}/{UNKNOWN_ID}"), 404, "NOT_FOUND")


def test_TC_IDN01_009_S02_a_user_of_another_tenant_does_not_exist(api):
    a, b = api.make_tenant(), api.make_tenant()
    users_of(api, a)
    theirs = users_of(api, b)["viewer"]
    assert_error(api.as_tenant(a["id"], "GET", f"{USERS}/{theirs['id']}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a["id"], "PUT", f"{USERS}/{theirs['id']}/roles", {"role_ids": [REVIEWER]}), 404, "NOT_FOUND")
    assert users_of(api, b)["viewer"]["role_ids"] == [VIEWER]


def test_TC_IDN01_009_C03_give_a_user_roles(api):
    t = api.make_tenant()
    u = users_of(api, t)
    r = api.as_tenant(t["id"], "PUT", f"{USERS}/{u['viewer']['id']}/roles", {"role_ids": [REVIEWER, VIEWER]})
    assert r.status_code == 200, r.text
    assert sorted(r.json()["data"]["role_ids"]) == sorted([REVIEWER, VIEWER])
    assert api.as_tenant(t["id"], "PUT", f"{USERS}/{u['viewer']['id']}/roles", {"role_ids": []}).json()["data"]["role_ids"] == []


def test_TC_IDN01_009_C03_refusals_of_role_giving(api):
    t = api.make_tenant()
    u = users_of(api, t)
    path = f"{USERS}/{u['viewer']['id']}/roles"
    for body in [{"role_ids": [PLATFORM_ADMIN]}, {"role_ids": [UNKNOWN_ID]}, {"role_ids": "x"}, {"role_ids": ["bad"]}, {}, {"role_ids": [VIEWER, VIEWER]}]:
        err = assert_error(api.as_tenant(t["id"], "PUT", path, body), 422, "VALIDATION_FAILED")
        assert "role_ids" in [f["name"] for f in err["fields"]], body
    # the tenant keeps one Tenant Admin
    err = assert_error(api.as_tenant(t["id"], "PUT", f"{USERS}/{u['admin']['id']}/roles", {"role_ids": [VIEWER]}), 422, "VALIDATION_FAILED")
    assert "Tenant Admin" in err["fields"][0]["message"]
    assert users_of(api, t)["admin"]["role_ids"] == [TENANT_ADMIN]


def test_TC_IDN01_009_S01_no_sign_in_and_a_platform_administrator_are_refused(api):
    t = api.make_tenant()
    for method, path, body in [("GET", ROLES, None), ("POST", ROLES, {}), ("PUT", f"{ROLES}/{VIEWER}", {}), ("DELETE", f"{ROLES}/{VIEWER}", None),
                               ("GET", USERS, None), ("GET", f"{USERS}/{UNKNOWN_ID}", None), ("PUT", f"{USERS}/{UNKNOWN_ID}/roles", {})]:
        assert_error(api.call(method, path, None, body), 401, "UNAUTHENTICATED")
        assert api.as_admin(method, path, body).status_code == 403, (method, path)
    assert api.as_tenant(t["id"], "GET", ROLES).status_code == 200


def test_TC_IDN01_009_S05_the_same_idempotency_key_makes_one_role(api):
    t = api.make_tenant()
    h = {"Idempotency-Key": secrets.token_hex(8)}
    body = {"name": "Once", "rights": ["audit:read"]}
    a = api.as_tenant(t["id"], "POST", ROLES, body, h)
    b = api.as_tenant(t["id"], "POST", ROLES, body, h)
    assert a.status_code == b.status_code == 201 and a.json() == b.json()
    assert len([x for x in api.as_tenant(t["id"], "GET", ROLES).json()["data"] if x["name"] == "Once"]) == 1


def test_TC_IDN01_009_C04_rate_limit_answers_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet (pending, same owner as TC-TEN01-004-C01..C08 429).")
