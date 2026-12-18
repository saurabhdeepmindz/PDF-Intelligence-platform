"""
@file    test_documents_duplicates_api.py
@module  EPIC-ING-01 Document ingestion, batches and connectors
@description Contract tests of duplicate detection (US-ING01-008). The rules have no route of their own: they run inside the upload
             routes (API-DOC-01, API-DOC-04) and follow the tenant setting duplicate_policy (API-TEN-10).
@story   US-ING01-008
@ac      AC-ING-33, AC-ING-35, AC-ING-36, AC-ING-37
"""
from test_documents_resumable_api import BODY, complete, put_part, start
from test_documents_upload_api import tenant_token, upload
from test_tenants_api import assert_error

CURRENT = "/api/v1/tenants/current"


def policy(api, t, value):
    assert api.as_tenant(t, "PATCH", CURRENT, {"duplicate_policy": value}).status_code == 200


def send(api, t, title="Report"):
    return upload(api, tenant_token(api, t), {"title": title})


def test_TC_ING01_008_C01_by_default_an_identical_file_is_kept_and_the_answer_names_the_first_document(api):
    t = api.make_tenant()["id"]
    first = send(api, t)
    assert first.status_code == 202 and first.json()["data"]["duplicate_of"] is None
    second = send(api, t, "Report again")
    assert second.status_code == 202, second.text
    d = second.json()["data"]
    assert d["duplicate_of"] == first.json()["data"]["document_id"] and d["document_id"] != d["duplicate_of"] and d["linked"] is False


def test_TC_ING01_008_C02_refuse_stops_the_second_upload_and_names_the_existing_document(api):
    t = api.make_tenant()["id"]
    policy(api, t, "refuse")
    first = send(api, t).json()["data"]["document_id"]
    body = assert_error(send(api, t), 409, "DUPLICATE_DOCUMENT")
    assert first in body["message"]
    # a different file is not a duplicate
    other = upload(api, tenant_token(api, t), {"title": "Other"}, files={"file": ("o.pdf", b"%PDF-1.7\nother content\n%%EOF\n", "application/pdf")})
    assert other.status_code == 202, other.text


def test_TC_ING01_008_C03_new_version_keeps_the_second_file_as_the_next_version_of_the_first(api):
    t = api.make_tenant()["id"]
    policy(api, t, "new_version")
    first = send(api, t).json()["data"]
    second = send(api, t).json()["data"]
    assert second["duplicate_of"] == first["document_id"] and second["document_id"] != first["document_id"]
    assert api.as_tenant(t, "GET", f"/api/v1/documents/{second['document_id']}/status").status_code == 200


def test_TC_ING01_008_C04_link_answers_with_the_first_document_and_keeps_nothing_new(api):
    t = api.make_tenant()["id"]
    policy(api, t, "link")
    first = send(api, t).json()["data"]
    second = send(api, t)
    assert second.status_code == 202, second.text
    d = second.json()["data"]
    assert d["document_id"] == first["document_id"] and d["duplicate_of"] == first["document_id"] and d["linked"] is True
    assert d["job_id"] == first["job_id"]


def test_TC_ING01_008_C05_a_large_upload_that_ends_in_an_identical_file_follows_the_same_choice(api):
    t = api.make_tenant()["id"]
    policy(api, t, "refuse")
    first = send(api, t)  # the small file differs from BODY; send BODY itself through the resumable route twice
    assert first.status_code == 202
    for expected in (202, 409):
        s = start(api, t).json()["data"]
        for n in (1, 2, 3):
            if (n - 1) * 256 * 1024 < len(BODY):
                assert put_part(api, t, s["upload_id"], n, BODY[(n - 1) * 256 * 1024: n * 256 * 1024]).status_code == 200
        assert complete(api, t, s["upload_id"]).status_code == expected


def test_TC_ING01_008_S01_documents_of_different_tenants_are_never_compared(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    policy(api, b, "refuse")
    assert send(api, a).status_code == 202
    ok = send(api, b)
    assert ok.status_code == 202 and ok.json()["data"]["duplicate_of"] is None


def test_TC_ING01_008_S02_only_known_choices_are_accepted(api):
    t = api.make_tenant()["id"]
    err = assert_error(api.as_tenant(t, "PATCH", CURRENT, {"duplicate_policy": "delete_old"}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["duplicate_policy"]
