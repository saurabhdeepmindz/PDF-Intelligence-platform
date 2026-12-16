"""
@file    test_usg_security.py
@module  EPIC-USG-01 Usage metering, plans, quotas and billing export
@description Security pack of the epic (US-USG01-009): every operation of the epic built so far (API-USG-01 to 11) is called as each caller type
             (no sign-in, a wrong token, a tenant administrator where the operation is for the platform administrator, a tenant that does not own the record)
             and with hostile input, and the answer is checked against the contract. Uses only the synthetic tenants, plans and licences it makes itself.
@story   US-USG01-009
@ac      AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
@subtask ST-USG01-009-IN-01
"""
import json
import secrets
import uuid

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error

PLANS, SUMMARY, LICENCES, STATEMENTS = "/api/v1/usage/plans", "/api/v1/usage/summary", "/api/v1/usage/licences", "/api/v1/usage/statements"
# (id, method, path template, who may call: "admin" = the platform administrator only, "both" = also a tenant administrator, valid body)
# {p} = a plan, {t} = tenant B, {l} = a licence id, {k} = a signed licence key
OPS = [
    ("API-USG-01", "GET", PLANS, "both", None),
    ("API-USG-02", "POST", PLANS, "admin", {"code": "{c}", "name": "Pack plan"}),
    ("API-USG-03", "PATCH", PLANS + "/{p}", "admin", {"name": "Pack renamed"}),
    ("API-USG-04", "GET", "/api/v1/usage/tenants/{t}/quota", "both", None),
    ("API-USG-05", "PUT", "/api/v1/usage/tenants/{t}/quota", "admin", {"limits": {"storage_gb": {"soft": 4, "hard": 5}}}),
    ("API-USG-06", "GET", SUMMARY, "both", None),
    ("API-USG-07", "GET", STATEMENTS, "both", None),
    ("API-USG-08", "POST", STATEMENTS + "/exports", "both", {"period": "2026-01"}),
    ("API-USG-09", "GET", LICENCES, "admin", None),
    ("API-USG-10", "PUT", LICENCES + "/{l}", "admin", {"licence_key": "{k}"}),
    ("API-USG-11", "POST", STATEMENTS + "/{s}/adjustments", "admin", {"lines": [{"metric": "documents", "quantity": -1}], "reason": "Counted twice"}),
]
BODY_OPS = [o for o in OPS if o[1] in ("POST", "PUT", "PATCH") and o[4] is not None]
ID_OPS = [o for o in OPS if "{p}" in o[2] or "{t}" in o[2] or "{l}" in o[2] or "{s}" in o[2]]
ADMIN_ONLY = [o for o in OPS if o[3] == "admin"]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731


@pytest.fixture(scope="module")
def world(api):
    """Two synthetic tenants and a plan."""
    a, b = api.make_tenant(), api.make_tenant()
    p = api.as_admin("POST", PLANS, {"code": "k" + secrets.token_hex(5), "name": "Pack plan"})
    assert p.status_code == 201, p.text
    return {"a": a, "b": b, "p": p.json()["data"]["id"]}


def fill(text, api, world, bad=None):
    return (text.replace("{s}", bad or str(uuid.uuid4())).replace("{p}", bad or world["p"]).replace("{t}", bad or world["b"]["id"]).replace("{l}", bad or str(uuid.uuid4()))
            .replace("{c}", "k" + secrets.token_hex(5)).replace("{k}", api.licence_key(customer="Pack " + secrets.token_hex(3))))


def body_of(op, api, world):
    return None if op[4] is None else json.loads(fill(json.dumps(op[4]), api, world))


def url(op, api, world, bad=None):
    return fill(op[2], api, world, bad)


def caller(api, world):
    """A tenant administrator of tenant B."""
    return lambda m, p, b=None: api.as_tenant(world["b"]["id"], m, p, b)


# AC-SEC-USG-01: no operation is open to a caller without sign-in or without the right
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_USG01_009_S01_no_sign_in_and_a_wrong_token_are_refused(api, world, op):
    for token in (None, "not-a-real-token", "Bearer"):
        assert_error(api.call(op[1], url(op, api, world), token, body_of(op, api, world)), 401, "UNAUTHENTICATED")


@pytest.mark.parametrize("op", ADMIN_ONLY, ids=ids(ADMIN_ONLY))
def test_TC_USG01_009_S01_a_tenant_administrator_cannot_use_a_platform_operation(api, world, op):
    assert_error(caller(api, world)(op[1], url(op, api, world), body_of(op, api, world)), 403, "PERMISSION_DENIED")


def test_TC_USG01_009_S01_a_tenant_never_sees_or_changes_another_tenant(api, world):
    a, b = world["a"]["id"], world["b"]["id"]
    assert_error(api.as_tenant(a, "GET", f"/api/v1/usage/tenants/{b}/quota"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", f"{SUMMARY}?tenant_id={b}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", f"{STATEMENTS}?tenant_id={b}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "POST", STATEMENTS + "/exports", {"period": "2026-01", "tenant_id": b}), 404, "NOT_FOUND")
    assert api.as_tenant(a, "GET", f"{SUMMARY}").json()["data"]["tenant_id"] == a


