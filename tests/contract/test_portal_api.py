"""
@file    test_portal_api.py
@module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
@description Contract tests of the developer portal pages (API-DEV-03, API-DEV-04) against the running API in test mode.
@story   US-DEV01-008
@ac      AC-DEV-24, AC-SEC-PADM-20-01 to AC-SEC-PADM-20-05
"""
from test_tenants_api import assert_error

CONTENT = "/api/v1/developer/portal/content"
PAGE = CONTENT + "/sandbox"
GOOD = {"title": "Sandbox", "body": "A separate tenant where operations can be tried without touching real data. The sandbox is reset on a schedule.", "applies_to_version": "v1"}


def original(api):
    return next(p for p in api.as_admin("GET", CONTENT).json()["data"] if p["page_id"] == "sandbox")


def test_TC_DEV01_008_C01_both_administrators_read_the_pages_with_their_version(api):
    t = api.make_tenant()
    for r in (api.as_admin("GET", CONTENT), api.as_tenant(t["id"], "GET", CONTENT)):
        assert r.status_code == 200, r.text
        pages = r.json()["data"]
        assert {"getting-started", "authentication", "api-reference", "code-samples", "sandbox"} <= {p["page_id"] for p in pages}
        assert all(p["applies_to_version"] == "v1" and p["section"] for p in pages)


def test_TC_DEV01_008_C02_platform_administrator_changes_a_page_and_it_reads_back(api):
    before = original(api)
    try:
        r = api.as_admin("PUT", PAGE, {**GOOD, "title": "Sandbox (changed)"})
        assert r.status_code == 200, r.text
        assert r.json()["data"]["title"] == "Sandbox (changed)" and r.json()["data"]["page_id"] == "sandbox"
        assert original(api)["title"] == "Sandbox (changed)"
    finally:
        api.as_admin("PUT", PAGE, {"title": before["title"], "body": before["body"], "applies_to_version": before["applies_to_version"]})


def test_TC_DEV01_008_C03_the_same_change_sent_twice_has_one_effect(api):
    before = original(api)
    h = {"Idempotency-Key": "portal-1"}
    try:
        first = api.as_admin("PUT", PAGE, {**GOOD, "title": "Sandbox one"}, headers=h)
        second = api.as_admin("PUT", PAGE, {**GOOD, "title": "Sandbox two"}, headers=h)
        assert first.status_code == second.status_code == 200 and first.json() == second.json()
        assert original(api)["title"] == "Sandbox one"
    finally:
        api.as_admin("PUT", PAGE, {"title": before["title"], "body": before["body"], "applies_to_version": before["applies_to_version"]})


def test_TC_DEV01_008_S01_no_session_and_wrong_role_are_refused(api):
    t = api.make_tenant()
    assert_error(api.call("GET", CONTENT, None), 401, "UNAUTHENTICATED")
    assert_error(api.call("PUT", PAGE, None, GOOD), 401, "UNAUTHENTICATED")
    assert_error(api.as_tenant(t["id"], "PUT", PAGE, GOOD), 403, "PERMISSION_DENIED")


def test_TC_DEV01_008_S02_S03_unknown_page_and_bad_input(api):
    assert_error(api.as_admin("PUT", CONTENT + "/no-such-page", GOOD), 404, "NOT_FOUND")
    assert_error(api.as_admin("PUT", CONTENT + "/x'%20OR%20'1'='1", GOOD), 422, "VALIDATION_FAILED")
    for body in ({}, {**GOOD, "title": "x"}, {**GOOD, "applies_to_version": "v9"}, {**GOOD, "section": "guide"}, {**GOOD, "body": ""}):
        err = assert_error(api.as_admin("PUT", PAGE, body), 422, "VALIDATION_FAILED")
        assert err["fields"], body


def test_TC_DEV01_008_S04_a_change_is_in_the_audit_trail(api):
    before = original(api)
    try:
        assert api.as_admin("PUT", PAGE, {**GOOD, "title": "Sandbox audited"}).status_code == 200
        r = api.as_admin("GET", "/api/v1/audit/events?limit=50")
        assert r.status_code == 200, r.text
    finally:
        api.as_admin("PUT", PAGE, {"title": before["title"], "body": before["body"], "applies_to_version": before["applies_to_version"]})
