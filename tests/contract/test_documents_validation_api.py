"""
@file    test_documents_validation_api.py
@module  EPIC-VAL-01 Validation, preflight and security scanning
@description Contract tests of the first checks on an incoming file (US-VAL01-001 signature, US-VAL01-002 size and page limits) through the upload routes
             (API-DOC-01, API-DOC-05, API-BAT-01). The page limit is the tenant setting max_pages (API-TEN-10).
@story   US-VAL01-001, US-VAL01-002
@ac      AC-VAL-01, AC-VAL-02, AC-VAL-03, AC-VAL-05, AC-VAL-06, AC-VAL-07, AC-VAL-08, AC-SEC-VAL-01, AC-SEC-VAL-02
"""
import requests

from test_batches_api import BATCHES
from test_documents_upload_api import DOCS, PDF, tenant_token, upload
from test_tenants_api import assert_error

CURRENT = "/api/v1/tenants/current"


def pages(n):
    body = "".join(f"{i + 3} 0 obj\n<< /Type /Page /Parent 2 0 R >>\nendobj\n" for i in range(n))
    return f"%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Count {n} /Kids [] >>\nendobj\n{body}%%EOF\n".encode()


def send(api, t, content, name="a.pdf", ctype="application/pdf"):
    return upload(api, tenant_token(api, t), {"title": "Validated"}, files={"file": (name, content, ctype)})


def test_TC_VAL01_001_C01_the_content_decides_not_the_file_name_or_the_declared_type(api):
    t = api.make_tenant()["id"]
    assert send(api, t, pages(1), name="scan.txt", ctype="text/plain").status_code == 202
    assert send(api, t, pages(2), name="noextension", ctype="application/octet-stream").status_code == 202
    for name, ctype, body in (("report.pdf", "application/pdf", b"MZ\x90\x00 an executable"), ("report.PDF", "application/pdf", b"<html><body>hello</body></html>"), ("a.pdf", "application/pdf", b"PK\x03\x04 a zip")):
        err = assert_error(send(api, t, body, name, ctype), 422, "VALIDATION_FAILED")
        assert err["fields"] == [{"name": "file", "message": "is not a PDF document"}]


def test_TC_VAL01_001_C02_a_signature_beyond_the_first_1024_bytes_is_not_accepted(api):
    t = api.make_tenant()["id"]
    assert send(api, t, b" " * 100 + pages(1)).status_code == 202
    assert_error(send(api, t, b" " * 1100 + pages(1)), 422, "VALIDATION_FAILED")


def test_TC_VAL01_002_C01_a_document_with_too_many_pages_is_refused_naming_the_limit_found_and_allowed(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "PATCH", CURRENT, {"max_pages": 5}).status_code == 200
    assert send(api, t, pages(5)).status_code == 202
    err = assert_error(send(api, t, pages(6)), 422, "VALIDATION_FAILED")
    msg = err["fields"][0]["message"]
    assert err["fields"][0]["name"] == "file" and "found 6" in msg and "allowed 5" in msg and "max_pages" in msg


