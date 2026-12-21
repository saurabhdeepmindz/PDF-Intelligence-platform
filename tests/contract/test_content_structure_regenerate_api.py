"""
@file    test_content_structure_regenerate_api.py
@module  EPIC-STR-01 AI document structuring
@description Contract tests of re-generation (US-STR01-009): API-CNT-07 builds the structure again for the whole document, some pages or one section; the answer is 202 with the job; the earlier build is kept as a numbered version that the structure route can give; who asked, the range and the model are recorded; the parts outside the range stay as they were.
@story   US-STR01-009
@ac      AC-STR-33, AC-STR-34, AC-STR-35, AC-STR-36
@subtask ST-STR01-009-BE-04
"""
import uuid

from test_content_structure_api import REPORT, structure_of
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

TWO_PAGES = [[(72, 740, "1 Introduction", 18), (72, 700, "Ordinary words of the body text go here and go on for a while."), (72, 620, "1.1 Purpose", 16), (72, 590, "More ordinary words of the body text go here too.")], [(72, 740, "2 Results", 18), (72, 700, "Ordinary words of the body text go here and go on for a while.")]]


def regenerate_of(doc):
    return f"{structure_of(doc)}/regenerate"


def test_TC_STR01_009_C01_a_request_builds_the_structure_again_and_answers_202_with_the_job(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    r = api.as_tenant(t, "POST", regenerate_of(d), {})
    assert r.status_code == 202, r.text
    data = r.json()["data"]
    assert data["job_id"] and data["state"] == "completed" and data["structure_version"] == 1 and data["scope"] == "all" and data["model"] == "stand-in-structure-1"
    job = api.as_tenant(t, "GET", f"{DOCS}/operations/{data['job_id']}").json()["data"]
    assert job["kind"] == "structure" and job["state"] == "completed" and job["source_ids"] == [d]


def test_TC_STR01_009_C02_the_structure_route_gives_the_last_build_and_an_earlier_one_by_its_number(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    assert api.as_tenant(t, "GET", structure_of(d)).json()["data"]["generated"] is None
    assert api.as_tenant(t, "POST", regenerate_of(d), {}).status_code == 202
    second = api.as_tenant(t, "POST", regenerate_of(d), {"model": "rules", "profile": "extract_and_structure"})
    assert second.json()["data"]["structure_version"] == 2
    last = api.as_tenant(t, "GET", structure_of(d)).json()["data"]
    assert last["generated"]["structure_version"] == 2 and last["generated"]["model"] == "rules" and last["generated"]["profile"] == "extract_and_structure" and last["generated"]["requested_by"]
    first = api.as_tenant(t, "GET", structure_of(d) + "?structure_version=1").json()["data"]
    assert first["generated"]["structure_version"] == 1 and first["generated"]["model"] == "stand-in-structure-1"
    assert first["sections"] == last["sections"]
    assert_error(api.as_tenant(t, "GET", structure_of(d) + "?structure_version=9"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", structure_of(d) + "?structure_version=0"), 422, "VALIDATION_FAILED")


def test_TC_STR01_009_C03_some_pages_or_one_section_are_built_again_and_the_range_is_recorded(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(TWO_PAGES[0]))
    assert_error(api.as_tenant(t, "POST", regenerate_of(d), {"section_id": "s1"}), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "POST", regenerate_of(d), {}).status_code == 202
    p = api.as_tenant(t, "POST", regenerate_of(d), {"pages": "1"}).json()["data"]
    assert p["scope"] == "pages" and (p["from_page"], p["to_page"]) == (1, 1)
    s = api.as_tenant(t, "POST", regenerate_of(d), {"section_id": "s1"}).json()["data"]
    assert s["scope"] == "section" and s["section_id"] == "s1" and s["from_page"] == 1
    g = api.as_tenant(t, "GET", structure_of(d)).json()["data"]["generated"]
    assert g["structure_version"] == 3 and g["scope"] == "section" and g["section_id"] == "s1"


def test_TC_STR01_009_C04_a_wrong_request_gets_a_422_naming_the_field_and_nothing_is_kept(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    for body in ({"pages": "1", "section_id": "s0"}, {"pages": "9"}, {"pages": "3-1"}, {"pages": "x"}, {"model": "gpt"}, {"profile": "nope"}, {"extra": 1}):
        r = api.as_tenant(t, "POST", regenerate_of(d), body)
        assert_error(r, 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "GET", structure_of(d)).json()["data"]["generated"] is None


def test_TC_STR01_009_C05_another_tenant_no_sign_in_the_administrator_and_a_bad_id_cannot_ask(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=text_pdf([(72, 700, "Private")]))
    assert_error(api.as_tenant(b, "POST", regenerate_of(d), {}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "POST", regenerate_of(UNKNOWN_ID), {}), 404, "NOT_FOUND")
    assert_error(api.call("POST", regenerate_of(d), None, {}), 401, "UNAUTHENTICATED")
    assert_error(api.call("POST", regenerate_of(d), api.admin, {}), 403, "PERMISSION_DENIED")
    assert api.as_tenant(b, "GET", structure_of(d)).status_code == 404


def test_TC_STR01_009_C06_a_repeat_with_the_same_key_gives_the_first_answer_and_the_request_is_in_the_audit_trail(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    h = {"Idempotency-Key": uuid.uuid4().hex}
    one = api.as_tenant(t, "POST", regenerate_of(d), {}, headers=h).json()["data"]
    two = api.as_tenant(t, "POST", regenerate_of(d), {}, headers=h).json()["data"]
    assert one == two
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    asked = [x for x in rows if x["action"] == "document.structure_requested"]
    assert len(asked) == 1 and "Introduction" not in str(asked)


def test_TC_STR01_010_C07_a_document_type_profile_that_the_tenant_does_not_have_gets_a_422_and_a_build_without_one_names_none(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    for code in ("bye-law", "tender"):
        assert_error(api.as_tenant(t, "POST", regenerate_of(d), {"type_profile": code}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "POST", regenerate_of(d), {"type_profile": "BAD CODE"}), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "POST", regenerate_of(d), {}).status_code == 202
    assert api.as_tenant(t, "GET", structure_of(d)).json()["data"]["processing"]["type_profile"] is None
