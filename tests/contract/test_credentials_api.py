"""
@file    test_credentials_api.py
@module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
@description Contract tests of the application keys and OAuth clients (API-ACC-09 to 12, API-DEV-05 to 07) against the running API in test mode.
@story   US-DEV01-007
@ac      AC-DEV-19 to AC-DEV-23, AC-SEC-DEV-01 to AC-SEC-DEV-04
"""
from test_tenants_api import assert_error

KEYS = "/api/v1/access/keys"
CLIENTS = "/api/v1/developer/oauth-clients"
OAUTH = {"name": "Web portal", "redirect_uris": ["https://app.example.com/cb"], "scopes": ["documents:read"]}


def make_key(api, t, name="Intake app", **extra):
    r = api.as_tenant(t["id"], "POST", KEYS, {"name": name, **extra})
    assert r.status_code == 201, r.text
    return r.json()["data"]


def test_TC_DEV01_007_C01_key_made_listed_without_secret(api):
    t = api.make_tenant()
    k = make_key(api, t, allowed_operations=["documents:write"])
    assert k["secret"] and k["key_id"].startswith("key_") and k["status"] == "active" and k["tenant_id"] == t["id"]
    listed = api.as_tenant(t["id"], "GET", KEYS)
    assert listed.status_code == 200
    items = listed.json()["data"]
    assert [i["key_id"] for i in items] == [k["key_id"]]
    assert "secret" not in items[0] and k["secret"] not in listed.text and "hash" not in listed.text.lower()


def test_TC_DEV01_007_C02_rotate_gives_a_new_secret_and_revoke_ends_the_key(api):
    t = api.make_tenant()
    k = make_key(api, t)
    r = api.as_tenant(t["id"], "POST", f"{KEYS}/{k['key_id']}/rotate")
    assert r.status_code == 200 and r.json()["data"]["secret"] and r.json()["data"]["secret"] != k["secret"]
    d = api.as_tenant(t["id"], "DELETE", f"{KEYS}/{k['key_id']}")
    assert d.status_code == 200 and d.json()["data"]["status"] == "revoked" and "secret" not in d.json()["data"]
    again = api.as_tenant(t["id"], "DELETE", f"{KEYS}/{k['key_id']}")
    assert again.status_code == 200 and again.json()["data"]["revoked_at"] == d.json()["data"]["revoked_at"]
    assert_error(api.as_tenant(t["id"], "POST", f"{KEYS}/{k['key_id']}/rotate"), 404, "NOT_FOUND")


def test_TC_DEV01_007_C03_oauth_client_made_listed_and_deleted(api):
    t = api.make_tenant()
    r = api.as_tenant(t["id"], "POST", CLIENTS, OAUTH)
    assert r.status_code == 201, r.text
    c = r.json()["data"]
    assert c["secret"] and c["client_id"].startswith("cli_") and c["scopes"] == ["documents:read"]
    listed = api.as_tenant(t["id"], "GET", CLIENTS)
    assert [i["client_id"] for i in listed.json()["data"]] == [c["client_id"]] and c["secret"] not in listed.text
    d = api.as_tenant(t["id"], "DELETE", f"{CLIENTS}/{c['client_id']}")
    assert d.status_code == 200 and d.json()["data"]["client_id"] == c["client_id"]
    assert api.as_tenant(t["id"], "GET", CLIENTS).json()["data"] == []
    assert_error(api.as_tenant(t["id"], "DELETE", f"{CLIENTS}/{c['client_id']}"), 404, "NOT_FOUND")


def test_TC_DEV01_007_C04_pages_do_not_repeat(api):
    t = api.make_tenant()
    for i in range(3):
        make_key(api, t, f"Key number {i}")
    a = api.as_tenant(t["id"], "GET", KEYS + "?limit=2").json()
    b = api.as_tenant(t["id"], "GET", KEYS + "?limit=2&cursor=" + a["meta"]["next_cursor"]).json()
    ids = [i["key_id"] for i in a["data"] + b["data"]]
    assert len(ids) == 3 == len(set(ids))


