"""
@file    test_audit_trail_api.py
@module  EPIC-AUD-01 Audit and analytics
@description Contract tests of the audit trail search and export (API-AUD-01, API-AUD-02) against the running API in test mode.
             The trail is real here: what the tests do (making tenants, refused calls) is written to it and read back.
@story   US-AUD01-004
@ac      AC-SEC-PADM-18-01, AC-SEC-PADM-18-02, AC-SEC-PADM-18-03, AC-SEC-PADM-18-04, AC-SEC-PADM-18-05
"""
import json
import secrets
import uuid

from test_tenants_api import UNKNOWN_ID, assert_error

EVENTS = "/api/v1/audit/events"
EXPORTS = "/api/v1/audit/exports"
KEYS = {"id", "at", "tenant_id", "actor_id", "action", "result", "target_id", "detail", "hash"}


def test_TC_AUD01_004_C01_the_platform_administrator_reads_the_trail_of_what_was_done(api):
    t = api.make_tenant()["id"]
    r = api.as_admin("GET", EVENTS + f"?tenant_id={t}&limit=50")
    assert r.status_code == 200, r.text
    rows = r.json()["data"]
    assert rows and all(set(x) >= KEYS and x["tenant_id"] == t for x in rows)
    assert [x["at"] for x in rows] == sorted((x["at"] for x in rows), reverse=True)
    assert all(len(x["hash"]) == 64 for x in rows)


def test_TC_AUD01_004_C02_a_tenant_administrator_reads_only_its_own_trail(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    api.as_tenant(a, "GET", "/api/v1/usage/summary")
    mine = api.as_tenant(a, "GET", EVENTS + "?limit=100").json()["data"]
    assert mine and {x["tenant_id"] for x in mine} == {a}
    assert_error(api.as_tenant(a, "GET", EVENTS + f"?tenant_id={b}"), 404, "NOT_FOUND")
    assert_error(api.as_admin("GET", EVENTS + f"?tenant_id={UNKNOWN_ID}"), 404, "NOT_FOUND")


def test_TC_AUD01_004_C03_a_refused_call_is_recorded_and_can_be_found_by_who_what_result_and_time(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "POST", "/api/v1/usage/statements/exports", {"period": "next month"})   # refused: wrong month
    found = api.as_tenant(t, "GET", EVENTS + "?result=refused&action=usage.&limit=100").json()["data"]
    assert found and all(x["result"] == "refused" and x["action"].startswith("usage.") for x in found)
    assert "next month" not in json.dumps(found)
    who = found[0]["actor_id"]
    assert all(x["actor_id"] == who for x in api.as_tenant(t, "GET", EVENTS + f"?actor_id={who}&limit=100").json()["data"])
    assert api.as_tenant(t, "GET", EVENTS + "?from=2099-01-01").json()["data"] == []
    assert api.as_tenant(t, "GET", EVENTS + "?from=2020-01-01&to=2099-12-31").json()["data"]


def test_TC_AUD01_004_C04_the_trail_is_paged_newest_first_without_repeats(api):
    t = api.make_tenant()["id"]
    for _ in range(3):
        api.as_tenant(t, "POST", "/api/v1/usage/statements/exports", {"period": "bad"})   # each refusal is one line of the trail
    seen, path = [], EVENTS + "?limit=2"
    for _ in range(20):
        page = api.as_tenant(t, "GET", path).json()
        seen += [x["id"] for x in page["data"]]
        if not page["meta"]["next_cursor"]:
            break
        path = EVENTS + "?limit=2&cursor=" + page["meta"]["next_cursor"]
    assert len(seen) == len(set(seen)) >= 3
    assert_error(api.as_tenant(t, "GET", EVENTS + "?cursor=bm9wZQ"), 422, "VALIDATION_FAILED")


def test_TC_AUD01_004_C05_an_export_starts_one_job_and_a_repeated_key_starts_no_second(api):
    t = api.make_tenant()["id"]
    r = api.as_tenant(t, "POST", EXPORTS, {"format": "json"})
    assert r.status_code == 202, r.text
    d = r.json()["data"]
    assert d["job_id"] and d["format"] == "json" and d["tenant_id"] == t and d["events"] >= 1
    h = {"Idempotency-Key": uuid.uuid4().hex}
    one = api.as_admin("POST", EXPORTS, {}, h).json()
    two = api.as_admin("POST", EXPORTS, {}, h).json()
    assert one == two and one["data"]["format"] == "csv"


def test_TC_AUD01_004_C06_access_and_wrong_requests(api):
    t = api.make_tenant()["id"]
    for method, path, body in (("GET", EVENTS, None), ("POST", EXPORTS, {})):
        assert_error(api.call(method, path, None, body), 401, "UNAUTHENTICATED")
        assert_error(api.call(method, path, "not-a-real-token", body), 401, "UNAUTHENTICATED")
    for q in ("limit=0", "limit=abc", "extra=1", "tenant_id=x", "result=maybe", "from=2026-02-30", "from=2026-12-09&to=2026-12-01", "actor_id=x%27%20OR%20%271%27=%271", "action=%3Cscript%3E"):
        assert_error(api.as_admin("GET", EVENTS + "?" + q), 422, "VALIDATION_FAILED")
    r = api.as_admin("POST", EXPORTS, {"format": "xml", "extra": 1})
    assert {f["name"] for f in assert_error(r, 422, "VALIDATION_FAILED")["fields"]} == {"format", "extra"}
    assert_error(api.as_tenant(t, "POST", EXPORTS, {"tenant_id": str(uuid.uuid4())}), 404, "NOT_FOUND")
    assert api.as_tenant(t, "GET", EVENTS).status_code == 200 and secrets.token_hex(1)
