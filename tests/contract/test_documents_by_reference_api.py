"""
@file    test_documents_by_reference_api.py
@module  EPIC-ING-01 Document ingestion, batches and connectors
@description Contract tests of ingest by reference, API-DOC-05 (US-ING01-004). The test environment answers for the made-up host
             files.example.test and never uses the network. The hosts a tenant may use are the tenant setting allowed_source_hosts (API-TEN-10).
@story   US-ING01-004
@ac      AC-ING-16, AC-ING-17, AC-ING-18, AC-ING-19, AC-SEC-ING-01, AC-SEC-ING-02
"""
from test_documents_status_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

CURRENT = "/api/v1/tenants/current"
REF = DOCS + "/by-reference"
HOST = "files.example.test"


def tenant(api, hosts=HOST):
    t = api.make_tenant()["id"]
    if hosts:
        assert api.as_tenant(t, "PATCH", CURRENT, {"allowed_source_hosts": hosts}).status_code == 200
    return t


def ingest(api, t, path="/ok.pdf", **over):
    return api.as_tenant(t, "POST", REF, {"url": f"https://{HOST}{path}", "title": "From an address", **over})


def test_TC_ING01_004_C01_a_document_is_fetched_from_an_allowed_address_and_followed_like_any_upload(api):
    t = tenant(api)
    r = ingest(api, t)
    assert r.status_code == 202, r.text
    d = r.json()["data"]
    assert set(d) >= {"document_id", "job_id", "status_path"} and d["job_id"]
    job = api.as_tenant(t, "GET", f"/api/v1/jobs/{d['job_id']}")
    assert job.status_code == 200 and job.json()["data"]["document_id"] == d["document_id"]
    st = api.as_tenant(t, "GET", d["status_path"]).json()["data"]
    assert st["status"] == "Queued"


def test_TC_ING01_004_C02_only_hosts_the_tenant_allowed_are_used(api):
    t = tenant(api, hosts=None)
    err = assert_error(ingest(api, t), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["url"] and "may use" in err["fields"][0]["message"]
    assert api.as_tenant(t, "PATCH", CURRENT, {"allowed_source_hosts": "other.example.test"}).status_code == 200
    assert_error(ingest(api, t), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "PATCH", CURRENT, {"allowed_source_hosts": "*.example.test"}).status_code == 200
    assert ingest(api, t).status_code == 202


def test_TC_ING01_004_C03_the_credential_is_sent_in_the_body_only_and_is_used_for_the_fetch(api):
    t = tenant(api)
    assert ingest(api, t, "/token.pdf").json()["data"]["job_id"] is None  # refused by the source: a Failed document
    ok = ingest(api, t, "/token.pdf", access_token="test-token")
    assert ok.status_code == 202 and ok.json()["data"]["job_id"], ok.text
    assert "test-token" not in ok.text
    err = assert_error(api.as_tenant(t, "POST", REF, {"url": f"https://user:pw@{HOST}/ok.pdf", "title": "x"}), 422, "VALIDATION_FAILED")
    assert "user name" in err["fields"][0]["message"]


def test_TC_ING01_004_C04_a_source_that_fails_or_gives_no_pdf_ends_in_a_failed_document_with_a_reason(api):
    t = tenant(api)
    for path, reason in (("/missing.pdf", "404"), ("/page.html", "not a PDF"), ("/nowhere.pdf", "could not be reached")):
        r = ingest(api, t, path)
        assert r.status_code == 202, r.text
        d = r.json()["data"]
        assert d["job_id"] is None
        st = api.as_tenant(t, "GET", d["status_path"]).json()["data"]
        assert st["status"] == "Failed" and reason in st["reason"], (path, st)


def test_TC_ING01_004_C05_addresses_that_could_reach_the_inside_of_the_network_are_refused(api):
    t = tenant(api, hosts="localhost, 127.0.0.1, files.example.test")
    for url in ("https://127.0.0.1/a.pdf", "https://[::1]/a.pdf", "https://169.254.169.254/latest", "http://files.example.test/ok.pdf", "ftp://files.example.test/ok.pdf", "https://files.example.test:8443/ok.pdf", "file:///etc/passwd"):
        err = assert_error(api.as_tenant(t, "POST", REF, {"url": url, "title": "x"}), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == ["url"], url


def test_TC_ING01_004_C06_the_duplicate_choice_applies_to_a_fetched_file(api):
    t = tenant(api)
    assert api.as_tenant(t, "PATCH", CURRENT, {"duplicate_policy": "refuse"}).status_code == 200
    assert ingest(api, t).status_code == 202
    assert_error(ingest(api, t), 409, "DUPLICATE_DOCUMENT")
    assert ingest(api, t, "/other.pdf").status_code == 202


def test_TC_ING01_004_S01_wrong_bodies_and_callers_are_refused(api):
    t = tenant(api)
    assert_error(api.as_tenant(t, "POST", REF, {"title": "x"}), 422, "VALIDATION_FAILED")
    assert_error(ingest(api, t, extra="field"), 422, "VALIDATION_FAILED")
    assert_error(ingest(api, t, profile="secret"), 422, "VALIDATION_FAILED")
    assert api.call("POST", REF, None, {"url": f"https://{HOST}/ok.pdf", "title": "x"}).status_code == 401
    assert api.as_admin("POST", REF, {"url": f"https://{HOST}/ok.pdf", "title": "x"}).status_code == 403


def test_TC_ING01_004_S02_only_host_names_are_accepted_in_the_allowed_list(api):
    t = api.make_tenant()["id"]
    err = assert_error(api.as_tenant(t, "PATCH", CURRENT, {"allowed_source_hosts": "bad;host"}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in err["fields"]] == ["allowed_source_hosts"]
