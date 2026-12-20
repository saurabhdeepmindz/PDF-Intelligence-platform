"""
@file    test_engines_storage_api.py
@module  EPIC-DOC-01 Documents, versions and retention
@description Contract tests of the pluggable storage backends (US-DOC01-010): API-ENG-04 lists the backends, API-ENG-05 changes one or chooses it for the deployment, API-ENG-06 tests the connection.
             Only the platform administrator may use them; a secret is never shown.
@story   US-DOC01-010
@ac      AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
"""
import pytest

from test_tenants_api import assert_error

BASE = "/api/v1/engines/storage"


def backends(api):
    rows = api.as_admin("GET", BASE + "?limit=100").json()["data"]
    return {r["kind"]: r for r in rows}


@pytest.fixture
def keep_local_in_use(api):
    yield
    local = backends(api)["local"]
    if not local["active"]:
        api.as_admin("POST", f"{BASE}/{local['backend_id']}/test")
        api.as_admin("PATCH", f"{BASE}/{local['backend_id']}", {"active": True})
    nfs = backends(api)["nfs"]
    if nfs["enabled"]:
        api.as_admin("PATCH", f"{BASE}/{nfs['backend_id']}", {"enabled": False})


def test_TC_DOC01_010_C04_the_five_kinds_are_listed_with_the_local_disk_in_use_and_no_secret(api):
    r = api.as_admin("GET", BASE)
    assert r.status_code == 200, r.text
    rows = r.json()["data"]
    assert {x["kind"] for x in rows} == {"local", "nfs", "s3", "azure", "gcs"}
    assert [x["kind"] for x in rows if x["active"]] == ["local"]
    assert all(set(x) >= {"backend_id", "name", "settings", "has_secret", "enabled", "connector_built", "last_test"} for x in rows)
    assert "secret_sealed" not in r.text and "secretSealed" not in r.text
    assert {x["kind"]: x["connector_built"] for x in rows} == {"local": True, "nfs": True, "s3": False, "azure": False, "gcs": False}


def test_TC_DOC01_010_C04_b_the_list_is_read_in_pages_with_a_checked_cursor(api):
    first = api.as_admin("GET", BASE + "?limit=2").json()
    second = api.as_admin("GET", BASE + f"?limit=2&cursor={first['meta']['next_cursor']}").json()
    assert len(first["data"]) == 2 and len(second["data"]) == 2 and first["meta"]["next_cursor"]
    assert not {x["backend_id"] for x in first["data"]} & {x["backend_id"] for x in second["data"]}
    for q, name in (("?limit=101", "limit"), ("?cursor=garbage", "cursor"), ("?extra=1", "extra")):
        assert assert_error(api.as_admin("GET", BASE + q), 422, "VALIDATION_FAILED")["fields"][0]["name"] == name


def test_TC_DOC01_010_C05_a_storage_is_changed_tested_and_chosen_and_only_one_is_in_use(api, keep_local_in_use):
    nfs = backends(api)["nfs"]["backend_id"]
    r = api.as_admin("PATCH", f"{BASE}/{nfs}", {"name": "Shared NFS", "settings": {"path": str(api.storage_dir)}, "secret": "a-long-enough-secret", "enabled": True})
    assert r.status_code == 200, r.text
    got = r.json()["data"]
    assert got["has_secret"] is True and got["enabled"] is True and got["last_test"] is None and "a-long-enough-secret" not in r.text
    assert_error(api.as_admin("PATCH", f"{BASE}/{nfs}", {"active": True}), 422, "BACKEND_NOT_READY")
    t = api.as_admin("POST", f"{BASE}/{nfs}/test")
    assert t.status_code == 200 and t.json()["data"]["ok"] is True and t.json()["data"]["took_ms"] >= 0
    assert api.as_admin("PATCH", f"{BASE}/{nfs}", {"active": True}).json()["data"]["active"] is True
    rows = backends(api)
    assert [k for k, v in rows.items() if v["active"]] == ["nfs"] and rows["nfs"]["last_test"]["ok"] is True
    assert_error(api.as_admin("PATCH", f"{BASE}/{nfs}", {"enabled": False}), 422, "BACKEND_ACTIVE")
    assert_error(api.as_admin("PATCH", f"{BASE}/{nfs}", {"active": False}), 422, "VALIDATION_FAILED")


