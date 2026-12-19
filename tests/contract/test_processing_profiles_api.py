"""
@file    test_processing_profiles_api.py
@module  EPIC-ING-01 Document ingestion, batches and connectors
@description Contract tests of the processing profile list (API-PIP-06) and of the tenant ingestion settings (default profile,
             largest file, duplicate choice) that change what an upload may do. The settings are changed with API-TEN-10 and read with API-TEN-09.
@story   US-ING01-007
@ac      AC-ING-29, AC-ING-30, AC-ING-31, AC-ING-32
"""
from test_documents_upload_api import tenant_token, upload
from test_tenants_api import assert_error

PROFILES = "/api/v1/pipelines/profiles"
CURRENT = "/api/v1/tenants/current"
CODES = ["extract_only", "extract_and_structure", "scanned_extract_only", "scanned_extract_and_structure", "reviewed", "scanned_reviewed"]


def listed(api, t):
    r = api.as_tenant(t, "GET", PROFILES)
    assert r.status_code == 200, r.text
    return {p["profile_id"]: p for p in r.json()["data"]}


def test_TC_ING01_007_C01_the_ready_made_profiles_are_listed_with_their_steps_and_the_default(api):
    t = api.make_tenant()["id"]
    got = listed(api, t)
    assert list(got) == CODES
    assert got["extract_only"]["steps"] == ["validate", "extract"] and got["extract_only"]["name"] == "Extract only"
    assert got["extract_and_structure"]["is_default"] is True and sum(p["is_default"] for p in got.values()) == 1
    assert all(got[c]["pipeline_id"] for c in CODES)


def test_TC_ING01_007_C02_a_profile_that_needs_the_workflows_module_is_marked_not_allowed_until_it_is_switched_on(api):
    t = api.make_tenant()["id"]
    assert [c for c, p in listed(api, t).items() if not p["allowed"]] == ["reviewed", "scanned_reviewed"]
    r = api.as_tenant(t, "PATCH", CURRENT, {"enabled_modules": ["documents", "workflows"]})
    assert r.status_code == 200, r.text
    assert all(p["allowed"] for p in listed(api, t).values())


def test_TC_ING01_007_C03_the_tenant_default_profile_applies_when_an_upload_names_none(api):
    t = api.make_tenant()["id"]
    r = api.as_tenant(t, "PATCH", CURRENT, {"default_profile": "scanned_extract_only"})
    assert r.status_code == 200 and r.json()["data"]["settings"]["ingestion"]["default_profile"] == "scanned_extract_only"
    assert listed(api, t)["scanned_extract_only"]["is_default"] is True
    ok = upload(api, tenant_token(api, t), {"title": "Scan"})
    assert ok.status_code == 202, ok.text
    job = api.as_tenant(t, "GET", f"/api/v1/jobs/{ok.json()['data']['job_id']}").json()["data"]
    assert [s["step"] for s in job["steps"]] == ["validate", "ocr", "extract"]


def test_TC_ING01_007_C04_a_profile_the_tenant_may_not_use_is_refused_at_upload_with_a_reason(api):
    t = api.make_tenant()["id"]
    body = assert_error(upload(api, tenant_token(api, t), {"title": "Doc", "profile": "reviewed"}), 422, "VALIDATION_FAILED")
    assert [(f["name"], f["message"]) for f in body["fields"]] == [("profile", "is not available for this tenant")]


def test_TC_ING01_007_C05_the_largest_file_is_a_tenant_setting_and_never_above_the_platform_limit(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["ingestion"]["max_upload_mb"] == 100
    assert api.as_tenant(t, "PATCH", CURRENT, {"max_upload_mb": 1}).status_code == 200
    big = b"%PDF-1.7\n" + b"0" * (1024 * 1024 + 10)
    assert upload(api, tenant_token(api, t), {"title": "Big"}, files={"file": ("big.pdf", big, "application/pdf")}).status_code == 413
    for bad in (0, 501, 1.5, "5"):
        err = assert_error(api.as_tenant(t, "PATCH", CURRENT, {"max_upload_mb": bad}), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == ["max_upload_mb"], bad


def test_TC_ING01_007_C06_the_duplicate_choice_is_stored_and_only_known_values_are_accepted(api):
    t = api.make_tenant()["id"]
    ing = api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["ingestion"]
    assert ing["duplicate_policy"] == "allow" and ing["reuse_duplicate_results"] is False
    r = api.as_tenant(t, "PATCH", CURRENT, {"duplicate_policy": "refuse", "reuse_duplicate_results": True})
    assert r.json()["data"]["settings"]["ingestion"] == {"default_profile": "extract_and_structure", "max_upload_mb": 100, "duplicate_policy": "refuse", "reuse_duplicate_results": True, "allowed_source_hosts": "", "max_batch_files": 20, "max_batch_mb": 50, "max_pages": 2000, "conformance_standards": "pdfa,pdfua", "conformance_block": False}
    err = assert_error(api.as_tenant(t, "PATCH", CURRENT, {"duplicate_policy": "keep_both", "default_profile": "secret"}), 422, "VALIDATION_FAILED")
    assert {f["name"] for f in err["fields"]} == {"duplicate_policy", "default_profile"}


def test_TC_ING01_007_S01_the_list_needs_a_sign_in_and_the_settings_belong_to_one_tenant(api):
    assert api.call("GET", PROFILES, None).status_code == 401
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    api.as_tenant(a, "PATCH", CURRENT, {"default_profile": "extract_only"})
    assert listed(api, b)["extract_and_structure"]["is_default"] is True


def test_TC_ING01_007_C07_the_platform_administrator_sees_the_list_without_tenant_limits(api):
    r = api.as_admin("GET", PROFILES)
    assert r.status_code == 200, r.text
    assert [p["profile_id"] for p in r.json()["data"]] == CODES and all(p["allowed"] is None for p in r.json()["data"])
