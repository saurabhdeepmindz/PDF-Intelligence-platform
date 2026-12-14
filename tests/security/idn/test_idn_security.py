"""
@file    test_security.py
@module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
@description Security pack of the epic (US-IDN01-015): every operation of the epic is called as each caller type
             (no sign-in, a wrong token, a platform administrator, another tenant's administrator) and with hostile
             input, and the answer is checked against the contract. Uses only the synthetic tenants it makes itself.
@story   US-IDN01-015
@ac      AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-03, AC-SEC-IDN-04
@subtask ST-IDN01-015-IN-01
"""
import json

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error

DOC = "00000000-0000-4000-8000-0000000d0c01"
VIEWER = "00000000-0000-4000-8000-000000000105"
# (id, method, path template, valid body or None). {r} = a custom role of tenant B, {u} = a user of tenant B, {d} = a document.
SIGNED_IN_OPS = [
    ("API-ACC-01", "GET", "/api/v1/access/users", None),
    ("API-ACC-02", "GET", "/api/v1/access/users/{u}", None),
    ("API-ACC-03", "PUT", "/api/v1/access/users/{u}/roles", {"role_ids": []}),
    ("API-ACC-04", "GET", "/api/v1/access/roles", None),
    ("API-ACC-05", "POST", "/api/v1/access/roles", {"name": "Pack role", "rights": ["audit:read"]}),
    ("API-ACC-06", "PUT", "/api/v1/access/roles/{r}", {"name": "Pack role renamed"}),
    ("API-ACC-07", "DELETE", "/api/v1/access/roles/{r}", None),
    ("API-ACC-08", "GET", "/api/v1/access/permissions", None),
    ("API-ACC-13", "GET", "/api/v1/access/host-role-map", None),
    ("API-ACC-14", "PUT", "/api/v1/access/host-role-map", {"entries": []}),
    ("API-ACC-15", "GET", "/api/v1/access/security-settings", None),
    ("API-ACC-16", "PUT", "/api/v1/access/security-settings", {"session_max_hours": 4}),
    ("API-ACC-18", "GET", "/api/v1/access/me", None),
    ("API-DOC-34", "POST", "/api/v1/documents/{d}/links", {"purpose": "download"}),
]
BODY_OPS = [o for o in SIGNED_IN_OPS if o[1] in ("POST", "PUT")]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731


@pytest.fixture(scope="module")
def world(api):
    """Two synthetic tenants; tenant B has a custom role and its users listed."""
    a, b = api.make_tenant(), api.make_tenant()
    r = api.as_tenant(b["id"], "POST", "/api/v1/access/roles", {"name": "Security pack", "rights": ["audit:read"]})
    assert r.status_code == 201, r.text
    users = api.as_tenant(b["id"], "GET", "/api/v1/access/users").json()["data"]
    return {"a": a, "b": b, "r_b": r.json()["data"]["id"], "u_b": users[0]["id"]}


def url(template, world):
    return template.format(r=world["r_b"], u=world["u_b"], d=DOC)


def ok_body(body):
    return {} if body is None else body


# AC-SEC-IDN-01: no operation is open to a caller without sign-in or without the right
@pytest.mark.parametrize("op", SIGNED_IN_OPS, ids=ids(SIGNED_IN_OPS))
def test_TC_IDN01_015_S01_no_sign_in_and_a_wrong_token_are_refused(api, world, op):
    _, method, template, body = op
    for token in (None, "not-a-real-token", "Bearer"):
        assert_error(api.call(method, url(template, world), token, body), 401, "UNAUTHENTICATED")


@pytest.mark.parametrize("op", [o for o in SIGNED_IN_OPS if o[0] != "API-ACC-18"], ids=[o[0] for o in SIGNED_IN_OPS if o[0] != "API-ACC-18"])
def test_TC_IDN01_015_S01_a_platform_administrator_has_no_access_rights_of_a_tenant(api, world, op):
    _, method, template, body = op
    r = api.as_admin(method, url(template, world), body)
    assert r.status_code == 403, (op, r.status_code, r.text)
    assert r.json()["error"]["code"] in ("PERMISSION_DENIED", "FORBIDDEN")