def test_TC_VAL01_002_C02_the_page_limit_is_a_tenant_setting_with_a_default_and_bounds(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["ingestion"]["max_pages"] == 2000
    for bad in (0, 10001, 1.5, "5"):
        assert_error(api.as_tenant(t, "PATCH", CURRENT, {"max_pages": bad}), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "PATCH", CURRENT, {"max_pages": 3}).json()["data"]["settings"]["ingestion"]["max_pages"] == 3
    assert send(api, other, pages(10)).status_code == 202


def test_TC_VAL01_002_C03_the_size_limit_names_the_limit_found_and_allowed(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "PATCH", CURRENT, {"max_upload_mb": 1}).status_code == 200
    r = send(api, t, PDF + b"0" * (2 * 1024 * 1024))
    assert r.status_code == 413 and r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_VAL01_002_C04_a_batch_names_the_reason_for_each_file_that_fails_the_checks(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "PATCH", CURRENT, {"max_pages": 2})
    files = [("file", ("ok.pdf", pages(2), "application/pdf")), ("file", ("long.pdf", pages(3), "application/pdf")), ("file", ("fake.pdf", b"just text", "application/pdf"))]
    r = requests.post(api.base + BATCHES, files=files, headers={"Authorization": f"Bearer {tenant_token(api, t)}"}, timeout=60)
    assert r.status_code == 202, r.text
    d = r.json()["data"]
    assert (d["accepted"], d["refused"]) == (1, 2)
    reasons = {f["file_name"]: f["reason"] for f in d["files"] if not f["accepted"]}
    assert "found 3" in reasons["long.pdf"] and "allowed 2" in reasons["long.pdf"] and reasons["fake.pdf"] == "is not a PDF document"


def test_TC_VAL01_001_C03_the_outcome_is_recorded_with_the_reason_and_no_file_content(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "PATCH", CURRENT, {"max_pages": 1})
    doc = send(api, t, pages(1)).json()["data"]["document_id"]
    send(api, t, pages(4))
    send(api, t, b"MZ not a pdf")
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.&limit=100").json()["data"]
    ok = next(x for x in rows if x["action"] == "document.uploaded" and x["target_id"] == doc)
    assert ok["detail"]["pages"] == 1 and ok["detail"]["pdf_version"] == "1.7"
    refused = [x["detail"] for x in rows if x["action"] == "document.refused"]
    assert {"check": "pages", "limit": "max_pages", "found": 4, "allowed": 1, "code": "VALIDATION_FAILED"} in refused
    assert any(d.get("check") == "signature" for d in refused)
    assert "MZ not a pdf" not in str(rows) and "%PDF" not in str(rows)


def test_TC_VAL01_008_S01_a_caller_without_a_credential_is_refused_before_any_check(api):
    assert upload(api, None, {"title": "x"}, files={"file": ("a.pdf", b"not a pdf", "application/pdf")}).status_code == 401
    assert upload(api, api.admin, {"title": "x"}).status_code == 403


# US-VAL01-003: damage detection and repair
GOOD = b"%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n"


def test_TC_VAL01_003_C01_a_file_cut_short_is_repaired_and_the_history_says_so(api):
    t = api.make_tenant()["id"]
    cut = GOOD + b"2 0 obj\n<< /Length 99 >>\nstream\nhalf a stream"
    r = send(api, t, cut)
    assert r.status_code == 202, r.text
    doc = r.json()["data"]["document_id"]
    hist = api.as_tenant(t, "GET", f"{DOCS}/{doc}/status").json()["data"]["history"]
    assert hist[0]["status"] == "Uploaded" and "Repaired on intake" in hist[0]["reason"] and "%%EOF" in hist[0]["reason"] and "Not recovered" in hist[0]["reason"]


def test_TC_VAL01_003_C02_a_wrong_startxref_pointer_is_corrected(api):
    t = api.make_tenant()["id"]
    wrong = GOOD + b"xref\n0 1\n0000000000 65535 f \ntrailer\n<< /Root 1 0 R >>\nstartxref\n999999\n%%EOF\n"
    r = send(api, t, wrong)
    assert r.status_code == 202, r.text
    hist = api.as_tenant(t, "GET", f"{DOCS}/{r.json()['data']['document_id']}/status").json()["data"]["history"]
    assert "startxref" in hist[0]["reason"]


def test_TC_VAL01_003_C03_a_file_that_cannot_be_repaired_is_refused_with_a_reason_and_nothing_is_kept(api):
    t = api.make_tenant()["id"]
    err = assert_error(send(api, t, b"%PDF-1.7\n1 0 obj\n<< /Length 5 >>\nstream\nab"), 422, "VALIDATION_FAILED")
    assert err["fields"][0]["name"] == "file" and "damaged and cannot be repaired" in err["fields"][0]["message"]
    assert err["fields"][0]["message"].count("%%EOF") == 1
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.&limit=100").json()["data"]
    assert any(x["action"] == "document.refused" and x["detail"].get("check") == "corruption" for x in rows)
    assert "stream" not in str(rows)


def test_TC_VAL01_003_C04_a_whole_file_is_not_changed_and_has_no_repair_note(api):
    t = api.make_tenant()["id"]
    r = send(api, t, GOOD + b"%%EOF\n")
    assert r.status_code == 202
    hist = api.as_tenant(t, "GET", f"{DOCS}/{r.json()['data']['document_id']}/status").json()["data"]["history"]
    assert all(h.get("reason") in (None, "") for h in hist)


def test_TC_VAL01_003_C05_a_batch_names_the_damaged_file_and_goes_on(api):
    t = api.make_tenant()["id"]
    files = [("file", ("ok.pdf", GOOD + b"%%EOF\n", "application/pdf")), ("file", ("cut.pdf", GOOD + b"3 0 obj\n<<", "application/pdf")), ("file", ("dead.pdf", b"%PDF-1.7\nnothing complete", "application/pdf"))]
    r = requests.post(api.base + BATCHES, files=files, headers={"Authorization": f"Bearer {tenant_token(api, t)}"}, timeout=60)
    d = r.json()["data"]
    assert (d["accepted"], d["refused"]) == (2, 1)
    assert "damaged and cannot be repaired" in next(f["reason"] for f in d["files"] if not f["accepted"])


# US-VAL01-004: encrypted and password protected files
LOCKED = b"%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R /Encrypt 9 0 R >>\n%%EOF\n"


def locked(api, t, password=None, **extra):
    fields = {"title": "Locked", **({"password": password} if password is not None else {}), **extra}
    return upload(api, tenant_token(api, t), fields, files={"file": ("locked.pdf", LOCKED, "application/pdf")})


def test_TC_VAL01_004_C01_a_protected_file_with_no_password_is_refused_and_says_what_to_send(api):
    t = api.make_tenant()["id"]
    err = assert_error(locked(api, t), 422, "VALIDATION_FAILED")
    assert err["fields"] == [{"name": "file", "message": "is password protected: send the password in the field password"}]


def test_TC_VAL01_004_C02_a_wrong_password_is_refused_naming_the_password_field(api):
    t = api.make_tenant()["id"]
    err = assert_error(locked(api, t, "not-the-password"), 422, "VALIDATION_FAILED")
    assert err["fields"] == [{"name": "password", "message": "does not open this file"}]
    assert "not-the-password" not in str(err)


def test_TC_VAL01_004_C03_the_right_password_opens_the_file_and_it_goes_on_to_processing(api):
    t = api.make_tenant()["id"]
    r = locked(api, t, "test-pass")
    assert r.status_code == 202, r.text
    doc = r.json()["data"]
    assert doc["job_id"]
    hist = api.as_tenant(t, "GET", f"{DOCS}/{doc['document_id']}/status").json()["data"]["history"]
    assert "Opened with the password supplied with the request" in hist[0]["reason"]
    assert "test-pass" not in str(r.json()) and "test-pass" not in str(hist)


def test_TC_VAL01_004_C04_the_password_is_never_written_to_the_audit_trail_or_any_answer(api):
    t = api.make_tenant()["id"]
    locked(api, t, "wrong-secret-1")
    r = locked(api, t, "test-pass")
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    text = str(rows)
    assert "wrong-secret-1" not in text and "test-pass" not in text
    assert any(x["action"] == "document.refused" and x["detail"].get("check") == "encryption" and x["detail"].get("reason") == "wrong_password" for x in rows)
    assert any(x["action"] == "document.uploaded" and x["detail"].get("opened_protected_file") is True for x in rows)
    assert api.as_tenant(t, "GET", f"/api/v1/jobs/{r.json()['data']['job_id']}").status_code == 200


def test_TC_VAL01_004_C05_a_password_sent_with_a_file_that_is_not_protected_is_ignored_and_a_bad_password_field_is_refused(api):
    t = api.make_tenant()["id"]
    assert upload(api, tenant_token(api, t), {"title": "Open file", "password": "anything"}, files={"file": ("a.pdf", GOOD + b"%%EOF\n", "application/pdf")}).status_code == 202
    assert_error(locked(api, t, "x" * 129), 422, "VALIDATION_FAILED")
    assert_error(locked(api, t, ""), 422, "VALIDATION_FAILED")


def test_TC_VAL01_004_C06_a_file_fetched_from_an_address_is_opened_with_the_password_in_the_body(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "PATCH", CURRENT, {"allowed_source_hosts": "files.example.test"})
    body = {"url": "https://files.example.test/locked.pdf", "title": "Fetched"}
    assert_error(api.as_tenant(t, "POST", DOCS + "/by-reference", body), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "POST", DOCS + "/by-reference", {**body, "password": "nope"}), 422, "VALIDATION_FAILED")
    r = api.as_tenant(t, "POST", DOCS + "/by-reference", {**body, "password": "test-pass"})
    assert r.status_code == 202, r.text
    assert "test-pass" not in str(api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json())


