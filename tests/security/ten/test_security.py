"""
@file    test_security.py
@module  EPIC-TEN-01 Tenant management, isolation and regions
@description Security pack of the epic (US-TEN01-011): every operation of the epic is called as each caller type
             (no sign-in, a wrong token, the other role, another tenant's administrator) and with hostile input,
             and the answer is checked against the contract. Uses only the synthetic tenants it makes itself.
@story   US-TEN01-011
@ac      AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-03, AC-SEC-TEN-04
@subtask ST-TEN01-011-IN-01
"""
import json

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error

# (id, method, path template, who may call: "admin" = platform administrator A3, "tenant" = tenant administrator A4, body that is valid)
ADMIN_OPS = [
    ("API-TEN-01", "POST", "/api/v1/tenants"),
    ("API-TEN-02", "GET", "/api/v1/tenants"),
    ("API-TEN-03", "GET", "/api/v1/tenants/{t}"),
    ("API-TEN-04", "PATCH", "/api/v1/tenants/{t}"),
    ("API-TEN-05", "POST", "/api/v1/tenants/{t}/suspend"),
    ("API-TEN-05b", "POST", "/api/v1/tenants/{t}/reactivate"),
    ("API-TEN-06", "DELETE", "/api/v1/tenants/{t}"),
    ("API-TEN-06b", "POST", "/api/v1/tenants/{t}/cancel-deletion"),
    ("API-TEN-11", "PUT", "/api/v1/tenants/{t}/region"),
    ("API-TEN-12", "PUT", "/api/v1/tenants/{t}/isolation-tier"),
    ("API-TEN-13", "PUT", "/api/v1/tenants/{t}/encryption-keys"),
]
TENANT_OPS = [
    ("API-TEN-09", "GET", "/api/v1/tenants/current"),
    ("API-TEN-10", "PATCH", "/api/v1/tenants/current"),
    ("API-TEN-18", "POST", "/api/v1/tenants/current/exports"),
    ("API-TEN-14", "GET", "/api/v1/tenants/current/workspaces"),
    ("API-TEN-15", "POST", "/api/v1/tenants/current/workspaces"),
    ("API-TEN-16", "PATCH", "/api/v1/tenants/current/workspaces/{w}"),
    ("API-TEN-17", "DELETE", "/api/v1/tenants/current/workspaces/{w}"),
]
BODY_OPS = [o for o in ADMIN_OPS + TENANT_OPS if o[1] in ("POST", "PUT", "PATCH") and not o[2].endswith(("/suspend", "/reactivate", "/cancel-deletion"))]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731


@pytest.fixture(scope="module")
def world(api):
    """Two synthetic tenants, each with one workspace, made through the API."""
    a, b = api.make_tenant(), api.make_tenant()
    w = api.as_tenant(b["id"], "POST", "/api/v1/tenants/current/workspaces", {"name": "Security pack", "kind": "organisation"})
    assert w.status_code == 201, w.text
    return {"a": a, "b": b, "w_b": w.json()["data"]["id"]}


def url(template, world, tenant="a"):
    return template.format(t=world[tenant]["id"], w=world["w_b"])


# AC-SEC-TEN-01: no operation is open to a caller without sign-in or without the right
@pytest.mark.parametrize("op", ADMIN_OPS + TENANT_OPS, ids=ids(ADMIN_OPS + TENANT_OPS))
def test_TC_TEN01_011_S01_no_sign_in_and_a_wrong_token_are_refused(api, world, op):
    _, method, template = op
    for token in (None, "not-a-real-token", "Bearer"):
        r = api.call(method, url(template, world), token, {} if method != "GET" and method != "DELETE" else None)
        assert_error(r, 401, "UNAUTHENTICATED")


SCOPED = ("API-TEN-02", "API-TEN-03")   # a tenant administrator may read, but only its own tenant (checked in the next test)
PLATFORM_ONLY = [o for o in ADMIN_OPS if o[0] not in SCOPED]


