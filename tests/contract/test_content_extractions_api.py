"""
@file    test_content_extractions_api.py
@module  EPIC-INS-01 AI document understanding and insights
@description Contract tests of API-CNT-11 (US-INS01-004): the values of a schema the caller gives are answered at once, each with its source; a value that is not in the document is empty with a reason; confidence and review flags; the check against the schema; the refusals.
@story   US-INS01-004
@ac      AC-INS-14, AC-INS-15, AC-INS-16, AC-INS-17, AC-INS-18, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04
@subtask ST-INS01-004-BE-05
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

FORM = text_pdf([(72, 720, "Invoice No: INV-2025-0042"), (72, 700, "Customer: Northwind Traders Pvt Ltd"), (72, 680, "Invoice Date: 12 March 2025"), (72, 660, "Total Amount: Rs. 1,25,000"), (72, 640, "Status: Paid")])
SCHEMA = {"properties": {"invoice_number": {"type": "string"}, "customer": {"type": "string"}, "invoice_date": {"type": "date"}, "total_amount": {"type": "number", "minimum": 0}, "status": {"type": "string", "enum": ["Paid", "Unpaid"]}, "purchase_order": {"type": "string"}}, "required": ["invoice_number", "purchase_order"]}


def extractions(doc):
    return f"{DOCS}/{doc}/content/extractions"


def fields(data):
    return {f["name"]: f for f in data["fields"]}


def test_TC_INS04_001_C01_the_values_are_answered_at_once_typed_and_each_with_its_source(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=FORM)
    r = api.as_tenant(t, "POST", extractions(d), {"schema": SCHEMA})
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["document_id"] == d and data["model"] == "stand-in-extraction-1" and data["generated_by"] == "ai" and data["flag_below"] == 60 and data["note"] is None
    by = fields(data)
    assert [by[n]["value"] for n in ("invoice_number", "customer", "invoice_date", "total_amount", "status")] == ["INV-2025-0042", "Northwind Traders Pvt Ltd", "2025-03-12", 125000, "Paid"]
    c = by["invoice_number"]["citation"]
    assert by["invoice_number"]["status"] == "found" and c["page"] == 1 and c["text"] == "INV-2025-0042" and c["block_id"] and c["end"] - c["start"] == 13
    assert set(c["bbox"]) >= {"x", "y", "width", "height"} and 0 < by["invoice_number"]["confidence"] <= 1


def test_TC_INS04_001_C02_a_value_that_is_not_in_the_document_is_empty_with_a_reason(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=FORM)
    data = api.as_tenant(t, "POST", extractions(d), {"schema": SCHEMA}).json()["data"]
    po = fields(data)["purchase_order"]
    assert (po["value"], po["status"], po["reason"], po["confidence"], po["needs_review"], po["citation"]) == (None, "not_found", "the document does not contain this value", 0, True, None)
    assert data["valid"] is False and data["missing_required"] == ["purchase_order"]


def test_TC_INS04_001_C03_low_confidence_values_are_flagged_for_review_and_the_limit_can_be_set(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=FORM)
    strict = api.as_tenant(t, "POST", extractions(d), {"schema": SCHEMA, "flag_below": 95}).json()["data"]
    assert strict["flag_below"] == 95 and all(f["needs_review"] for f in strict["fields"]) and strict["flagged"] == 6
    loose = api.as_tenant(t, "POST", extractions(d), {"schema": {"properties": {"customer": {"type": "string"}}}, "flag_below": 0}).json()["data"]
    assert loose["flagged"] == 0 and loose["valid"] is True and loose["missing_required"] == []


def test_TC_INS04_001_C04_a_value_that_does_not_fit_the_schema_is_not_returned(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=FORM)
    schema = {"properties": {"total_amount": {"type": "number", "maximum": 1000}, "status": {"type": "string", "enum": ["Open", "Closed"]}}}
    by = fields(api.as_tenant(t, "POST", extractions(d), {"schema": schema}).json()["data"])
    assert (by["total_amount"]["value"], by["total_amount"]["status"], by["total_amount"]["needs_review"]) == (None, "rejected", True)
    assert by["total_amount"]["reason"] == 'found "Rs. 1,25,000", but 125000 is above the maximum of 1000' and by["total_amount"]["citation"]["page"] == 1
    assert by["status"]["status"] == "not_found"


def test_TC_INS04_001_C05_a_wrong_body_is_refused_with_a_422_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=FORM)
    for body in ({}, {"schema": {"properties": {}}}, {"schema": {"properties": {"a": {"type": "object"}}}}, {"schema": {"properties": {"a": {"type": "string", "pattern": ".*"}}}},
                 {"schema": {"properties": {"1a": {"type": "string"}}}}, {"schema": {"properties": {"a": {"type": "string"}}, "required": ["b"]}}, {"schema": {"properties": {"a": {"type": "string"}}}, "flag_below": 101},
                 {"schema": {"properties": {"a": {"type": "string"}}}, "other": 1}):
        r = api.as_tenant(t, "POST", extractions(d), body)
        assert_error(r, 422, "VALIDATION_FAILED")
    r = api.as_tenant(t, "POST", extractions(d), {"schema": {"properties": {"a": {"type": "string", "pattern": ".*"}}}})
    assert "schema.properties.a.pattern" in r.text
    assert_error(api.as_tenant(t, "POST", extractions(UNKNOWN_ID), {"schema": SCHEMA}), 404, "NOT_FOUND")


def test_TC_INS04_001_C06_another_tenant_no_sign_in_and_the_administrator_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=FORM)
    assert_error(api.as_tenant(b, "POST", extractions(d), {"schema": SCHEMA}), 404, "NOT_FOUND")
    assert_error(api.call("POST", extractions(d), None, {"schema": SCHEMA}), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", extractions(d), {"schema": SCHEMA}), 403, "PERMISSION_DENIED")
    assert "Northwind" not in api.as_tenant(b, "POST", extractions(d), {"schema": SCHEMA}).text