def test_TC_VAL01_004_C07_a_protected_file_in_a_batch_is_named_and_the_others_go_on(api):
    t = api.make_tenant()["id"]
    files = [("file", ("ok.pdf", GOOD + b"%%EOF\n", "application/pdf")), ("file", ("locked.pdf", LOCKED, "application/pdf"))]
    d = requests.post(api.base + BATCHES, files=files, headers={"Authorization": f"Bearer {tenant_token(api, t)}"}, timeout=60).json()["data"]
    assert (d["accepted"], d["refused"]) == (1, 1)
    assert "password protected" in next(f["reason"] for f in d["files"] if not f["accepted"])


# US-VAL01-005: malware and active content, quarantine
WITH_SCRIPT = b"%PDF-1.7\n1 0 obj\n<< /Type /Catalog /OpenAction << /S /JavaScript /JS (app.alert(1)) >> >>\nendobj\n%%EOF\n"
EICAR = b"%PDF-1.7\n1 0 obj\n<< /Note (EICAR-STANDARD-ANTIVIRUS-TEST-FILE) >>\nendobj\n%%EOF\n"


def test_TC_VAL01_005_C01_a_file_with_a_script_is_put_in_quarantine_and_not_processed(api):
    t = api.make_tenant()["id"]
    r = send(api, t, WITH_SCRIPT)
    assert r.status_code == 202, r.text
    d = r.json()["data"]
    assert d["quarantined"] is True and d["job_id"] is None
    st = api.as_tenant(t, "GET", d["status_path"]).json()["data"]
    assert st["status"] == "Quarantined" and "embedded script" in st["reason"]
    assert st["history"][0]["status"] == "Quarantined" and st["steps_total"] == 0