@pytest.mark.parametrize("op", PLATFORM_ONLY, ids=ids(PLATFORM_ONLY))
def test_TC_TEN01_011_S01_a_tenant_administrator_cannot_use_a_platform_operation(api, world, op):
    _, method, template = op
    r = api.as_tenant(world["a"]["id"], method, url(template, world, "b"), {} if method in ("POST", "PUT", "PATCH") else None)
    assert r.status_code == 403, (op, r.status_code, r.text)
    assert r.json()["error"]["code"] in ("PERMISSION_DENIED", "FORBIDDEN")
    assert world["b"]["name"] not in r.text


def test_TC_TEN01_011_S01_a_tenant_administrator_reads_only_its_own_tenant(api, world):
    a, b = world["a"], world["b"]
    listed = api.as_tenant(a["id"], "GET", "/api/v1/tenants").json()["data"]
    assert [t["id"] for t in listed] == [a["id"]]
    assert api.as_tenant(a["id"], "GET", f"/api/v1/tenants/{a['id']}").status_code == 200
    r = api.as_tenant(a["id"], "GET", f"/api/v1/tenants/{b['id']}")
    assert_error(r, 403, "OUT_OF_SCOPE")
    assert b["name"] not in r.text


@pytest.mark.parametrize("op", TENANT_OPS, ids=ids(TENANT_OPS))
def test_TC_TEN01_011_S01_a_platform_administrator_has_no_own_tenant(api, world, op):
    _, method, template = op
    r = api.as_admin(method, url(template, world), {} if method in ("POST", "PATCH") else None)
    assert r.status_code == 403, (op, r.status_code, r.text)


# AC-SEC-TEN-01 and the isolation of tenants: another tenant's records are never returned or changed
def test_TC_TEN01_011_S01_one_tenant_never_sees_or_changes_a_workspace_of_another(api, world):
    a = world["a"]["id"]
    path = f"/api/v1/tenants/current/workspaces/{world['w_b']}"
    assert_error(api.as_tenant(a, "PATCH", path, {"name": "Taken over"}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "DELETE", path), 404, "NOT_FOUND")
    listed = api.as_tenant(a, "GET", "/api/v1/tenants/current/workspaces").json()["data"]
    assert world["w_b"] not in json.dumps(listed)
    still = api.as_tenant(world["b"]["id"], "GET", "/api/v1/tenants/current/workspaces").json()["data"]
    assert any(w["id"] == world["w_b"] and w["name"] == "Security pack" for w in still)


def test_TC_TEN01_011_S01_the_current_tenant_is_always_the_callers_own(api, world):
    for key in ("a", "b"):
        d = api.as_tenant(world[key]["id"], "GET", "/api/v1/tenants/current").json()["data"]
        assert d["id"] == world[key]["id"]


# AC-SEC-TEN-02: a field outside the contract gives 422, nothing is stored
@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_TEN01_011_S02_an_unknown_field_is_refused(api, world, op):
    _, method, template = op
    body = {"unexpected_field": "x'; DROP TABLE tenants;--"}
    r = api.as_admin(method, url(template, world), body) if op in ADMIN_OPS else api.as_tenant(world["a"]["id"], method, url(template, world), body)
    err = assert_error(r, 422, "VALIDATION_FAILED")
    assert "unexpected_field" in [f["name"] for f in err["fields"]]


@pytest.mark.parametrize("op", [o for o in ADMIN_OPS if "{t}" in o[2]], ids=[o[0] for o in ADMIN_OPS if "{t}" in o[2]])
def test_TC_TEN01_011_S02_a_bad_or_unknown_identifier_never_reaches_another_record(api, world, op):
    _, method, template = op
    body = {} if method in ("POST", "PUT", "PATCH") else None
    for bad in ("not-an-id", "1' OR '1'='1", UNKNOWN_ID):
        r = api.as_admin(method, template.format(t=bad), body)
        assert r.status_code in (404, 422), (op, bad, r.status_code)
        assert r.json()["error"]["code"] in ("NOT_FOUND", "VALIDATION_FAILED")