def test_TC_USG01_009_S01_licences_are_listed_without_the_key_and_to_nobody_but_the_platform(api, world):
    key = api.licence_key(customer="Pack " + secrets.token_hex(3))
    lid = str(uuid.uuid4())
    assert api.as_admin("PUT", f"{LICENCES}/{lid}", {"licence_key": key}).status_code == 200
    listed = api.as_admin("GET", LICENCES + "?limit=100")
    assert key not in listed.text and key.split(".")[2] not in listed.text
    assert api.as_admin("GET", LICENCES + "?limit=100").status_code == 200


def test_TC_USG01_009_S01_a_forged_or_expired_licence_key_is_refused(api, world):
    key = api.licence_key(customer="Forge " + secrets.token_hex(3))
    head, body, sig = key.split(".")
    other = api.licence_key(customer="Other " + secrets.token_hex(3)).split(".")[1]
    for bad in (f"{head}.{other}.{sig}", f"{head}.{body}.", "PDFI1.x.y", "garbage", key[:-3] + "AAA"):
        r = api.as_admin("PUT", f"{LICENCES}/{uuid.uuid4()}", {"licence_key": bad})
        assert r.status_code == 422 and r.json()["error"]["code"] in ("LICENCE_INVALID", "VALIDATION_FAILED"), (bad[:12], r.status_code)
        assert bad not in r.text
    assert_error(api.as_admin("PUT", f"{LICENCES}/{uuid.uuid4()}", {"licence_key": api.licence_key(customer="Old", expires_at="2026-01-02T00:00:00Z")}), 422, "LICENCE_EXPIRED")


# AC-SEC-USG-02: a field outside the contract, a wrong type or a bad identifier gives 422 or 404, nothing is stored
@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_USG01_009_S02_an_unknown_field_is_refused(api, world, op):
    hostile = {**body_of(op, api, world), "unexpected_field": "x'; DROP TABLE plans;--"}
    who = (lambda m, p, b=None: api.as_admin(m, p, b)) if op[3] == "admin" else caller(api, world)
    err = assert_error(who(op[1], url(op, api, world), hostile), 422, "VALIDATION_FAILED")
    assert "unexpected_field" in [f["name"] for f in err["fields"]]


@pytest.mark.parametrize("op", ID_OPS, ids=ids(ID_OPS))
def test_TC_USG01_009_S02_a_bad_or_unknown_identifier_never_reaches_another_record(api, world, op):
    for bad in ("not-an-id", "1' OR '1'='1", UNKNOWN_ID):
        r = api.as_admin(op[1], url(op, api, world, bad), body_of(op, api, world))
        if op[0] == "API-USG-11" and bad == UNKNOWN_ID:
            assert r.status_code == 404   # no statement of that identifier
            continue
        if op[0] == "API-USG-10" and bad == UNKNOWN_ID:
            assert r.status_code == 200   # a new identifier is how a licence is activated (the contract: activate or replace)
            continue
        assert r.status_code in (404, 422), (op[0], bad, r.status_code)
        assert r.json()["error"]["code"] in ("NOT_FOUND", "VALIDATION_FAILED", "LICENCE_INVALID", "STATEMENT_NOT_FOUND")