def test_TC_DOC01_010_C06_a_missing_folder_and_an_unbuilt_connector_are_reported_plainly(api):
    rows = backends(api)
    nfs, s3 = rows["nfs"]["backend_id"], rows["s3"]["backend_id"]
    if not rows["nfs"]["active"]:
        assert api.as_admin("PATCH", f"{BASE}/{nfs}", {"settings": {"path": str(api.storage_dir) + "/does-not-exist"}}).status_code == 200
        bad = api.as_admin("POST", f"{BASE}/{nfs}/test").json()["data"]
        assert bad["ok"] is False and "does not exist" in bad["message"]
    assert api.as_admin("PATCH", f"{BASE}/{s3}", {"settings": {"region": "ap-south-1", "bucket": "docs-bucket"}, "secret": "key-id:secret-value"}).status_code == 200
    out = api.as_admin("POST", f"{BASE}/{s3}/test").json()["data"]
    assert out["ok"] is False and "not built" in out["message"]
    assert api.as_admin("PATCH", f"{BASE}/{s3}", {"enabled": True}).status_code == 200
    assert_error(api.as_admin("PATCH", f"{BASE}/{s3}", {"active": True}), 422, "BACKEND_NOT_READY")
    assert api.as_admin("PATCH", f"{BASE}/{s3}", {"enabled": False}).status_code == 200


def test_TC_DOC01_010_C07_the_storage_in_use_cannot_be_changed_or_unchosen(api):
    local = backends(api)["local"]
    if not local["active"]:
        pytest.skip("another test left a different storage in use")
    assert_error(api.as_admin("PATCH", f"{BASE}/{local['backend_id']}", {"enabled": False}), 422, "BACKEND_ACTIVE")
    assert_error(api.as_admin("PATCH", f"{BASE}/{local['backend_id']}", {"secret": "another-secret-1"}), 422, "BACKEND_ACTIVE")


def test_TC_DOC01_010_S01_tenants_get_403_and_no_sign_in_gets_401(api):
    t = api.make_tenant()["id"]
    some = backends(api)["local"]["backend_id"]
    for method, path, body in (("GET", BASE, None), ("PATCH", f"{BASE}/{some}", {"enabled": True}), ("POST", f"{BASE}/{some}/test", None)):
        assert_error(api.as_tenant(t, method, path, body), 403, "PERMISSION_DENIED")
        assert_error(api.call(method, path, None, body), 401, "UNAUTHENTICATED")


def test_TC_DOC01_010_S02_bad_identifiers_fields_and_settings_are_refused_naming_the_field(api):
    rows = backends(api)
    nfs, s3 = rows["nfs"]["backend_id"], rows["s3"]["backend_id"]
    assert assert_error(api.as_admin("PATCH", f"{BASE}/not-an-id", {"enabled": True}), 422, "VALIDATION_FAILED")["fields"][0]["name"] == "backend_id"
    assert assert_error(api.as_admin("POST", f"{BASE}/not-an-id/test"), 422, "VALIDATION_FAILED")["fields"][0]["name"] == "backend_id"
    assert_error(api.as_admin("PATCH", f"{BASE}/00000000-0000-4000-8000-0000000005ff", {"enabled": True}), 404, "NOT_FOUND")
    for body, name in (({"extra": 1}, "extra"), ({"settings": {"path": "/mnt/../etc"}}, "path"), ({"secret": "short"}, "secret"), ({}, "(body)"), ({"name": "<script>"}, "name")):
        assert assert_error(api.as_admin("PATCH", f"{BASE}/{nfs}", body), 422, "VALIDATION_FAILED")["fields"][0]["name"] == name
    assert assert_error(api.as_admin("PATCH", f"{BASE}/{s3}", {"settings": {"region": "ap-south-1"}}), 422, "VALIDATION_FAILED")["fields"][0]["name"] == "bucket"
    assert_error(api.as_admin("PATCH", f"{BASE}/{nfs}", {"name": "Local disk"}), 422, "BACKEND_NAME_TAKEN")
