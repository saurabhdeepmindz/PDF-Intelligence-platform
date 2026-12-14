"""
@file    test_configurable_pipelines_api.py
@module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
@description Contract tests of configurable pipelines (API-PIP-03 copy, API-PIP-04 change) against the running API in test mode.
             A tenant copies a ready-made pipeline and changes its copy; a change of the steps is a new version; a ready-made
             pipeline is never changed; a tenant sees only its own copies.
@story   US-PIP01-006
@ac      AC-PIP-04, AC-PIP-05, AC-PIP-06, AC-SEC-PIP-01 to AC-SEC-PIP-04
"""
import secrets
import uuid

from test_tenants_api import UNKNOWN_ID, assert_error

PIPES = "/api/v1/pipelines"


def ready(api, tenant, name="scanned"):
    rows = api.as_tenant(tenant, "GET", PIPES + "?limit=100").json()["data"]
    return next(p for p in rows if p["name"] == name and p["predefined"])["id"]


def copy(api, tenant, name=None, source=None):
    r = api.as_tenant(tenant, "POST", f"{PIPES}/{source or ready(api, tenant)}/copy", {"name": name or f"Mine {secrets.token_hex(3)}"})
    assert r.status_code == 201, r.text
    return r.json()["data"]


def test_TC_PIP01_006_C01_a_tenant_copies_a_ready_made_pipeline_and_the_copy_is_its_own(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    c = copy(api, t, "My scanned")
    assert c["scope"] == "tenant" and c["predefined"] is False and c["version"] == 1 and c["copy_of"] == ready(api, t)
    assert [s["step"] for s in c["steps"]] == ["validate", "ocr", "extract", "structure"] and all(s["enabled"] for s in c["steps"])
    assert c["id"] in [p["id"] for p in api.as_tenant(t, "GET", PIPES + "?limit=100").json()["data"]]
    assert c["id"] not in [p["id"] for p in api.as_tenant(other, "GET", PIPES + "?limit=100").json()["data"]]
    assert_error(api.as_tenant(other, "GET", f"{PIPES}/{c['id']}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "POST", f"{PIPES}/{ready(api, t)}/copy", {"name": "my SCANNED"}), 422, "PIPELINE_NAME_TAKEN")


def test_TC_PIP01_006_C02_the_steps_can_be_switched_off_reordered_and_given_options_and_each_change_is_a_new_version(api):
    t = api.make_tenant()["id"]
    c = copy(api, t)
    steps = [{"step": "validate", "options": {"max_pages": 40}}, {"step": "ocr", "options": {"language": "hi"}}, {"step": "extract", "options": {"include_tables": True}}, {"step": "structure", "enabled": False}]
    r = api.as_tenant(t, "PUT", f"{PIPES}/{c['id']}", {"steps": steps})
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert d["version"] == 2 and d["steps"][1] == {"step": "ocr", "enabled": True, "options": {"language": "hi"}} and d["steps"][3]["enabled"] is False
    assert api.as_tenant(t, "PUT", f"{PIPES}/{c['id']}", {"name": "Renamed", "description": "Now described."}).json()["data"]["version"] == 2
    assert api.as_tenant(t, "GET", f"{PIPES}/{c['id']}").json()["data"]["name"] == "Renamed"
    assert api.as_tenant(t, "PUT", f"{PIPES}/{c['id']}", {"steps": steps[:3]}).json()["data"]["version"] == 3


def test_TC_PIP01_006_C03_steps_that_cannot_work_together_are_refused_with_the_reason(api):
    t = api.make_tenant()["id"]
    c = copy(api, t)
    r = api.as_tenant(t, "PUT", f"{PIPES}/{c['id']}", {"steps": [{"step": "publish"}, {"step": "extract"}]})
    err = assert_error(r, 422, "VALIDATION_FAILED")
    f = next(x for x in err["fields"] if x["name"] == "steps")
    assert "publish needs structure" in f["message"]
    assert api.as_tenant(t, "GET", f"{PIPES}/{c['id']}").json()["data"]["version"] == 1
    r = api.as_tenant(t, "PUT", f"{PIPES}/{c['id']}", {"steps": [{"step": "validate", "options": {"speed": 3}}]})
    assert [x["name"] for x in assert_error(r, 422, "VALIDATION_FAILED")["fields"]] == ["steps[0].options.speed"]


def test_TC_PIP01_006_C04_a_ready_made_pipeline_cannot_be_changed_and_another_tenants_copy_is_not_found(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    c = copy(api, t)
    assert_error(api.as_tenant(t, "PUT", f"{PIPES}/{ready(api, t)}", {"name": "hacked"}), 403, "FORBIDDEN")
    assert_error(api.as_tenant(other, "PUT", f"{PIPES}/{c['id']}", {"name": "hacked"}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(other, "POST", f"{PIPES}/{c['id']}/copy", {"name": "stolen"}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "PUT", f"{PIPES}/{UNKNOWN_ID}", {"name": "nothing"}), 404, "NOT_FOUND")
    assert api.as_tenant(other, "GET", f"{PIPES}/{ready(api, other)}").json()["data"]["name"] == "scanned"


def test_TC_PIP01_006_C05_a_run_uses_the_enabled_steps_and_the_version_of_the_moment(api):
    t = api.make_tenant()["id"]
    c = copy(api, t)
    api.as_tenant(t, "PUT", f"{PIPES}/{c['id']}", {"steps": [{"step": "validate"}, {"step": "ocr", "enabled": False}, {"step": "extract"}]})
    r = api.as_tenant(t, "POST", f"{PIPES}/{c['id']}/runs", {"document_ids": [str(uuid.uuid4())]})
    assert r.status_code == 202, r.text
    d = r.json()["data"]
    assert d["pipeline_version"] == 2 and [s["step"] for s in d["jobs"][0]["steps"]] == ["validate", "extract"]


def test_TC_PIP01_006_C06_wrong_bodies_the_platform_administrator_and_no_sign_in_are_refused(api):
    t = api.make_tenant()["id"]
    c = copy(api, t)
    assert_error(api.as_tenant(t, "PUT", f"{PIPES}/{c['id']}", {}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "PUT", f"{PIPES}/{c['id']}", {"colour": 1}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "POST", f"{PIPES}/{ready(api, t)}/copy", {}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PUT", f"{PIPES}/{c['id']}", {"name": "x1"}), 403, "FORBIDDEN")
    assert_error(api.as_admin("POST", f"{PIPES}/{ready(api, t)}/copy", {"name": "x1"}), 403, "FORBIDDEN")
    assert_error(api.call("PUT", f"{PIPES}/{c['id']}", None, {"name": "x1"}), 401, "UNAUTHENTICATED")
    assert_error(api.call("POST", f"{PIPES}/{c['id']}/copy", None, {"name": "x1"}), 401, "UNAUTHENTICATED")