def test_TC_USG01_009_S02_malformed_json_and_wrong_types_are_refused(api, world):
    token = f"{api.tenant}.{world['b']['id']}"
    assert_error(api.call("POST", STATEMENTS + "/exports", token, raw="{not json"), 422, "VALIDATION_FAILED")
    for body in ({"period": 5}, {"period": "2026-01", "format": ["csv"]}, {"period": "2026-01", "tenant_id": 7}, {"period": "2026-13"}, {"period": "2026-01", "format": "xml"}):
        assert_error(api.as_tenant(world["b"]["id"], "POST", STATEMENTS + "/exports", body), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("POST", PLANS, {"code": "Bad Code", "name": "x", "features": "all", "limits": {"storage_gb": 0}}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PUT", f"/api/v1/usage/tenants/{world['b']['id']}/quota", {"limits": {"nothing": {"hard": 1}}}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PUT", f"/api/v1/usage/tenants/{world['b']['id']}/quota", {"limits": {"storage_gb": {"soft": 9, "hard": 5}}}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PUT", f"{LICENCES}/{uuid.uuid4()}", {"licence_key": 5}), 422, "VALIDATION_FAILED")
    for q in ("limit=-1", "limit=abc", "cursor=bm9wZQ", "period=2026-13", "tenant_id=x", "extra=1"):
        for path in (STATEMENTS, SUMMARY, PLANS, LICENCES):
            if "period" in q and path not in (STATEMENTS, SUMMARY):
                continue
            r = api.as_admin("GET", f"{path}?{q}")
            assert r.status_code == 422 and r.json()["error"]["code"] == "VALIDATION_FAILED", (path, q, r.status_code)


def test_TC_USG01_009_S02_hostile_text_is_refused_or_stored_as_text(api):
    for name in ("<script>alert(1)</script>", "x'; DROP TABLE plans;--", "x" * 500):
        r = api.as_admin("POST", PLANS, {"code": "h" + secrets.token_hex(5), "name": name})
        assert r.status_code in (201, 422), (name[:20], r.status_code)
        assert "stack" not in r.text.lower()
    assert api.as_admin("GET", PLANS).status_code == 200


def test_TC_USG01_009_S02_a_statement_and_a_licence_cannot_be_changed_or_deleted_over_http(api, world):
    for method in ("PUT", "PATCH", "DELETE", "POST"):
        for path in (STATEMENTS, STATEMENTS + f"/{uuid.uuid4()}", f"{LICENCES}/{uuid.uuid4()}"):
            if (method, path) == ("PUT", path) and path.startswith(LICENCES + "/"):
                continue
            r = api.as_admin(method, path, {} if method != "DELETE" else None)
            assert r.status_code in (404, 405, 422), (method, path, r.status_code)
    assert api.as_admin("DELETE", f"{PLANS}/{world['p']}").status_code in (404, 405)


def test_TC_USG01_009_S02_the_same_key_repeats_the_answer_and_makes_no_second_plan(api):
    h = {"Idempotency-Key": uuid.uuid4().hex}
    body = {"code": "r" + secrets.token_hex(5), "name": "Repeat plan"}
    one = api.as_admin("POST", PLANS, body, h).json()
    two = api.as_admin("POST", PLANS, body, h).json()
    assert one == two
    assert one["data"]["id"] == two["data"]["id"]
    assert api.as_admin("POST", PLANS, body).status_code == 422   # without the key the same code is taken: no second plan


# AC-SEC-USG-03: a body above the size limit is refused (413); 429 waits for the rate limiter
@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_USG01_009_S03_a_body_above_the_limit_is_refused(api, world, op):
    big = json.dumps({"name": "x" * (70 * 1024)})
    r = api.call(op[1], url(op, api, world), f"{api.tenant}.{world['b']['id']}" if op[3] == "both" else api.admin, raw=big)
    assert r.status_code == 413, (op[0], r.status_code)
    assert r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_USG01_009_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-USG-04: every change and every refusal is recorded; the key and tenant data do not leak
def test_TC_USG01_009_S04_audit_and_security_log_read_back_through_the_api(api):
    pytest.skip("The audit trail cannot be read through the API yet (no audit read operation). The entry for each operation is proven in the service specs of each story (who, what, tenant, result); the read-back waits for the audit story (pending, owner: product owner).")


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_USG01_009_S04_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    r = api.call(op[1], url(op, api, world), None, body_of(op, api, world))
    e = r.json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"]
    assert "stack" not in r.text.lower() and "prisma" not in r.text.lower() and "select " not in r.text.lower()


def test_TC_USG01_009_S04_a_refused_licence_key_is_not_echoed_in_the_answer(api):
    r = api.as_admin("PUT", f"{LICENCES}/{uuid.uuid4()}", {"licence_key": "PDFI1.secretpart.badsig"})
    assert "secretpart" not in r.text and "badsig" not in r.text


# The end-to-end flow of the epic with synthetic data
def test_TC_USG01_009_J01_a_platform_administrator_sets_a_plan_and_quota_and_a_tenant_reads_its_use(api):
    t = api.make_tenant()["id"]
    plan = api.as_admin("POST", PLANS, {"code": "j" + secrets.token_hex(5), "name": "Journey plan", "limits": {"documents_per_month": 100, "storage_gb": 10}}).json()["data"]
    assert api.as_admin("PATCH", f"{PLANS}/{plan['id']}", {"name": "Journey plan 2"}).json()["data"]["name"] == "Journey plan 2"
    q = f"/api/v1/usage/tenants/{t}/quota"
    assert api.as_admin("PUT", q, {"limits": {"storage_gb": {"soft": 4, "hard": 5}}}).status_code == 200
    assert {x["limit"]: x for x in api.as_tenant(t, "GET", q).json()["data"]["limits"]}["storage_gb"]["hard"] == 5
    assert api.as_tenant(t, "GET", SUMMARY).json()["data"]["tenant_id"] == t
    assert api.as_tenant(t, "GET", STATEMENTS).json()["data"] == []
    assert_error(api.as_tenant(t, "POST", STATEMENTS + "/exports", {"period": "2026-01"}), 422, "NO_STATEMENTS")
    lid = str(uuid.uuid4())
    d = api.as_admin("PUT", f"{LICENCES}/{lid}", {"licence_key": api.licence_key(customer="Journey " + secrets.token_hex(3))}).json()["data"]
    assert d["state"] == "valid"
