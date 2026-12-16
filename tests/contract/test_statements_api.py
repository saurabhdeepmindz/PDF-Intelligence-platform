"""
@file    test_statements_api.py
@module  EPIC-USG-01 Usage metering, plans, quotas and billing export
@description Contract tests of usage statements and their export (API-USG-07, API-USG-08) against the running API in test mode.
             Nothing counts yet and no scheduled job makes statements, so no statement exists over HTTP; what the operations answer for an empty platform, who may call them and what they refuse is tested here.
             The making of statements, adjustments and the export file are proven in the service and database tests.
@story   US-USG01-007
@ac      AC-USG-06, AC-USG-07, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-04
"""
import secrets
import uuid

from test_tenants_api import UNKNOWN_ID, assert_error

STATEMENTS = "/api/v1/usage/statements"
EXPORTS = STATEMENTS + "/exports"


def test_TC_USG01_007_C01_a_tenant_with_no_statement_gets_an_empty_page(api):
    t = api.make_tenant()["id"]
    r = api.as_tenant(t, "GET", STATEMENTS)
    assert r.status_code == 200 and r.json() == {"data": [], "meta": {"next_cursor": None}}
    assert api.as_admin("GET", STATEMENTS + f"?tenant_id={t}&period=2026-11").json()["data"] == []
    assert api.as_admin("GET", STATEMENTS + "?limit=5").status_code == 200


def test_TC_USG01_007_C02_an_export_of_a_month_with_no_statement_is_refused_with_the_field_named(api):
    t = api.make_tenant()["id"]
    r = api.as_tenant(t, "POST", EXPORTS, {"period": "2026-11"})
    assert_error(r, 422, "NO_STATEMENTS")
    assert [f["name"] for f in r.json()["error"]["fields"]] == ["period"]
    assert_error(api.as_admin("POST", EXPORTS, {"period": "2026-11", "format": "json"}), 422, "NO_STATEMENTS")


def test_TC_USG01_007_C03_a_tenant_cannot_reach_another_tenant(api):
    a = api.make_tenant()["id"]
    b = api.make_tenant()["id"]
    assert_error(api.as_tenant(a, "GET", STATEMENTS + f"?tenant_id={b}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "POST", EXPORTS, {"period": "2026-11", "tenant_id": b}), 404, "NOT_FOUND")
    assert_error(api.as_admin("GET", STATEMENTS + f"?tenant_id={UNKNOWN_ID}"), 404, "NOT_FOUND")
    assert_error(api.as_admin("POST", EXPORTS, {"period": "2026-11", "tenant_id": UNKNOWN_ID}), 404, "NOT_FOUND")


def test_TC_USG01_007_C04_wrong_requests_are_refused(api):
    assert_error(api.call("GET", STATEMENTS, None), 401, "UNAUTHENTICATED")
    assert_error(api.call("POST", EXPORTS, None, {"period": "2026-11"}), 401, "UNAUTHENTICATED")
    for q in ("?period=2026-13", "?tenant_id=not-an-id", "?limit=0", "?extra=1"):
        assert_error(api.as_admin("GET", STATEMENTS + q), 422, "VALIDATION_FAILED")
    r = api.as_admin("POST", EXPORTS, {"period": "next month", "format": "xml", "extra": 1})
    assert_error(r, 422, "VALIDATION_FAILED")
    assert {f["name"] for f in r.json()["error"]["fields"]} == {"period", "format", "extra"}
    assert_error(api.as_admin("POST", EXPORTS, {}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("POST", EXPORTS, None), 422, "VALIDATION_FAILED")


ADJUST = STATEMENTS + "/{}/adjustments"


def test_TC_USG01_010_C11_an_adjustment_needs_the_platform_administrator_and_a_statement(api):
    t = api.make_tenant()["id"]
    body = {"lines": [{"metric": "documents", "quantity": -1}], "reason": "Counted twice"}
    assert_error(api.call("POST", ADJUST.format(UNKNOWN_ID), None, body), 401, "UNAUTHENTICATED")
    assert_error(api.as_tenant(t, "POST", ADJUST.format(UNKNOWN_ID), body), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("POST", ADJUST.format(UNKNOWN_ID), body), 404, "NOT_FOUND")


def test_TC_USG01_010_C11_wrong_adjustments_are_refused_with_the_field_named(api):
    for bad in ({}, {"lines": [], "reason": "enough"}, {"lines": [{"metric": "documents", "quantity": 0}], "reason": "enough"},
                {"lines": [{"metric": "nothing", "quantity": 1}], "reason": "enough"}, {"lines": [{"metric": "documents", "quantity": 1}], "reason": "x"},
                {"lines": [{"metric": "documents", "quantity": 1}], "reason": "enough", "extra": 1}):
        assert_error(api.as_admin("POST", ADJUST.format(UNKNOWN_ID), bad), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("POST", ADJUST.format("not-an-id"), {"lines": [{"metric": "documents", "quantity": 1}], "reason": "enough"}), 422, "VALIDATION_FAILED")