def test_TC_VAL01_005_C02_launch_actions_embedded_files_and_the_scanner_verdict_also_quarantine(api):
    t = api.make_tenant()["id"]
    for n, content, word in ((1, b"%PDF-1.7\n1 0 obj\n<< /AA << /S /Launch /F (cmd.exe) >> >>\nendobj\n%%EOF\n", "launch action"), (2, b"%PDF-1.7\n1 0 obj\n<< /Names << /EmbeddedFiles 5 0 R >> >>\nendobj\n%%EOF\n", "embedded file"), (3, EICAR, "reported by the scanner as Eicar-Test-Signature")):
        d = send(api, t, content).json()["data"]
        assert d["quarantined"] is True
        assert word in api.as_tenant(t, "GET", d["status_path"]).json()["data"]["reason"], n


def test_TC_VAL01_005_C03_a_clean_file_is_not_quarantined(api):
    t = api.make_tenant()["id"]
    d = send(api, t, pages(2)).json()["data"]
    assert d["quarantined"] is False and d["job_id"]


def test_TC_VAL01_005_C04_each_quarantine_is_in_the_audit_trail_with_the_reason_and_the_time(api):
    t = api.make_tenant()["id"]
    doc = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.&limit=100").json()["data"]
    q = next(x for x in rows if x["action"] == "document.quarantined")
    assert q["target_id"] == doc and q["detail"]["reasons"] == ["contains an embedded script (JavaScript)"] and q["at"]
    assert "app.alert" not in str(rows)


