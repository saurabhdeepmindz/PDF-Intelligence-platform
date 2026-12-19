"""
@file    test_documents_protect_api.py
@module  EPIC-OPS-01 PDF core operations
@description Contract tests of password protection (US-OPS01-005): API-DOC-23 encrypts a document, opens an encrypted one or sets print, copy and edit rights; the answer is 202 with the job and
             the action. A password is never repeated in an answer, an error or the audit entry. The worker is not built yet, so the tests check the request, the refusals and the audit entry.
@story   US-OPS01-005
@ac      AC-OPS-17, AC-OPS-18, AC-OPS-19, AC-OPS-20, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
"""
import uuid

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_validation_api import WITH_SCRIPT, send
from test_tenants_api import UNKNOWN_ID, assert_error

SECRET = "Tr0ub4dor&3-secret"
OWNER = "Own3r-pass-word"


def protect(doc):
    return f"{DOCS}/{doc}/operations/protect"


def test_TC_OPS01_005_C01_encrypting_with_a_password_gives_a_job(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    r = api.as_tenant(t, "POST", protect(d), {"action": "encrypt", "user_password": SECRET})
    assert r.status_code == 202, r.text
    assert r.json()["data"]["action"] == "encrypt" and r.json()["data"]["job_id"]
    assert SECRET not in r.text


def test_TC_OPS01_005_C02_opening_an_encrypted_file_and_setting_rights_are_accepted(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for body in ({"action": "decrypt", "password": SECRET}, {"action": "permissions", "owner_password": OWNER, "permissions": {"print": False, "copy": False}},
                 {"action": "encrypt", "user_password": SECRET, "owner_password": OWNER, "permissions": {"edit": False}}):
        assert api.as_tenant(t, "POST", protect(d), body).status_code == 202, body


def test_TC_OPS01_005_C03_a_password_is_never_written_to_the_audit_entry(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    job = api.as_tenant(t, "POST", protect(d), {"action": "encrypt", "user_password": SECRET, "owner_password": OWNER, "permissions": {"copy": False}}).json()["data"]["job_id"]
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.protect&limit=20").json()["data"]
    assert rows[0]["target_id"] == job and rows[0]["detail"]["action"] == "encrypt" and rows[0]["detail"]["has_owner_key"] is True
    assert SECRET not in str(rows) and OWNER not in str(rows)
    one = api.as_tenant(t, "GET", f"{DOCS}/operations/{job}")
    assert one.json()["data"]["kind"] == "protect" and SECRET not in one.text and OWNER not in one.text


def test_TC_OPS01_005_C04_the_original_is_unchanged(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    before = api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"]
    api.as_tenant(t, "POST", protect(d), {"action": "decrypt", "password": SECRET})
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"] == before


def test_TC_OPS01_005_C05_a_wrong_request_is_refused_naming_the_field_and_not_repeating_the_password(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    cases = (({}, "action"), ({"action": "lock"}, "action"), ({"action": "encrypt"}, "user_password"), ({"action": "encrypt", "user_password": "abc"}, "user_password"),
             ({"action": "encrypt", "user_password": SECRET, "owner_password": SECRET}, "owner_password"), ({"action": "decrypt"}, "password"),
             ({"action": "decrypt", "password": SECRET, "extra": 1}, "extra"), ({"action": "permissions", "permissions": {"print": False}}, "owner_password"),
             ({"action": "permissions", "owner_password": OWNER, "permissions": {"run": True}}, "permissions.run"))
    for body, name in cases:
        r = api.as_tenant(t, "POST", protect(d), body)
        err = assert_error(r, 422, "VALIDATION_FAILED")
        assert err["fields"][0]["name"] == name, (body, err)
        assert SECRET not in r.text and OWNER not in r.text


def test_TC_OPS01_005_C06_a_document_in_quarantine_cannot_be_protected(api):
    t = api.make_tenant()["id"]
    bad = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    err = assert_error(api.as_tenant(t, "POST", protect(bad), {"action": "decrypt", "password": SECRET}), 422, "VALIDATION_FAILED")
    assert err["fields"] == [{"name": "document_id", "message": "is in quarantine and cannot be used"}]


def test_TC_OPS01_005_C07_another_tenant_and_a_missing_document_are_not_found(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t)
    body = {"action": "decrypt", "password": SECRET}
    assert_error(api.as_tenant(other, "POST", protect(d), body), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "POST", protect(UNKNOWN_ID), body), 404, "NOT_FOUND")


def test_TC_OPS01_005_C08_a_repeat_with_the_same_key_gives_the_first_job(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    h = {"Idempotency-Key": uuid.uuid4().hex}
    body = {"action": "decrypt", "password": SECRET}
    assert api.as_tenant(t, "POST", protect(d), body, h).json() == api.as_tenant(t, "POST", protect(d), body, h).json()


def test_TC_OPS01_005_C09_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    body = {"action": "decrypt", "password": SECRET}
    assert_error(api.call("POST", protect(d), None, body), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", protect(d), body), 403, "PERMISSION_DENIED")
