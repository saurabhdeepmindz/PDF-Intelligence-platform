"""
@file    test_guardrails_api.py
@module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
@description Contract tests of guardrails (API-AIG-15, API-AIG-16) against the running API in test mode.
             The platform setting is a floor for all tenants; a tenant can only make it stricter.
             The platform row is shared by all tests, so every test puts it back to the default.
@story   US-AIG01-012
@ac      AC-AIG-20, AC-AIG-21, AC-SEC-AIG-01 to AC-SEC-AIG-04
"""
import pytest

from test_tenants_api import assert_error

URL = "/api/v1/ai/guardrails"
DEFAULT = {"filter_rules": [], "masking_on": False, "masked_fields": [], "hidden_instructions_action": "flag"}


@pytest.fixture(autouse=True)
def platform_default(api):
    api.as_admin("PUT", URL, DEFAULT)
    yield
    api.as_admin("PUT", URL, DEFAULT)


def test_TC_AIG01_012_C01_the_platform_administrator_reads_and_changes_the_floor(api):
    first = api.as_admin("GET", URL).json()["data"]
    assert first["scope"] == "platform" and first["masking_on"] is False and first["filter_rules"] == []
    body = {"filter_rules": [{"category": "credentials", "action": "block"}], "masking_on": True, "masked_fields": ["email", "phone"]}
    r = api.as_admin("PUT", URL, body)
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert d["filter_rules"] == body["filter_rules"] and d["masked_fields"] == ["email", "phone"] and d["hidden_instructions_action"] == "flag"
    assert api.as_admin("GET", URL).json()["data"]["masking_on"] is True
    assert api.as_admin("PUT", URL, {"hidden_instructions_action": "block"}).json()["data"]["masking_on"] is True


def test_TC_AIG01_012_C02_a_tenant_can_only_make_the_floor_stricter(api):
    api.as_admin("PUT", URL, {"filter_rules": [{"category": "credentials", "action": "block"}], "hidden_instructions_action": "block"})
    t = api.make_tenant()["id"]
    r = api.as_tenant(t, "PUT", URL, {"filter_rules": [{"category": "credentials", "action": "flag"}, {"category": "personal_data", "action": "flag"}], "hidden_instructions_action": "flag"})
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert d["scope"] == "tenant" and d["hidden_instructions_action"] == "flag"
    assert d["effective"]["hidden_instructions_action"] == "block"
    assert d["effective"]["filter_rules"] == [{"category": "personal_data", "action": "flag"}, {"category": "credentials", "action": "block"}]
    other = api.make_tenant()["id"]
    seen = api.as_tenant(other, "GET", URL).json()["data"]
    assert seen["filter_rules"] == [] and seen["effective"]["filter_rules"] == [{"category": "credentials", "action": "block"}]


def test_TC_AIG01_012_C03_wrong_values_are_refused_naming_the_field(api):
    r = api.as_admin("PUT", URL, {"masking_on": True})
    assert_error(r, 422, "VALIDATION_FAILED")
    assert [f["name"] for f in r.json()["error"]["fields"]] == ["masked_fields"]
    r = api.as_admin("PUT", URL, {"filter_rules": [{"category": "rude", "action": "block"}], "colour": 1})
    assert_error(r, 422, "VALIDATION_FAILED")
    assert {f["name"] for f in r.json()["error"]["fields"]} == {"filter_rules[0].category", "colour"}
    assert_error(api.as_admin("PUT", URL, {}), 422, "VALIDATION_FAILED")
    assert api.as_admin("GET", URL).json()["data"]["masking_on"] is False


def test_TC_AIG01_012_C04_no_credential_or_wrong_role_is_refused(api):
    assert_error(api.call("GET", URL, None), 401, "UNAUTHENTICATED")
    assert_error(api.call("PUT", URL, None, DEFAULT), 401, "UNAUTHENTICATED")