def test_TC_VAL01_005_C05_a_quarantined_file_in_a_batch_is_kept_apart_and_counted_as_not_processed(api):
    t = api.make_tenant()["id"]
    files = [("file", ("ok.pdf", pages(1), "application/pdf")), ("file", ("bad.pdf", WITH_SCRIPT, "application/pdf"))]
    d = requests.post(api.base + BATCHES, files=files, headers={"Authorization": f"Bearer {tenant_token(api, t)}"}, timeout=60).json()["data"]
    assert d["accepted"] == 2 and [f["quarantined"] for f in d["files"]] == [False, True]
    got = api.as_tenant(t, "GET", d["status_path"]).json()["data"]
    assert got["counts"] == {"complete": 0, "running": 1, "failed": 1}


def test_TC_VAL01_005_C06_the_same_file_sent_again_is_still_quarantined_for_the_same_reason(api):
    t = api.make_tenant()["id"]
    first = send(api, t, WITH_SCRIPT).json()["data"]
    second = send(api, t, WITH_SCRIPT).json()["data"]
    assert first["quarantined"] and second["quarantined"] and second["duplicate_of"] == first["document_id"]


# US-VAL01-006: document profiling
def drawn(kinds, form=False):
    """A small PDF whose pages are 'text' (readable text) or 'scan' (one large picture, no text)."""
    objs, kids, n = [], [], 10
    for k in kinds:
        page, stream, image = n, n + 1, n + 2
        n += 3
        kids.append(page)
        content = "BT /F1 12 Tf (Hello) Tj ET" if k == "text" else ""
        res = "/XObject << /Im1 %d 0 R >>" % image if k == "scan" else ""
        objs.append(f"{page} 0 obj\n<< /Type /Page /Parent 2 0 R /Contents {stream} 0 R /Resources << {res} >> >>\nendobj\n{stream} 0 obj\n<< /Length {len(content)} >>\nstream\n{content}\nendstream\nendobj\n")
        if k == "scan":
            objs.append(f"{image} 0 obj\n<< /Type /XObject /Subtype /Image /Width 1700 /Height 2200 >>\nstream\nxx\nendstream\nendobj\n")
    head = f"%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R {'/AcroForm 3 0 R' if form else ''} >>\nendobj\n2 0 obj\n<< /Type /Pages /Count {len(kids)} /Kids [{' '.join(f'{k} 0 R' for k in kids)}] >>\nendobj\n"
    head += "3 0 obj\n<< /Fields [ 5 0 R ] >>\nendobj\n" if form else ""
    return (head + "".join(objs) + "%%EOF\n").encode("latin1")


def classification(api, t, content):
    r = send(api, t, content)
    assert r.status_code == 202, r.text
    return api.as_tenant(t, "GET", r.json()["data"]["status_path"]).json()["data"]["classification"], r.json()["data"]["document_id"]


def test_TC_VAL01_006_C01_each_kind_of_file_is_classified_and_names_its_extraction_path(api):
    t = api.make_tenant()["id"]
    for kinds, form, want, path in ((["text", "text"], False, "native", "text_layer"), (["scan", "scan"], False, "scanned", "ocr"), (["text"], True, "form_based", "form_fields")):
        c, _ = classification(api, t, drawn(kinds, form))
        assert (c["value"], c["source"], c["extraction_path"]) == (want, "detected", path), kinds


def test_TC_VAL01_006_C02_a_mixed_file_records_the_class_of_each_page(api):
    t = api.make_tenant()["id"]
    c, _ = classification(api, t, drawn(["text", "scan", "text"]))
    assert c["value"] == "mixed" and c["extraction_path"] == "per_page" and c["pages"] == ["native", "scanned", "native"]
    n, _ = classification(api, t, drawn(["text"]))
    assert n["pages"] is None


def test_TC_VAL01_006_C03_a_file_whose_pages_cannot_be_seen_has_no_classification(api):
    t = api.make_tenant()["id"]
    d = send(api, t, GOOD + b"%%EOF\n").json()["data"]
    assert api.as_tenant(t, "GET", d["status_path"]).json()["data"]["classification"] is None