def test_TC_IDN01_015_S01_the_answer_to_me_depends_on_the_caller(api, world):
    assert api.as_admin("GET", "/api/v1/access/me").json()["data"]["role"] == "A3"
    d = api.as_tenant(world["a"]["id"], "GET", "/api/v1/access/me").json()["data"]
    assert d["tenant_id"] == world["a"]["id"] and d["role"] == "A4"


# isolation: another tenant's records are never returned or changed
def test_TC_IDN01_015_S01_one_tenant_never_sees_or_changes_a_role_or_user_of_another(api, world):
    a = world["a"]["id"]
    for method, path, body in [("PUT", f"/api/v1/access/roles/{world['r_b']}", {"name": "Taken over"}), ("DELETE", f"/api/v1/access/roles/{world['r_b']}", None),
                               ("GET", f"/api/v1/access/users/{world['u_b']}", None), ("PUT", f"/api/v1/access/users/{world['u_b']}/roles", {"role_ids": []})]:
        r = api.as_tenant(a, method, path, body)
        assert r.status_code in (403, 404), (method, path, r.status_code)
        assert r.json()["error"]["code"] in ("NOT_FOUND", "OUT_OF_SCOPE")
    assert world["r_b"] not in json.dumps(api.as_tenant(a, "GET", "/api/v1/access/roles").json())
    assert world["u_b"] not in json.dumps(api.as_tenant(a, "GET", "/api/v1/access/users").json())
    still = api.as_tenant(world["b"]["id"], "GET", "/api/v1/access/roles").json()["data"]
    assert any(x["id"] == world["r_b"] and x["name"] == "Security pack" for x in still)


def test_TC_IDN01_015_S01_each_tenant_has_its_own_settings_and_host_role_map(api, world):
    a, b = world["a"]["id"], world["b"]["id"]
    assert api.as_tenant(b, "PUT", "/api/v1/access/security-settings", {"session_max_hours": 3}).status_code == 200
    assert api.as_tenant(a, "GET", "/api/v1/access/security-settings").json()["data"]["session_max_hours"] == 8
    assert api.as_tenant(a, "GET", "/api/v1/access/host-role-map").json()["data"] == {"entries": []}


# AC-SEC-IDN-02: a field outside the contract gives 422, nothing is stored
@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_IDN01_015_S02_an_unknown_field_is_refused(api, world, op):
    _, method, template, body = op
    hostile = {**(body or {}), "unexpected_field": "x'; DROP TABLE users;--"}
    r = api.as_tenant(world["b"]["id"], method, url(template, world), hostile)
    err = assert_error(r, 422, "VALIDATION_FAILED")
    assert "unexpected_field" in [f["name"] for f in err["fields"]]


@pytest.mark.parametrize("op", [o for o in SIGNED_IN_OPS if "{r}" in o[2] or "{u}" in o[2] or "{d}" in o[2]], ids=[o[0] for o in SIGNED_IN_OPS if "{r}" in o[2] or "{u}" in o[2] or "{d}" in o[2]])
def test_TC_IDN01_015_S02_a_bad_or_unknown_identifier_never_reaches_another_record(api, world, op):
    _, method, template, body = op
    for bad in ("not-an-id", "1' OR '1'='1", UNKNOWN_ID):
        path = template.format(r=bad, u=bad, d=bad)
        r = api.as_tenant(world["b"]["id"], method, path, body)
        assert r.status_code in (404, 422), (op, bad, r.status_code)
        assert r.json()["error"]["code"] in ("NOT_FOUND", "VALIDATION_FAILED")


