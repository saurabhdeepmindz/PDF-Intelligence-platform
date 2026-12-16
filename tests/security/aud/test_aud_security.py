"""
@file    test_aud_security.py
@module  EPIC-AUD-01 Audit and analytics
@description Security pack of the epic (US-AUD01-009): every operation of the epic built so far (API-AUD-01 to 03, and the platform health view API-AUD-06 owned by the console epic)
             is called as each caller type (no sign-in, a wrong token, a tenant administrator where the operation is for the platform administrator, a tenant that does not own the record)
             and with hostile input, and the answer is checked against the contract. Uses only the synthetic tenants it makes itself.
             API-AUD-04 and 05 (quality and engagement analytics) are not built: their source modules (review, publishing, feedback) do not exist yet.
@story   US-AUD01-009
@ac      AC-SEC-PADM-18-01 to 05, AC-SEC-PADM-19-01 to 04
@subtask ST-AUD01-009-IN-01
"""
import json
import uuid

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error

EVENTS, EXPORTS, PROCESSING, HEALTH = "/api/v1/audit/events", "/api/v1/audit/exports", "/api/v1/audit/analytics/processing", "/api/v1/audit/health"
# (id, method, path, who may call: "admin" = platform administrator only, "both" = also a tenant administrator, valid body)
OPS = [
    ("API-AUD-01", "GET", EVENTS, "both", None),
    ("API-AUD-02", "POST", EXPORTS, "both", {"format": "csv"}),
    ("API-AUD-03", "GET", PROCESSING, "admin", None),
    ("API-AUD-06", "GET", HEALTH, "both", None),
]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731
ADMIN_ONLY = [o for o in OPS if o[3] == "admin"]
BODY_OPS = [o for o in OPS if o[1] == "POST"]


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant(), api.make_tenant()
    api.as_tenant(b["id"], "POST", "/api/v1/usage/statements/exports", {"period": "bad"})   # a refused call: one line in the trail of tenant B
    return {"a": a, "b": b}


# AC-SEC-PADM-18-01 / 19-01: sign-in and the right are needed
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_AUD01_009_S01_no_sign_in_and_a_wrong_token_are_refused(api, world, op):
    for token in (None, "not-a-real-token", "Bearer"):
        assert_error(api.call(op[1], op[2], token, op[4]), 401, "UNAUTHENTICATED")


@pytest.mark.parametrize("op", ADMIN_ONLY, ids=ids(ADMIN_ONLY))
def test_TC_AUD01_009_S01_a_tenant_administrator_cannot_use_a_platform_operation(api, world, op):
    assert_error(api.as_tenant(world["b"]["id"], op[1], op[2], op[4]), 403, "PERMISSION_DENIED")


