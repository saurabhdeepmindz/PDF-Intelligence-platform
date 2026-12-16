"""
@file    test_security.py
@module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
@description Security pack of the epic (US-DEV01-012): every operation of the epic (API-ACC-09 to 12, API-DEV-01 to 07) is called as each caller type (no sign-in, a wrong
             token, the wrong administrator for the operation, a tenant that does not own the record) and with hostile input, and the answer is checked against the contract.
             Uses only the synthetic tenants it makes itself and puts every changed portal page back.
@story   US-DEV01-012
@ac      AC-SEC-DEV-01 to AC-SEC-DEV-04, AC-SEC-PADM-20-01 to 05, AC-SEC-PADM-21-01 to 05
@subtask ST-DEV01-012-IN-01
"""
import json

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error

KEYS, CLIENTS = "/api/v1/access/keys", "/api/v1/developer/oauth-clients"
VERSIONS, LIMITS, PORTAL = "/api/v1/developer/versions", "/api/v1/developer/limits", "/api/v1/developer/portal/content"
PAGE = PORTAL + "/sandbox"
KEY_ID, CLIENT_ID = "key_000000000000", "cli_000000000000"
OAUTH = {"name": "Web portal", "redirect_uris": ["https://app.example.com/cb"], "scopes": ["documents:read"]}
GOOD_PAGE = {"title": "Sandbox", "body": "A separate tenant where operations can be tried without touching real data.", "applies_to_version": "v1"}
# (id, method, path, who may call: "both", "tenant" = tenant administrator only, "admin" = platform administrator only, valid body)
OPS = [
    ("API-ACC-09", "GET", KEYS, "both", None),
    ("API-ACC-10", "POST", KEYS, "tenant", {"name": "Intake app"}),
    ("API-ACC-11", "POST", f"{KEYS}/{KEY_ID}/rotate", "tenant", None),
    ("API-ACC-12", "DELETE", f"{KEYS}/{KEY_ID}", "tenant", None),
    ("API-DEV-05", "GET", CLIENTS, "both", None),
    ("API-DEV-06", "POST", CLIENTS, "tenant", OAUTH),
    ("API-DEV-07", "DELETE", f"{CLIENTS}/{CLIENT_ID}", "tenant", None),
    ("API-DEV-01", "GET", VERSIONS, "both", None),
    ("API-DEV-02", "GET", LIMITS, "both", None),
    ("API-DEV-03", "GET", PORTAL, "both", None),
    ("API-DEV-04", "PUT", PAGE, "admin", GOOD_PAGE),
]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731
TENANT_ONLY = [o for o in OPS if o[3] == "tenant"]
ADMIN_ONLY = [o for o in OPS if o[3] == "admin"]
BODY_OPS = [o for o in OPS if o[1] in ("POST", "PUT") and o[4] is not None]


@pytest.fixture(scope="module")
def world(api):
    return {"a": api.make_tenant(), "b": api.make_tenant()}


def original(api):
    return next(p for p in api.as_admin("GET", PORTAL).json()["data"] if p["page_id"] == "sandbox")


# AC-SEC-DEV-01: sign-in and the right are needed
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_DEV01_012_S01_no_sign_in_and_a_wrong_token_are_refused(api, world, op):
    for token in (None, "not-a-real-token", "Bearer"):
        assert_error(api.call(op[1], op[2], token, op[4]), 401, "UNAUTHENTICATED")


@pytest.mark.parametrize("op", TENANT_ONLY, ids=ids(TENANT_ONLY))
def test_TC_DEV01_012_S01_the_platform_administrator_cannot_make_or_end_a_credential(api, world, op):
    assert_error(api.as_admin(op[1], op[2], op[4]), 403, "PERMISSION_DENIED")


@pytest.mark.parametrize("op", ADMIN_ONLY, ids=ids(ADMIN_ONLY))
def test_TC_DEV01_012_S01_a_tenant_administrator_cannot_use_a_platform_operation(api, world, op):
    assert_error(api.as_tenant(world["b"]["id"], op[1], op[2], op[4]), 403, "PERMISSION_DENIED")