def test_TC_IDN01_015_S02_malformed_json_and_wrong_types_are_refused(api, world):
    b = world["b"]["id"]
    token = f"{api.tenant}.{b}"
    assert_error(api.call("PUT", "/api/v1/access/security-settings", token, raw="{not json"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "PUT", "/api/v1/access/security-settings", {"session_max_hours": "many"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "POST", "/api/v1/access/roles", {"name": ["a"], "rights": "all"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "PUT", "/api/v1/access/host-role-map", {"entries": "x"}), 422, "VALIDATION_FAILED")


def test_TC_IDN01_015_S02_hostile_text_in_names_is_refused_or_stored_as_text(api, world):
    b = world["b"]["id"]
    for name in ("<script>alert(1)</script>", "x'; DROP TABLE roles;--", "x" * 500):
        r = api.as_tenant(b, "POST", "/api/v1/access/roles", {"name": name, "rights": ["audit:read"]})
        assert r.status_code in (201, 422), (name[:20], r.status_code)
        if r.status_code == 201:
            api.as_tenant(b, "DELETE", f"/api/v1/access/roles/{r.json()['data']['id']}")
    assert api.as_tenant(b, "GET", "/api/v1/access/roles").status_code == 200


def test_TC_IDN01_015_S02_the_token_call_refuses_wrong_secrets_without_echoing_them(api, world):
    body = {"grant_type": "client_credentials", "tenant_id": world["a"]["id"], "client_id": "pack-key-0001", "client_secret": "Wrong-secret-value-0000000"}
    r = api.call("POST", "/api/v1/access/token", None, body)
    assert r.status_code in (401, 422), r.status_code
    assert "Wrong-secret" not in r.text and "stack" not in r.text.lower()


# AC-SEC-IDN-03: a body above the size limit is refused (413); 429 waits for the rate limiter
def test_TC_IDN01_015_S03_a_body_above_the_limit_is_refused(api, world):
    big = json.dumps({"name": "x" * (70 * 1024), "rights": []})
    r = api.call("POST", "/api/v1/access/roles", f"{api.tenant}.{world['b']['id']}", raw=big)
    assert r.status_code == 413, r.status_code
    assert r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_IDN01_015_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-IDN-04: every change and every refusal is recorded
def test_TC_IDN01_015_S04_audit_and_security_log_read_back_through_the_api(api):
    pytest.skip("The audit trail cannot be read through the API yet (no audit read operation). The entry for each operation is proven in the service specs of each story (who, what, tenant, result); the read-back waits for the audit story (pending, owner: product owner).")


# every error uses the standard shape and carries no internal detail
@pytest.mark.parametrize("op", SIGNED_IN_OPS, ids=ids(SIGNED_IN_OPS))
def test_TC_IDN01_015_S01_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    _, method, template, body = op
    r = api.call(method, url(template, world), None, body)
    e = r.json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"]
    assert "stack" not in r.text.lower() and "prisma" not in r.text.lower()


def test_TC_IDN01_015_S01_the_public_link_call_gives_no_detail_about_a_refused_link(api):
    r = api.call("GET", "/api/v1/links/v1.link-1.abcdefghij.klmnopqrstuvwxyz", None)
    e = assert_error(r, 404, "LINK_ALTERED")
    assert "stack" not in r.text.lower() and e["request_id"]


# The end-to-end flow of the epic with a synthetic tenant (workflows W24, W25)
def test_TC_IDN01_015_J01_a_tenant_sets_up_access_and_shares_a_document_end_to_end(api):
    t = api.make_tenant()
    tid = t["id"]
    assert api.as_tenant(tid, "PUT", "/api/v1/access/security-settings", {"session_max_hours": 4, "access_token_minutes": 20}).status_code == 200
    role = api.as_tenant(tid, "POST", "/api/v1/access/roles", {"name": "Journey reader", "rights": ["documents:read"]})
    assert role.status_code == 201, role.text
    rid = role.json()["data"]["id"]
    uid = next(u["id"] for u in api.as_tenant(tid, "GET", "/api/v1/access/users").json()["data"] if u["email"].startswith("viewer"))
    assert api.as_tenant(tid, "PUT", f"/api/v1/access/users/{uid}/roles", {"role_ids": [rid]}).status_code == 200
    assert api.as_tenant(tid, "PUT", "/api/v1/access/host-role-map", {"entries": [{"host_role": "Reader", "role_ids": [rid]}]}).status_code == 200
    assert api.as_tenant(tid, "GET", "/api/v1/access/permissions").status_code == 200
    link = api.as_tenant(tid, "POST", f"/api/v1/documents/{DOC}/links", {"purpose": "preview", "expires_in_minutes": 5})
    assert link.status_code == 201, link.text
    link_url = link.json()["data"]["url"]
    assert api.call("GET", link_url, None).status_code == 200
    assert_error(api.call("GET", link_url[:-3] + "AAA", None), 404, "LINK_ALTERED")
    assert api.as_tenant(tid, "DELETE", f"/api/v1/access/roles/{rid}").status_code in (200, 204, 422)
