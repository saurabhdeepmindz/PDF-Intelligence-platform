"""
@file    test_workspaces_api.py
@module  EPIC-TEN-01 Tenant management, isolation and regions
@description Contract tests of the workspace API (API-TEN-14, 15, 16, 17) against the running API in test mode.
             Each function carries its test case ID of docs/modules/TEN/testcases.
@story   US-TEN01-007
@ac      AC-TEN-08, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
"""
import secrets
import uuid

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error

BASE = "/api/v1/tenants/current/workspaces"


def make(api, tenant_id, name, kind="organisation", parent=None):
    body = {"name": name, "kind": kind, **({"parent_id": parent} if parent else {})}
    r = api.as_tenant(tenant_id, "POST", BASE, body)
    assert r.status_code == 201, r.text
    return r.json()["data"]


def test_TC_TEN01_007_C15_create_workspaces_in_the_hierarchy(api):
    t = api.make_tenant()
    o = make(api, t["id"], "Alpha Group")
    assert uuid.UUID(o["id"]) and o["parent_id"] is None and o["kind"] == "organisation"
    d = make(api, t["id"], "Radiology", "department", o["id"])
    p = make(api, t["id"], "Scan archive", "project", d["id"])
    assert d["parent_id"] == o["id"] and p["parent_id"] == d["id"]
    assert "created_by" not in o and "createdBy" not in o
    # a place that breaks the hierarchy
    for body in ({"name": "Scan", "kind": "project", "parent_id": o["id"]}, {"name": "Rad", "kind": "department"}, {"name": "Grp", "kind": "organisation", "parent_id": o["id"]}):
        err = assert_error(api.as_tenant(t["id"], "POST", BASE, body), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == ["parent_id"]
    # a name already used under the same parent
    err = assert_error(api.as_tenant(t["id"], "POST", BASE, {"name": "RADIOLOGY", "kind": "department", "parent_id": o["id"]}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["name"]


def test_TC_TEN01_007_C14_list_workspaces_pages_and_stays_in_the_tenant(api):
    t, other = api.make_tenant(), api.make_tenant()
    for n in ("Aa Group", "Bb Group", "Cc Group"):
        make(api, t["id"], n)
    make(api, other["id"], "Other Group")
    first = api.as_tenant(t["id"], "GET", BASE + "?limit=2").json()
    assert len(first["data"]) == 2 and first["meta"]["next_cursor"]
    second = api.as_tenant(t["id"], "GET", BASE + "?limit=2&cursor=" + first["meta"]["next_cursor"]).json()
    assert len(second["data"]) == 1 and second["meta"]["next_cursor"] is None
    names = [w["name"] for w in first["data"] + second["data"]]
    assert "Other Group" not in names and len(names) == 3
    assert_error(api.as_tenant(t["id"], "GET", BASE + "?limit=0"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t["id"], "GET", BASE + "?cursor=!!"), 422, "VALIDATION_FAILED")


def test_TC_TEN01_007_C16_C17_rename_and_delete(api):
    t = api.make_tenant()
    o = make(api, t["id"], "Alpha Group")
    d = make(api, t["id"], "Radiology", "department", o["id"])
    r = api.as_tenant(t["id"], "PATCH", f"{BASE}/{o['id']}", {"name": "Alpha Holdings"})
    assert r.status_code == 200 and r.json()["data"]["name"] == "Alpha Holdings"
    # level and parent cannot be changed
    err = assert_error(api.as_tenant(t["id"], "PATCH", f"{BASE}/{d['id']}", {"name": "Rad", "kind": "project", "parent_id": o["id"]}), 422, "VALIDATION_FAILED")
    assert sorted(f["name"] for f in err["fields"]) == ["kind", "parent_id"]
    # a workspace with workspaces below it cannot be deleted
    assert_error(api.as_tenant(t["id"], "DELETE", f"{BASE}/{o['id']}"), 422, "WORKSPACE_NOT_EMPTY")
    gone = api.as_tenant(t["id"], "DELETE", f"{BASE}/{d['id']}")
    assert gone.status_code == 204 and gone.text == ""
    assert_error(api.as_tenant(t["id"], "DELETE", f"{BASE}/{d['id']}"), 404, "NOT_FOUND")
    assert api.as_tenant(t["id"], "DELETE", f"{BASE}/{o['id']}").status_code == 204
    assert_error(api.as_tenant(t["id"], "PATCH", f"{BASE}/{UNKNOWN_ID}", {"name": "Nothing"}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t["id"], "PATCH", f"{BASE}/not-an-id", {"name": "Nothing"}), 422, "VALIDATION_FAILED")


def test_TC_TEN01_007_S02_hostile_text_and_unknown_fields_are_refused_nothing_stored(api):
    t = api.make_tenant()
    for body in ({"name": "x'; DROP TABLE workspaces;--", "kind": "organisation"}, {"name": "Alpha", "kind": "organisation", "tenant_id": t["id"]}, {"name": "Alpha"}, {}):
        assert_error(api.as_tenant(t["id"], "POST", BASE, body), 422, "VALIDATION_FAILED")
    assert_error(api.call("POST", BASE, f"{api.tenant}.{t['id']}", raw="{not json"), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t["id"], "GET", BASE).json()["data"] == []


def test_TC_TEN01_007_S01_S02_no_sign_in_no_right_and_never_another_tenant(api):
    mine, other = api.make_tenant(), api.make_tenant()
    theirs = make(api, other["id"], "Other Group")
    assert_error(api.call("GET", BASE, None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", BASE), 403, "PERMISSION_DENIED")
    # another tenant's identifier in the path looks like no workspace; nothing about it is shown
    r = api.as_tenant(mine["id"], "PATCH", f"{BASE}/{theirs['id']}", {"name": "Taken over"})
    assert_error(r, 404, "NOT_FOUND")
    assert "Other Group" not in r.text
    assert_error(api.as_tenant(mine["id"], "DELETE", f"{BASE}/{theirs['id']}"), 404, "NOT_FOUND")
    # another tenant's workspace is not a possible parent
    err = assert_error(api.as_tenant(mine["id"], "POST", BASE, {"name": "Rad", "kind": "department", "parent_id": theirs["id"]}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["parent_id"]
    assert api.as_tenant(other["id"], "GET", BASE).json()["data"][0]["name"] == "Other Group"


def test_TC_TEN01_007_S05_the_same_idempotency_key_creates_one_workspace(api):
    t = api.make_tenant()
    h = {"Idempotency-Key": secrets.token_hex(8)}
    a = api.as_tenant(t["id"], "POST", BASE, {"name": "Alpha Group", "kind": "organisation"}, h)
    b = api.as_tenant(t["id"], "POST", BASE, {"name": "Alpha Group", "kind": "organisation"}, h)
    assert a.status_code == b.status_code == 201 and a.json() == b.json()
    assert len(api.as_tenant(t["id"], "GET", BASE).json()["data"]) == 1


def test_TC_TEN01_007_C14_to_C17_rate_limit_answers_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet (pending, same owner as TC-TEN01-004-C01..C08 429).")