# AC-SEC-PADM-21-02: one tenant never reaches the credentials of another
def test_TC_DEV01_012_S01_a_tenant_reaches_only_its_own_credentials(api, world):
    a, b = world["a"]["id"], world["b"]["id"]
    k = api.as_tenant(a, "POST", KEYS, {"name": "Tenant A key"}).json()["data"]
    c = api.as_tenant(a, "POST", CLIENTS, OAUTH).json()["data"]
    assert k["key_id"] not in json.dumps(api.as_tenant(b, "GET", KEYS).json())
    assert c["client_id"] not in json.dumps(api.as_tenant(b, "GET", CLIENTS).json())
    assert_error(api.as_tenant(b, "POST", f"{KEYS}/{k['key_id']}/rotate"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(b, "DELETE", f"{KEYS}/{k['key_id']}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(b, "DELETE", f"{CLIENTS}/{c['client_id']}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(b, "GET", KEYS + f"?tenant_id={a}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(b, "GET", CLIENTS + f"?tenant_id={a}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(b, "GET", LIMITS + f"?tenant_id={a}"), 404, "NOT_FOUND")
    assert_error(api.as_admin("GET", KEYS + f"?tenant_id={UNKNOWN_ID}"), 404, "NOT_FOUND")
    assert_error(api.as_admin("GET", LIMITS + f"?tenant_id={UNKNOWN_ID}"), 404, "NOT_FOUND")
    assert api.as_tenant(a, "GET", KEYS).json()["data"][0]["status"] == "active"


def test_TC_DEV01_012_S01_a_cursor_of_one_tenant_does_not_open_the_list_of_another(api, world):
    a, b = world["a"]["id"], world["b"]["id"]
    for i in range(3):
        api.as_tenant(a, "POST", KEYS, {"name": f"Paging key {i}"})
    page = api.as_tenant(a, "GET", KEYS + "?limit=1").json()
    assert page["meta"]["next_cursor"]
    other = api.as_tenant(b, "GET", KEYS + "?cursor=" + page["meta"]["next_cursor"])
    assert other.status_code in (200, 422) and page["data"][0]["key_id"] not in other.text


# AC-SEC-DEV-02, AC-SEC-PADM-20-03: hostile input is refused or kept as plain text; nothing is stored
@pytest.mark.parametrize("path", [KEYS, CLIENTS, VERSIONS, PORTAL])
@pytest.mark.parametrize("q", ["limit=-1", "limit=abc", "limit=101", "limit=0", "extra=1", "cursor=bm9wZQ", "tenant_id=x%27%3B%20DROP%20TABLE%20x%3B--"])
def test_TC_DEV01_012_S02_a_hostile_or_wrong_list_request_is_refused(api, world, path, q):
    r = api.as_tenant(world["b"]["id"], "GET", path + "?" + q)
    assert r.status_code in (404, 422), (path, q, r.status_code)
    assert "stack" not in r.text.lower() and "prisma" not in r.text.lower()


def test_TC_DEV01_012_S02_the_limits_question_refuses_wrong_input(api, world):
    for q in ("tenant_id=x", "extra=1", "tenant_id=%27%20OR%20%271%27%3D%271"):
        assert_error(api.as_tenant(world["b"]["id"], "GET", LIMITS + "?" + q), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("GET", LIMITS), 422, "VALIDATION_FAILED")


def test_TC_DEV01_012_S02_a_key_or_client_with_wrong_fields_is_refused_and_nothing_is_stored(api, world):
    b = world["b"]["id"]
    before = len(api.as_tenant(b, "GET", KEYS).json()["data"]) + len(api.as_tenant(b, "GET", CLIENTS).json()["data"])
    keys = [{}, {"name": "x"}, {"name": "x'; DROP TABLE application_keys;--"}, {"name": "<script>alert(1)</script>"}, {"name": "Good name", "extra": 1},
            {"name": "Good name", "allowed_operations": ["a b"]}, {"name": "Good name", "allowed_operations": "all"}, {"name": "Good name", "expires_at": "2020-01-01T00:00:00Z"}]
    for body in keys:
        assert_error(api.as_tenant(b, "POST", KEYS, body), 422, "VALIDATION_FAILED")
    clients = [{**OAUTH, "redirect_uris": ["http://app.example.com/cb"]}, {**OAUTH, "redirect_uris": ["javascript:alert(1)"]}, {**OAUTH, "scopes": ["admin:all"]},
               {**OAUTH, "extra": 1}, {"name": "No lists"}, {**OAUTH, "name": "<script>x</script>"}]
    for body in clients:
        assert_error(api.as_tenant(b, "POST", CLIENTS, body), 422, "VALIDATION_FAILED")
    for path in (f"{KEYS}/x'%20OR%20'1'='1", f"{CLIENTS}/%3Cscript%3E"):
        assert_error(api.as_tenant(b, "DELETE", path), 422, "VALIDATION_FAILED")
    assert len(api.as_tenant(b, "GET", KEYS).json()["data"]) + len(api.as_tenant(b, "GET", CLIENTS).json()["data"]) == before


def test_TC_DEV01_012_S02_a_portal_page_refuses_wrong_input_and_keeps_text_plain(api, world):
    before = original(api)
    try:
        for body in ({}, {**GOOD_PAGE, "title": "x"}, {**GOOD_PAGE, "body": ""}, {**GOOD_PAGE, "applies_to_version": "v9"}, {**GOOD_PAGE, "section": "guide"},
                     {**GOOD_PAGE, "title": "<script>alert(1)</script>"}):
            assert_error(api.as_admin("PUT", PAGE, body), 422, "VALIDATION_FAILED")
        assert_error(api.as_admin("PUT", PORTAL + "/no-such-page", GOOD_PAGE), 404, "NOT_FOUND")
        assert_error(api.as_admin("PUT", PORTAL + "/x'%20OR%20'1'='1", GOOD_PAGE), 422, "VALIDATION_FAILED")
        assert original(api)["title"] == before["title"]
        text = "Use ' OR '1'='1 -- and <b>bold</b> as plain text"
        r = api.as_admin("PUT", PAGE, {**GOOD_PAGE, "body": text})
        assert r.status_code == 200 and r.json()["data"]["body"] == text
    finally:
        api.as_admin("PUT", PAGE, {"title": before["title"], "body": before["body"], "applies_to_version": before["applies_to_version"]})


def test_TC_DEV01_012_S02_the_same_portal_change_sent_twice_has_one_effect(api, world):
    before = original(api)
    h = {"Idempotency-Key": "dev-pack-1"}
    try:
        one = api.as_admin("PUT", PAGE, {**GOOD_PAGE, "title": "Pack one"}, headers=h).json()
        two = api.as_admin("PUT", PAGE, {**GOOD_PAGE, "title": "Pack two"}, headers=h).json()
        assert one == two
    finally:
        api.as_admin("PUT", PAGE, {"title": before["title"], "body": before["body"], "applies_to_version": before["applies_to_version"]})


# AC-SEC-DEV-01 (design): a secret is shown once and never read back or recorded
def test_TC_DEV01_012_S04_a_secret_is_shown_once_and_never_read_back_or_recorded(api, world):
    b = world["b"]["id"]
    k = api.as_tenant(b, "POST", KEYS, {"name": "Secret key"}).json()["data"]
    c = api.as_tenant(b, "POST", CLIENTS, OAUTH).json()["data"]
    again = api.as_tenant(b, "POST", f"{KEYS}/{k['key_id']}/rotate").json()["data"]
    assert k["secret"] and c["secret"] and again["secret"] and again["secret"] != k["secret"]
    for r in (api.as_tenant(b, "GET", KEYS), api.as_tenant(b, "GET", CLIENTS), api.as_tenant(b, "DELETE", f"{KEYS}/{k['key_id']}"),
              api.as_tenant(b, "GET", "/api/v1/audit/events?limit=100"), api.as_admin("GET", KEYS + f"?tenant_id={b}")):
        assert r.status_code == 200
        for s in (k["secret"], c["secret"], again["secret"]):
            assert s not in r.text
        assert "secret_hash" not in r.text and "scrypt" not in r.text.lower()
    assert "secret" not in api.as_tenant(b, "GET", KEYS).json()["data"][0]


# AC-SEC-DEV-04, AC-SEC-PADM-20-04: every change and refusal is recorded
def test_TC_DEV01_012_S04_changes_and_refusals_are_recorded_without_the_hostile_text(api, world):
    t = api.make_tenant()["id"]
    k = api.as_tenant(t, "POST", KEYS, {"name": "Audit key"}).json()["data"]
    api.as_tenant(t, "POST", f"{KEYS}/{k['key_id']}/rotate")
    api.as_tenant(t, "DELETE", f"{KEYS}/{k['key_id']}")
    c = api.as_tenant(t, "POST", CLIENTS, OAUTH).json()["data"]
    api.as_tenant(t, "DELETE", f"{CLIENTS}/{c['client_id']}")
    api.as_tenant(t, "POST", KEYS, {"name": "x'; DROP TABLE application_keys;--"})
    api.as_tenant(t, "PUT", PAGE, GOOD_PAGE)
    found = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    actions = {x["action"] for x in found}
    assert {"credential.key_created", "credential.key_rotated", "credential.key_revoked", "credential.client_created", "credential.client_deleted", "credential.refused"} <= actions
    assert "DROP TABLE" not in json.dumps(found) and all(x["tenant_id"] == t for x in found)


# AC-SEC-DEV-03: size limit, 429
@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_DEV01_012_S03_a_body_above_the_limit_is_refused(api, world, op):
    token = api.admin if op[3] == "admin" else f"{api.tenant}.{world['b']['id']}"
    r = api.call(op[1], op[2], token, raw=json.dumps({"name": "x" * (70 * 1024)}))
    assert r.status_code == 413 and r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_DEV01_012_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_DEV01_012_S04_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    r = api.call(op[1], op[2], None, op[4])
    e = r.json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"]
    assert "stack" not in r.text.lower() and "prisma" not in r.text.lower() and "select " not in r.text.lower()


# The end-to-end flow
def test_TC_DEV01_012_J01_an_administrator_sets_up_credentials_reads_the_versions_and_limits_and_ends_the_key(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "GET", VERSIONS).json()["data"][0]["version"] == "v1"
    assert api.as_tenant(t, "GET", LIMITS).json()["data"]["tenant_id"] == t
    assert any(p["page_id"] == "getting-started" for p in api.as_tenant(t, "GET", PORTAL).json()["data"])
    k = api.as_tenant(t, "POST", KEYS, {"name": "Flow key", "allowed_operations": ["documents:write"]}).json()["data"]
    assert api.as_tenant(t, "GET", KEYS).json()["data"][0]["key_id"] == k["key_id"]
    assert api.as_tenant(t, "DELETE", f"{KEYS}/{k['key_id']}").json()["data"]["status"] == "revoked"
    assert api.as_admin("GET", KEYS + f"?tenant_id={t}").json()["data"][0]["status"] == "revoked"