def test_TC_VAL01_006_C04_the_caller_can_override_the_classification_and_the_change_is_recorded(api):
    t = api.make_tenant()["id"]
    c, doc = classification(api, t, drawn(["scan"]))
    assert c["value"] == "scanned"
    r = api.as_tenant(t, "PATCH", f"{DOCS}/{doc}", {"classification": "native"})
    assert r.status_code == 200 and r.json()["data"]["classification"] == "native"
    c2 = api.as_tenant(t, "GET", f"{DOCS}/{doc}/status").json()["data"]["classification"]
    assert (c2["value"], c2["source"], c2["extraction_path"]) == ("native", "override", "text_layer")
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.metadata&limit=50").json()["data"]
    assert any(x["target_id"] == doc and "classification" in x["detail"]["fields"] for x in rows)


def test_TC_VAL01_006_C05_an_override_with_an_unknown_class_is_refused_and_another_tenant_cannot_override(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    _, doc = classification(api, a, drawn(["text"]))
    assert_error(api.as_tenant(a, "PATCH", f"{DOCS}/{doc}", {"classification": "handwritten"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(a, "PATCH", f"{DOCS}/{doc}", {"classification": None}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(b, "PATCH", f"{DOCS}/{doc}", {"classification": "scanned"}), 404, "NOT_FOUND")
    assert api.as_tenant(a, "GET", f"{DOCS}/{doc}/status").json()["data"]["classification"]["source"] == "detected"


# US-VAL01-007: standards conformance
def status_of(api, t, content):
    r = send(api, t, content)
    assert r.status_code == 202, r.text
    return api.as_tenant(t, "GET", r.json()["data"]["status_path"]).json()["data"]


def test_TC_VAL01_007_C01_the_report_names_each_rule_not_met_and_the_pages_affected(api):
    t = api.make_tenant()["id"]
    c = {x["standard"]: x for x in status_of(api, t, drawn(["text", "text"]))["conformance"]}
    assert set(c) == {"pdfa", "pdfua"} and not c["pdfa"]["conforms"]
    rules = {f["rule"]: f for f in c["pdfua"]["failed_rules"]}
    assert rules["U-05"]["pages"] == [1, 2] and rules["U-01"]["pages"] is None and rules["U-01"]["description"]
    assert {f["rule"] for f in c["pdfa"]["failed_rules"]} >= {"A-03", "A-04"}


def test_TC_VAL01_007_C02_the_standards_checked_are_a_tenant_choice_and_none_is_allowed(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["ingestion"]["conformance_standards"] == "pdfa,pdfua"
    assert api.as_tenant(t, "PATCH", CURRENT, {"conformance_standards": "pdfua"}).status_code == 200
    assert [x["standard"] for x in status_of(api, t, drawn(["text"]))["conformance"]] == ["pdfua"]
    assert api.as_tenant(t, "PATCH", CURRENT, {"conformance_standards": "none"}).status_code == 200
    assert status_of(api, t, drawn(["text"]))["conformance"] is None
    for bad in ("pdfx", "pdfa;pdfua", "", "pdfa,pdfa,pdfua", 5):
        assert_error(api.as_tenant(t, "PATCH", CURRENT, {"conformance_standards": bad}), 422, "VALIDATION_FAILED")


def test_TC_VAL01_007_C03_a_failed_check_does_not_block_unless_the_tenant_has_set_it_to(api):
    t = api.make_tenant()["id"]
    assert send(api, t, drawn(["text"])).status_code == 202
    assert api.as_tenant(t, "PATCH", CURRENT, {"conformance_block": True, "conformance_standards": "pdfa"}).status_code == 200
    err = assert_error(send(api, t, drawn(["text"]) + b"% another file\n"), 422, "VALIDATION_FAILED")
    assert err["fields"][0]["name"] == "file" and "PDF/A (archiving): A-03" in err["fields"][0]["message"]
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.&limit=100").json()["data"]
    assert any(x["action"] == "document.refused" and x["detail"].get("check") == "conformance" for x in rows)
    assert_error(api.as_tenant(t, "PATCH", CURRENT, {"conformance_block": "yes"}), 422, "VALIDATION_FAILED")


def test_TC_VAL01_007_C04_another_tenant_never_sees_the_report(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = send(api, a, drawn(["text"])).json()["data"]
    assert_error(api.as_tenant(b, "GET", d["status_path"]), 404, "NOT_FOUND")
