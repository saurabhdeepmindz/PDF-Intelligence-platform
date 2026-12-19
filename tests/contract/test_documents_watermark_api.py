"""
@file    test_documents_watermark_api.py
@module  EPIC-OPS-01 PDF core operations
@description Contract tests of watermarking and stamping (US-OPS01-004): API-DOC-22 puts stamps (text or image watermark, header, footer, page number, Bates number) on the pages of a document;
             the answer is 202 with the job and the number of pages to stamp; the original is unchanged. The worker is not built yet, so the tests check the request, the refusals,
             the audit entry (which never holds the image) and what the operation route shows.
@story   US-OPS01-004
@ac      AC-OPS-13, AC-OPS-14, AC-OPS-15, AC-OPS-16, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
"""
import base64
import uuid

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_validation_api import WITH_SCRIPT, send
from test_tenants_api import UNKNOWN_ID, assert_error

PNG = base64.b64encode(bytes([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 1, 2, 3])).decode()
TEXT = {"kind": "text_watermark", "text": "CONFIDENTIAL"}


def stamp(doc):
    return f"{DOCS}/{doc}/operations/watermark"


def test_TC_OPS01_004_C01_a_text_watermark_gives_a_job_and_the_pages_stamped(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    r = api.as_tenant(t, "POST", stamp(d), {"stamps": [TEXT]})
    assert r.status_code == 202, r.text
    data = r.json()["data"]
    assert data["job_id"] and data["pages_stamped"] > 0


def test_TC_OPS01_004_C02_every_kind_of_stamp_is_accepted(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for s in (TEXT, {"kind": "image_watermark", "image_data": PNG}, {"kind": "header", "text": "Draft"}, {"kind": "footer", "text": "Page {page} of {total}"},
              {"kind": "page_number"}, {"kind": "bates", "prefix": "KCHSL-", "start": 100, "digits": 8}):
        assert api.as_tenant(t, "POST", stamp(d), {"stamps": [s]}).status_code == 202, s


def test_TC_OPS01_004_C03_position_size_and_transparency_are_chosen_by_the_caller(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    body = {"stamps": [{**TEXT, "position": "tiled", "font_size_pt": 24, "opacity_percent": 15, "rotation_degrees": -30, "colour": "#FF0000"}], "title": "Stamped copy"}
    assert api.as_tenant(t, "POST", stamp(d), body).status_code == 202
    bad = {"stamps": [{**TEXT, "opacity_percent": 0}]}
    err = assert_error(api.as_tenant(t, "POST", stamp(d), bad), 422, "VALIDATION_FAILED")
    assert err["fields"][0]["name"] == "stamps[0].opacity_percent"


def test_TC_OPS01_004_C04_the_original_is_unchanged_and_the_audit_entry_has_no_image(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    before = api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"]
    job = api.as_tenant(t, "POST", stamp(d), {"stamps": [{"kind": "image_watermark", "image_data": PNG}]}).json()["data"]["job_id"]
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"] == before
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.watermark&limit=20").json()["data"]
    assert rows[0]["target_id"] == job and rows[0]["detail"]["kinds"] == ["image_watermark"]
    assert PNG not in str(rows)


def test_TC_OPS01_004_C05_the_operation_route_shows_the_watermark_request(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    job = api.as_tenant(t, "POST", stamp(d), {"stamps": [TEXT]}).json()["data"]["job_id"]
    one = api.as_tenant(t, "GET", f"{DOCS}/operations/{job}").json()["data"]
    assert one["kind"] == "watermark" and one["state"] == "queued" and one["source_ids"] == [d]


def test_TC_OPS01_004_C06_a_wrong_request_is_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    cases = (({}, "stamps"), ({"stamps": []}, "stamps"), ({"stamps": [{"kind": "sticker"}]}, "stamps[0].kind"), ({"stamps": [{"kind": "text_watermark"}]}, "stamps[0].text"),
             ({"stamps": [{**TEXT, "position": "left"}]}, "stamps[0].position"), ({"stamps": [{"kind": "image_watermark", "image_data": "AAAA"}]}, "stamps[0].image_data"),
             ({"stamps": [TEXT], "extra": 1}, "extra"), ({"stamps": [TEXT], "pages": ["x"]}, "pages[0]"), ({"stamps": [{**TEXT, "text": "a {name}"}]}, "stamps[0].text"))
    for body, name in cases:
        err = assert_error(api.as_tenant(t, "POST", stamp(d), body), 422, "VALIDATION_FAILED")
        assert err["fields"][0]["name"] == name, (body, err)


def test_TC_OPS01_004_C07_a_page_range_outside_the_document_is_named(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    err = assert_error(api.as_tenant(t, "POST", stamp(d), {"stamps": [TEXT], "pages": ["1", "5000"]}), 422, "VALIDATION_FAILED")
    assert err["fields"][0]["name"] == "pages[1]"


def test_TC_OPS01_004_C08_a_document_in_quarantine_cannot_be_stamped(api):
    t = api.make_tenant()["id"]
    bad = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    err = assert_error(api.as_tenant(t, "POST", stamp(bad), {"stamps": [TEXT]}), 422, "VALIDATION_FAILED")
    assert err["fields"] == [{"name": "document_id", "message": "is in quarantine and cannot be used"}]


def test_TC_OPS01_004_C09_another_tenant_and_a_missing_document_are_not_found(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.as_tenant(other, "POST", stamp(d), {"stamps": [TEXT]}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "POST", stamp(UNKNOWN_ID), {"stamps": [TEXT]}), 404, "NOT_FOUND")


def test_TC_OPS01_004_C10_a_repeat_with_the_same_key_gives_the_first_job(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    h = {"Idempotency-Key": uuid.uuid4().hex}
    assert api.as_tenant(t, "POST", stamp(d), {"stamps": [TEXT]}, h).json() == api.as_tenant(t, "POST", stamp(d), {"stamps": [TEXT]}, h).json()


def test_TC_OPS01_004_C11_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.call("POST", stamp(d), None, {"stamps": [TEXT]}), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", stamp(d), {"stamps": [TEXT]}), 403, "PERMISSION_DENIED")