def test_TC_DEV01_007_S01_no_session_or_wrong_role_is_refused(api):
    t = api.make_tenant()
    for m, p, b in [("GET", KEYS, None), ("POST", KEYS, {"name": "Some key"}), ("GET", CLIENTS, None), ("POST", CLIENTS, OAUTH)]:
        assert_error(api.call(m, p, None, b), 401, "UNAUTHENTICATED")
    # the platform administrator may read, never make or end
    assert api.as_admin("GET", KEYS + "?tenant_id=" + t["id"]).status_code == 200
    assert api.as_admin("GET", CLIENTS + "?tenant_id=" + t["id"]).status_code == 200
    assert_error(api.as_admin("POST", KEYS, {"name": "Support key"}), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("POST", CLIENTS, OAUTH), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("DELETE", f"{KEYS}/key_000000000000"), 403, "PERMISSION_DENIED")


def test_TC_DEV01_007_S02_another_tenant_never_reaches_a_credential(api):
    a, b = api.make_tenant(), api.make_tenant()
    k = make_key(api, a)
    c = api.as_tenant(a["id"], "POST", CLIENTS, OAUTH).json()["data"]
    assert api.as_tenant(b["id"], "GET", KEYS).json()["data"] == []
    assert api.as_tenant(b["id"], "GET", CLIENTS).json()["data"] == []
    assert_error(api.as_tenant(b["id"], "POST", f"{KEYS}/{k['key_id']}/rotate"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(b["id"], "DELETE", f"{KEYS}/{k['key_id']}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(b["id"], "DELETE", f"{CLIENTS}/{c['client_id']}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(b["id"], "GET", KEYS + "?tenant_id=" + a["id"]), 404, "NOT_FOUND")
    assert api.as_tenant(a["id"], "GET", KEYS).json()["data"][0]["status"] == "active"


def test_TC_DEV01_007_S03_bad_input_is_refused_and_nothing_is_stored(api):
    t = api.make_tenant()
    bad_keys = [{}, {"name": "x"}, {"name": "Good name", "admin": True}, {"name": "Good name", "allowed_operations": ["a b"]},
                {"name": "Good name", "expires_at": "2020-01-01T00:00:00Z"}, {"name": "Good name", "expires_at": "2099-01-01T00:00:00Z"}]
    for body in bad_keys:
        assert_error(api.as_tenant(t["id"], "POST", KEYS, body), 422, "VALIDATION_FAILED")
    bad_clients = [{**OAUTH, "redirect_uris": ["http://app.example.com/cb"]}, {**OAUTH, "redirect_uris": ["javascript:alert(1)"]},
                   {**OAUTH, "scopes": ["admin:all"]}, {**OAUTH, "extra": 1}, {"name": "No lists"}]
    for body in bad_clients:
        assert_error(api.as_tenant(t["id"], "POST", CLIENTS, body), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t["id"], "DELETE", f"{KEYS}/x'%20OR%20'1'='1"), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t["id"], "GET", KEYS).json()["data"] == []
    assert api.as_tenant(t["id"], "GET", CLIENTS).json()["data"] == []


def test_TC_DEV01_007_S04_credential_changes_are_in_the_audit_trail_without_the_secret(api):
    t = api.make_tenant()
    k = make_key(api, t)
    api.as_tenant(t["id"], "POST", f"{KEYS}/{k['key_id']}/rotate")
    api.as_tenant(t["id"], "DELETE", f"{KEYS}/{k['key_id']}")
    r = api.as_tenant(t["id"], "GET", "/api/v1/audit/events?limit=50")
    assert r.status_code == 200, r.text
    actions = {e.get("action") for e in r.json()["data"]}
    assert {"credential.key_created", "credential.key_rotated", "credential.key_revoked"} <= actions
    assert k["secret"] not in r.text
