"""
@file    test_content_grounding_api.py
@module  EPIC-INS-01 AI document understanding and insights
@description Contract tests of the source citations and grounding (US-INS01-010) over API-CNT-09, API-CNT-11 and API-CNT-12: every statement of an AI answer points to the page, section and place of text that stands there, and the answers say how many statements were checked and left out.
@story   US-INS01-010
@ac      AC-INS-41, AC-INS-42, AC-INS-43
@subtask ST-INS01-010-BE-01
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS

CONTRACT = text_pdf(
    [(72, 740, "Service Contract", 28), (72, 700, "1 Services", 18), (72, 670, "The supplier shall provide the services described in Annex A. Invoice No: INV-2025-0042 is due by 30 April 2027."), (72, 620, "2 Payment", 18), (72, 590, "The customer must pay each invoice within thirty days of receipt of the goods.")],
)


def blocks_of(node, out=None):
    """The text of every block of a structure answer, by block id."""
    out = {} if out is None else out
    if isinstance(node, dict):
        if "block_id" in node and isinstance(node.get("text"), str) and "bbox" in node and "page" in node:
            out[node["block_id"]] = node["text"]
        for v in node.values():
            blocks_of(v, out)
    elif isinstance(node, list):
        for v in node:
            blocks_of(v, out)
    return out


def check(text_of, cite, quoted_key="text"):
    assert cite["block_id"] in text_of, cite
    assert text_of[cite["block_id"]][cite["start"]:cite["end"]] == cite[quoted_key]
    assert cite["page"] >= 1 and "section_id" in cite and set(cite["bbox"]) >= {"x", "y", "width", "height"}


def test_TC_INS10_001_C01_every_statement_of_an_insight_points_to_text_that_stands_there(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    text_of = blocks_of(api.as_tenant(t, "GET", f"{DOCS}/{d}/content/structure").json()["data"])
    assert text_of
    r = api.as_tenant(t, "GET", f"{DOCS}/{d}/content/insights?tasks=summary,entities,key_points&kinds=date,identifier")
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    for s in data["summary"]["sentences"]:
        check(text_of, s)
    for e in data["entities"]["entities"]:
        check(text_of, e)
    for i in data["key_points"]["items"]:
        check(text_of, i)
    for part in ("summary", "entities", "key_points"):
        g = data[part]["grounding"]
        assert g["checked"] > 0 and g["dropped"] == 0
    assert data["summary"]["sentences"] and data["entities"]["entities"] and data["key_points"]["items"]


def test_TC_INS10_001_C02_an_answer_and_an_extracted_value_point_to_text_that_stands_there(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    text_of = blocks_of(api.as_tenant(t, "GET", f"{DOCS}/{d}/content/structure").json()["data"])
    a = api.as_tenant(t, "POST", f"{DOCS}/{d}/content/questions", {"question": "When must the customer pay each invoice?"}).json()["data"]
    assert a["answered"] is True and a["grounding"] == {"checked": len(a["sources"]), "dropped": 0}
    for s in a["sources"]:
        check(text_of, s)
    x = api.as_tenant(t, "POST", f"{DOCS}/{d}/content/extractions", {"schema": {"properties": {"invoice_no": {"type": "string"}, "due": {"type": "date"}}}}).json()["data"]
    assert x["grounding"]["dropped"] == 0 and x["grounding"]["checked"] >= 1
    cited = [f["citation"] for f in x["fields"] if f["citation"]]
    assert cited
    for c in cited:
        check(text_of, c)


def test_TC_INS10_001_C03_an_answer_that_is_not_in_the_document_has_no_source_and_nothing_checked(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    a = api.as_tenant(t, "POST", f"{DOCS}/{d}/content/questions", {"question": "What is the colour of the moon?"}).json()["data"]
    assert a["answered"] is False and a["sources"] == [] and a["grounding"] == {"checked": 0, "dropped": 0}