def test_TC_TEN01_011_S02_malformed_json_and_wrong_types_are_refused(api, world):
    t = world["a"]["id"]
    assert_error(api.call("PUT", f"/api/v1/tenants/{t}/region", api.admin, raw="{not json"), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PUT", f"/api/v1/tenants/{t}/region", {"region": 5}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PUT", f"/api/v1/tenants/{t}/region", {"region": ["in-mumbai"]}), 422, "VALIDATION_FAILED")


# AC-SEC-TEN-03: a body above the size limit is refused (413)
def test_TC_TEN01_011_S03_a_body_above_the_limit_is_refused(api, world):
    big = json.dumps({"name": "x" * (70 * 1024)})
    r = api.call("POST", "/api/v1/tenants", api.admin, raw=big)
    assert r.status_code == 413, r.status_code
    assert r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_TEN01_011_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-TEN-04: every change and every refusal is recorded
def test_TC_TEN01_011_S04_audit_and_security_log_read_back_through_the_api(api):
    pytest.skip("The audit trail cannot be read through the API yet (no audit table or read operation). The entry for each operation is proven in the service specs of each story (who, what, tenant, result); the read-back waits for the audit story (pending, owner: product owner).")


# the sign-in answer never carries a secret and every error uses the standard shape
@pytest.mark.parametrize("op", ADMIN_OPS + TENANT_OPS, ids=ids(ADMIN_OPS + TENANT_OPS))
def test_TC_TEN01_011_S01_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    _, method, template = op
    r = api.call(method, url(template, world), None, {} if method in ("POST", "PUT", "PATCH") else None)
    e = r.json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"]
    assert "stack" not in r.text.lower() and "prisma" not in r.text.lower()


# The end-to-end flow of the epic (workflows W22, W23) with a synthetic tenant
def test_TC_TEN01_011_J01_a_tenant_is_set_up_used_and_closed_end_to_end(api):
    t = api.make_tenant()
    tid = t["id"]
    assert api.as_admin("PUT", f"/api/v1/tenants/{tid}/region", {"region": "in-hyderabad"}).status_code == 200
    assert api.as_admin("PUT", f"/api/v1/tenants/{tid}/isolation-tier", {"isolation_tier": "dedicated_db"}).status_code == 200
    key = "QUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUE="   # base64 of 32 bytes
    k = api.as_admin("PUT", f"/api/v1/tenants/{tid}/encryption-keys", {"purpose": "data", "action": "set", "key": key})
    assert k.status_code == 200 and key not in k.text
    assert api.as_tenant(tid, "PATCH", "/api/v1/tenants/current", {"product_name": "Pack Reader"}).status_code == 200
    w = api.as_tenant(tid, "POST", "/api/v1/tenants/current/workspaces", {"name": "Head office", "kind": "organisation"})
    assert w.status_code == 201
    assert api.as_tenant(tid, "GET", "/api/v1/tenants/current").json()["data"]["region"] == "in-hyderabad"
    assert api.as_admin("POST", f"/api/v1/tenants/{tid}/suspend", {"reason": "security pack"}).status_code == 200
    # a tenant that has left onboarding keeps its region and tier
    assert_error(api.as_admin("PUT", f"/api/v1/tenants/{tid}/region", {"region": "on-premise"}), 422, "REGION_MOVE_NOT_ALLOWED")
    assert api.as_admin("POST", f"/api/v1/tenants/{tid}/reactivate", {"reason": "security pack"}).status_code == 200
    assert api.as_admin("DELETE", f"/api/v1/tenants/{tid}", {"reason": "security pack"}).status_code in (200, 202)
    assert api.as_admin("POST", f"/api/v1/tenants/{tid}/cancel-deletion", {"reason": "security pack"}).status_code == 200
