"""
@file    test_licences_api.py
@module  EPIC-USG-01 Usage metering, plans, quotas and billing export
@description Contract tests of licence management (API-USG-09, API-USG-10) against the running API in test mode.
             The test run makes its own key pair and gives the API the public key, so keys are checked the way an on-premise installation checks them.
@story   US-USG01-008
@ac      AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-04
"""
import secrets
import uuid

from test_tenants_api import assert_error

LICENCES = "/api/v1/usage/licences"
FIELDS = {"id", "customer", "features", "limits", "state", "days_left", "message", "issued_at", "expires_at", "activated_at", "version"}


def find(api, licence_id):
    """The licence in the list; the test database keeps every licence earlier runs made, so the list is read page by page."""
    path = LICENCES + "?limit=100"
    for _ in range(50):
        page = api.as_admin("GET", path).json()
        for x in page["data"]:
            if x["id"] == licence_id:
                return x
        if not page["meta"]["next_cursor"]:
            return None
        path = LICENCES + "?limit=100&cursor=" + page["meta"]["next_cursor"]
    return None


def test_TC_USG01_008_C01_a_signed_key_is_activated_and_listed_without_the_key(api):
    lid = str(uuid.uuid4())
    key = api.licence_key(customer="Activate " + secrets.token_hex(3), features=["search", "review"], limits={"storage_gb": 20})
    r = api.as_admin("PUT", f"{LICENCES}/{lid}", {"licence_key": key})
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert set(d) == FIELDS and d["features"] == ["search", "review"] and d["limits"] == {"storage_gb": 20}
    assert d["state"] == "valid" and d["version"] == 1 and d["message"] is None and d["days_left"] > 30
    assert key not in r.text
    listed = find(api, lid)
    assert listed == d and key not in str(listed)


def test_TC_USG01_008_C02_replacing_a_licence_keeps_the_record_and_raises_the_version(api):
    lid = str(uuid.uuid4())
    api.as_admin("PUT", f"{LICENCES}/{lid}", {"licence_key": api.licence_key(customer="First " + secrets.token_hex(3))})
    r = api.as_admin("PUT", f"{LICENCES}/{lid}", {"licence_key": api.licence_key(customer="Second " + secrets.token_hex(3), features=["webhooks"])})
    assert r.status_code == 200 and r.json()["data"]["version"] == 2 and r.json()["data"]["features"] == ["webhooks"]


def test_TC_USG01_008_C03_a_licence_near_its_date_warns_and_an_expired_one_is_refused(api):
    lid = str(uuid.uuid4())
    from datetime import datetime, timedelta, timezone
    soon = (datetime.now(timezone.utc) + timedelta(days=10)).strftime("%Y-%m-%dT%H:%M:%SZ")
    d = api.as_admin("PUT", f"{LICENCES}/{lid}", {"licence_key": api.licence_key(customer="Soon " + secrets.token_hex(3), expires_at=soon)}).json()["data"]
    assert d["state"] == "expiring" and d["message"].startswith("Expires in ") and 9 <= d["days_left"] <= 10
    assert_error(api.as_admin("PUT", f"{LICENCES}/{uuid.uuid4()}", {"licence_key": api.licence_key(customer="Old " + secrets.token_hex(3), expires_at="2026-01-02T00:00:00Z")}), 422, "LICENCE_EXPIRED")


def test_TC_USG01_008_C04_a_forged_key_and_a_reused_key_are_refused(api):
    key = api.licence_key(customer="Forge " + secrets.token_hex(3))
    head, body, sig = key.split(".")
    other = api.licence_key(customer="Other " + secrets.token_hex(3)).split(".")[1]
    r = api.as_admin("PUT", f"{LICENCES}/{uuid.uuid4()}", {"licence_key": f"{head}.{other}.{sig}"})
    assert_error(r, 422, "LICENCE_INVALID")
    assert [f["name"] for f in r.json()["error"]["fields"]] == ["licence_key"]
    first = str(uuid.uuid4())
    assert api.as_admin("PUT", f"{LICENCES}/{first}", {"licence_key": key}).status_code == 200
    assert_error(api.as_admin("PUT", f"{LICENCES}/{uuid.uuid4()}", {"licence_key": key}), 422, "LICENCE_IN_USE")


def test_TC_USG01_008_C05_only_the_platform_administrator_and_only_wellformed_requests(api):
    t = api.make_tenant()["id"]
    key = api.licence_key(customer="Access " + secrets.token_hex(3))
    assert_error(api.call("GET", LICENCES, None), 401, "UNAUTHENTICATED")
    assert_error(api.as_tenant(t, "GET", LICENCES), 403, "PERMISSION_DENIED")
    assert_error(api.as_tenant(t, "PUT", f"{LICENCES}/{uuid.uuid4()}", {"licence_key": key}), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("PUT", f"{LICENCES}/not-an-id", {"licence_key": key}), 422, "VALIDATION_FAILED")
    r = api.as_admin("PUT", f"{LICENCES}/{uuid.uuid4()}", {"licence_key": "x'; DROP TABLE licences; --", "extra": 1})
    assert_error(r, 422, "VALIDATION_FAILED")
    assert {f["name"] for f in r.json()["error"]["fields"]} == {"licence_key", "extra"}
    assert_error(api.as_admin("GET", LICENCES + "?limit=0"), 422, "VALIDATION_FAILED")


def test_TC_USG01_008_C06_a_repeated_key_has_no_second_effect(api):
    lid = str(uuid.uuid4())
    key = api.licence_key(customer="Repeat " + secrets.token_hex(3))
    h = {"Idempotency-Key": secrets.token_hex(8)}
    a = api.as_admin("PUT", f"{LICENCES}/{lid}", {"licence_key": key}, h)
    b = api.as_admin("PUT", f"{LICENCES}/{lid}", {"licence_key": key}, h)
    assert a.status_code == b.status_code == 200 and a.json() == b.json() and a.json()["data"]["version"] == 1
