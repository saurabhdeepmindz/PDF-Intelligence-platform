"""
@file    test_tenant_settings_api.py
@module  EPIC-TEN-01 Tenant management, isolation and regions
@description Contract tests of the tenant-level configuration API (API-TEN-09, 10, 18, 04) against the running API in test mode.
             Each function carries its test case ID of docs/modules/TEN/testcases.
@story   US-TEN01-006
@ac      AC-TEN-07, AC-SEC-PADM-05-01, AC-SEC-PADM-05-02, AC-SEC-PADM-05-03, AC-SEC-PADM-05-05
"""
import secrets
import uuid

import pytest

from test_tenants_api import UNKNOWN_ID, assert_error


def test_TC_TEN01_006_C09_get_current_tenant_shows_defaults_as_defaults(api):
    t = api.make_tenant()
    r = api.as_tenant(t["id"], "GET", "/api/v1/tenants/current")
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert d["id"] == t["id"] and d["name"] == t["name"]
    s = d["settings"]
    assert set(s) >= {"enabled_modules", "limits", "retention", "branding", "time_zone", "setting_sources"}
    assert set(s["setting_sources"].values()) == {"platform_default"}
    assert s["time_zone"] == "Asia/Kolkata" and s["retention"]["restore_window_days"] == 30
    assert "created_by" not in d and "createdBy" not in d
    # no sign-in, and a platform administrator has no tenant of their own
    assert_error(api.call("GET", "/api/v1/tenants/current", None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", "/api/v1/tenants/current"), 403, "FORBIDDEN")  # the right is held; the rule refuses: no own tenant


def test_TC_TEN01_006_C10_update_current_tenant_changes_only_the_named_settings(api):
    t = api.make_tenant()
    r = api.as_tenant(t["id"], "PATCH", "/api/v1/tenants/current", {"max_console_users": 12, "product_name": "Alpha Reader", "enabled_modules": ["documents", "ai"]})
    assert r.status_code == 200, r.text
    s = r.json()["data"]["settings"]
    assert s["limits"]["max_console_users"] == 12 and s["branding"]["product_name"] == "Alpha Reader" and s["enabled_modules"] == ["documents", "ai"]
    assert s["setting_sources"]["max_console_users"] == "tenant" and s["setting_sources"]["time_zone"] == "platform_default"
    # read back: the change is kept and applies from now on
    again = api.as_tenant(t["id"], "GET", "/api/v1/tenants/current").json()["data"]["settings"]
    assert again["limits"]["max_console_users"] == 12
    # a reset sends the setting back to the platform default
    back = api.as_tenant(t["id"], "PATCH", "/api/v1/tenants/current", {"reset": ["product_name"]}).json()["data"]["settings"]
    assert back["setting_sources"]["product_name"] == "platform_default" and back["branding"]["product_name"] == "PDF Intelligence"


def test_TC_TEN01_006_S03_wrong_and_hostile_values_are_refused_with_the_field_named(api):
    t = api.make_tenant()
    path = "/api/v1/tenants/current"
    for body, fields in [
        ({"max_console_users": 0}, ["max_console_users"]),
        ({"product_name": "x'; DROP TABLE tenant_settings;--"}, ["product_name"]),
        ({"main_colour": "red"}, ["main_colour"]),
        ({"time_zone": "Mars/Olympus"}, ["time_zone"]),
        ({"enabled_modules": ["telepathy"]}, ["enabled_modules"]),
        ({"plan_id": UNKNOWN_ID}, ["plan_id"]),
        ({}, ["(body)"]),
    ]:
        err = assert_error(api.as_tenant(t["id"], "PATCH", path, body), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == fields, (body, err)
    assert_error(api.call("PATCH", path, f"{api.tenant}.{t['id']}", raw="{not json"), 422, "VALIDATION_FAILED")
    # nothing was saved by the refusals
    assert set(api.as_tenant(t["id"], "GET", path).json()["data"]["settings"]["setting_sources"].values()) == {"platform_default"}


def test_TC_TEN01_006_S05_the_same_idempotency_key_changes_settings_once(api):
    t = api.make_tenant()
    h = {"Idempotency-Key": secrets.token_hex(8)}
    a = api.as_tenant(t["id"], "PATCH", "/api/v1/tenants/current", {"max_documents_per_month": 777}, h)
    b = api.as_tenant(t["id"], "PATCH", "/api/v1/tenants/current", {"max_documents_per_month": 777}, h)
    assert a.status_code == b.status_code == 200
    assert a.json() == b.json()


def test_TC_TEN01_006_C18_export_returns_202_and_a_job_reference(api):
    t = api.make_tenant()
    r = api.as_tenant(t["id"], "POST", "/api/v1/tenants/current/exports", {"scope": "settings"}, {"Idempotency-Key": secrets.token_hex(8)})
    assert r.status_code == 202, r.text
    job = r.json()["data"]
    assert job["job_id"] and job["status_path"].endswith(job["job_id"])
    assert_error(api.as_tenant(t["id"], "POST", "/api/v1/tenants/current/exports", {"scope": "everything"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("POST", "/api/v1/tenants/current/exports", {"scope": "all"}), 403, "PERMISSION_DENIED")


def test_TC_TEN01_006_C04_a_platform_administrator_changes_a_named_tenant(api):
    t, other = api.make_tenant(), api.make_tenant()
    new_name = f"Renamed {secrets.token_hex(4)}"
    r = api.as_admin("PATCH", f"/api/v1/tenants/{t['id']}", {"restore_window_days": 60, "name": new_name})
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert d["name"] == new_name and d["settings"]["retention"]["restore_window_days"] == 60
    # the other tenant is untouched
    assert api.as_tenant(other["id"], "GET", "/api/v1/tenants/current").json()["data"]["settings"]["retention"]["restore_window_days"] == 30
    # a name already used is refused
    err = assert_error(api.as_admin("PATCH", f"/api/v1/tenants/{t['id']}", {"name": other["name"]}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["name"]
    assert_error(api.as_admin("PATCH", f"/api/v1/tenants/{UNKNOWN_ID}", {"restore_window_days": 5}), 404, "NOT_FOUND")
    assert_error(api.as_admin("PATCH", "/api/v1/tenants/not-an-id", {"restore_window_days": 5}), 422, "VALIDATION_FAILED")


def test_TC_TEN01_006_S01_S02_a_tenant_administrator_cannot_change_another_tenant(api):
    mine, other = api.make_tenant(), api.make_tenant()
    r = api.as_tenant(mine["id"], "PATCH", f"/api/v1/tenants/{other['id']}", {"restore_window_days": 5})
    assert_error(r, 403, "PERMISSION_DENIED")
    assert other["name"] not in r.text
    # an identifier in the body is not a way to reach another tenant: it is an unknown field
    assert_error(api.as_tenant(mine["id"], "PATCH", "/api/v1/tenants/current", {"tenant_id": other["id"], "restore_window_days": 5}), 422, "VALIDATION_FAILED")
    assert api.as_tenant(other["id"], "GET", "/api/v1/tenants/current").json()["data"]["settings"]["retention"]["restore_window_days"] == 30


def test_TC_TEN01_006_C09_C10_C18_C04_rate_limit_answers_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet (pending, same owner as TC-TEN01-004-C01..C08 429).")