# AC-SEC-PADM-18-02: one tenant never reads the trail of another
def test_TC_AUD01_009_S01_a_tenant_reads_only_its_own_trail(api, world):
    a, b = world["a"]["id"], world["b"]["id"]
    mine = api.as_tenant(b, "GET", EVENTS + "?limit=100").json()["data"]
    assert mine and {x["tenant_id"] for x in mine} == {b}
    assert b not in json.dumps(api.as_tenant(a, "GET", EVENTS + "?limit=100").json())
    assert_error(api.as_tenant(a, "GET", EVENTS + f"?tenant_id={b}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "POST", EXPORTS, {"tenant_id": b}), 404, "NOT_FOUND")
    assert_error(api.as_admin("GET", EVENTS + f"?tenant_id={UNKNOWN_ID}"), 404, "NOT_FOUND")
    assert_error(api.as_admin("GET", PROCESSING + f"?tenant_id={UNKNOWN_ID}"), 404, "NOT_FOUND")


def test_TC_AUD01_009_S01_a_cursor_of_one_tenant_does_not_open_the_trail_of_another(api, world):
    a, b = world["a"]["id"], world["b"]["id"]
    for _ in range(3):
        api.as_tenant(b, "POST", "/api/v1/usage/statements/exports", {"period": "bad"})
    page = api.as_tenant(b, "GET", EVENTS + "?limit=1").json()
    assert page["meta"]["next_cursor"]
    other = api.as_tenant(a, "GET", EVENTS + "?limit=100&cursor=" + page["meta"]["next_cursor"])
    assert other.status_code == 200 and b not in json.dumps(other.json())


# AC-SEC-PADM-18-03 / 19-03: hostile input is refused or searched as plain text; nothing is changed
@pytest.mark.parametrize("q", ["limit=-1", "limit=abc", "limit=101", "extra=1", "tenant_id=x", "result=maybe", "cursor=bm9wZQ", "from=2026-02-30", "from=2026-12-09&to=2026-12-01",
                               "actor_id=x%27%3B%20DROP%20TABLE%20audit_events%3B--", "action=%3Cscript%3Ealert(1)%3C%2Fscript%3E", "target_id=%27%20OR%20%271%27%3D%271"])
def test_TC_AUD01_009_S02_a_hostile_or_wrong_search_is_refused(api, world, q):
    r = api.as_admin("GET", EVENTS + "?" + q)
    assert_error(r, 422, "VALIDATION_FAILED")
    assert "stack" not in r.text.lower() and "prisma" not in r.text.lower()


@pytest.mark.parametrize("q", ["period=2026-13", "period=x", "tenant_id=not-an-id", "group_by=document_type", "extra=1", "period=2026-01%27%20OR%20%271%27%3D%271"])
def test_TC_AUD01_009_S02_wrong_analytics_requests_are_refused(api, world, q):
    assert_error(api.as_admin("GET", PROCESSING + "?" + q), 422, "VALIDATION_FAILED")


def test_TC_AUD01_009_S02_the_export_refuses_wrong_fields_and_bad_json(api, world):
    b = world["b"]["id"]
    err = assert_error(api.as_admin("POST", EXPORTS, {"format": "xml", "extra": "x'; DROP TABLE audit_events;--"}), 422, "VALIDATION_FAILED")
    assert {f["name"] for f in err["fields"]} == {"format", "extra"}
    assert_error(api.call("POST", EXPORTS, f"{api.tenant}.{b}", raw="{not json"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "POST", EXPORTS, {"format": ["csv"]}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "POST", EXPORTS, {"from": "2026-12-09", "to": "2026-12-01"}), 422, "VALIDATION_FAILED")


def test_TC_AUD01_009_S02_the_trail_cannot_be_changed_or_deleted_over_http(api, world):
    b = world["b"]["id"]
    line = api.as_tenant(b, "GET", EVENTS + "?limit=1").json()["data"][0]["id"]
    for method in ("POST", "PUT", "PATCH", "DELETE"):
        for path in (EVENTS, f"{EVENTS}/{line}"):
            r = api.as_admin(method, path, {} if method != "DELETE" else None)
            assert r.status_code in (404, 405), (method, path, r.status_code)
    assert any(x["id"] == line for x in api.as_tenant(b, "GET", EVENTS + "?limit=100").json()["data"])


def test_TC_AUD01_009_S02_the_same_key_starts_one_export(api, world):
    h = {"Idempotency-Key": uuid.uuid4().hex}
    one = api.as_tenant(world["b"]["id"], "POST", EXPORTS, {}, h).json()
    two = api.as_tenant(world["b"]["id"], "POST", EXPORTS, {}, h).json()
    assert one == two


# AC-SEC-PADM-18-04 / 19-04: every search, export and refusal is recorded, without the values asked for
def test_TC_AUD01_009_S04_a_refused_call_is_recorded_without_the_hostile_text(api, world):
    b = world["b"]["id"]
    api.as_tenant(b, "GET", EVENTS + "?actor_id=x%27%3B%20DROP%20TABLE%20x%3B--")
    api.as_tenant(b, "POST", EXPORTS, {"format": "csv"})
    found = api.as_tenant(b, "GET", EVENTS + "?limit=100").json()["data"]
    actions = {x["action"] for x in found}
    assert {"audit.refused", "audit.export_requested", "audit.searched"} <= actions
    assert "DROP TABLE" not in json.dumps(found)
    assert all(x["tenant_id"] == b for x in found)


def test_TC_AUD01_009_S04_a_secret_in_a_recorded_detail_is_never_shown(api, world):
    # the writer masks secret-looking fields before a line is stored; the lines read back carry no password, token or key text
    text = json.dumps(api.as_admin("GET", EVENTS + "?limit=100").json()).lower()
    for word in ("password\":\"", "secret\":\"", "bearer ", "begin private key"):
        assert word not in text


# AC-SEC-PADM-18-0x: size limit, 429
@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_AUD01_009_S03_a_body_above_the_limit_is_refused(api, world, op):
    r = api.call(op[1], op[2], f"{api.tenant}.{world['b']['id']}", raw=json.dumps({"format": "x" * (70 * 1024)}))
    assert r.status_code == 413 and r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_AUD01_009_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_AUD01_009_S04_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    r = api.call(op[1], op[2], None, op[4])
    e = r.json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"]
    assert "stack" not in r.text.lower() and "prisma" not in r.text.lower() and "select " not in r.text.lower()


# The end-to-end flow
def test_TC_AUD01_009_J01_an_administrator_finds_an_action_in_the_trail_exports_it_and_reads_the_figures(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "POST", "/api/v1/usage/statements/exports", {"period": "bad"})
    found = api.as_admin("GET", EVENTS + f"?tenant_id={t}&result=refused&action=usage.").json()["data"]
    assert found and found[0]["tenant_id"] == t
    exp = api.as_admin("POST", EXPORTS, {"tenant_id": t, "format": "json"})
    assert exp.status_code == 202 and exp.json()["data"]["events"] >= 1
    assert api.as_admin("GET", PROCESSING + f"?tenant_id={t}").json()["data"]["jobs"] == 0
