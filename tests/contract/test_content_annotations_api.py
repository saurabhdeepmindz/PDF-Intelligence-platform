"""
@file    test_content_annotations_api.py
@module  EPIC-RCH-01 Tables, images and forms
@description Contract tests of the annotations on API-CNT-05 (US-RCH01-007): the notes, highlights and comments that stand in a PDF, with page, place, author, date, the marked text and replies; kept apart from platform annotations ("source": "file"); the stored file is not changed; wrong input, other tenants and callers without the right.
@story   US-RCH01-007
@ac      AC-RCH-26, AC-RCH-27, AC-RCH-28, AC-RCH-29
@subtask ST-RCH01-007-BE-05
"""
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error


def annot_pdf(annots=(), text="Payment is due in thirty days."):
    """annots: dicts with subtype, rect, quad, contents, author, date, reply_to (1-based), flags; one page with one line of text."""
    first = 6
    objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Count 1 /Kids [4 0 R] >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]
    refs = " ".join(f"{first + k} 0 R" for k in range(len(annots)))
    objs.append(f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents 5 0 R{f' /Annots [{refs}]' if annots else ''} >>")
    body = f"BT /F1 12 Tf 72 700 Td ({text}) Tj ET"
    out = b"%PDF-1.7\n"
    for k, a in enumerate(annots):
        r = a.get("rect", [72, 700, 270, 712])
        q = a.get("quad", r)
        p = [f"/Type /Annot /Subtype /{a['subtype']} /Rect [{' '.join(map(str, r))}]"]
        if a["subtype"] == "Highlight":
            p.append(f"/QuadPoints [{q[0]} {q[3]} {q[2]} {q[3]} {q[0]} {q[1]} {q[2]} {q[1]}]")
        for key, field in (("contents", "Contents"), ("author", "T"), ("date", "M")):
            if key in a:
                p.append(f"/{field} ({a[key]})")
        if "reply_to" in a:
            p.append(f"/IRT {first + a['reply_to'] - 1} 0 R")
        if "flags" in a:
            p.append(f"/F {a['flags']}")
        objs.append(f"<< {' '.join(p)} >>")
    objs.insert(4, f"<< /Length {len(body)} >>\nstream\n{body}\nendstream")
    for i, d in enumerate(objs, 1):
        out += f"{i} 0 obj\n{d}\nendobj\n".encode("latin1")
    return out + f"trailer\n<< /Root 1 0 R /Size {len(objs) + 1} >>\n%%EOF\n".encode("latin1")


ANNOTS = [
    {"subtype": "Highlight", "quad": [70, 698, 250, 712], "contents": "Key term", "author": "Asha Rao", "date": "D:20261214103000Z"},
    {"subtype": "Text", "rect": [400, 300, 420, 320], "contents": "Agreed?", "author": "Ravi", "reply_to": 1},
    {"subtype": "Link"},
    {"subtype": "FreeText", "contents": "Hidden remark", "flags": 2},
]


def fields_of(doc):
    return f"{DOCS}/{doc}/content/fields"


def test_TC_RCH01_007_C01_the_annotations_of_a_file_are_given_with_place_author_date_and_marked_text(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=annot_pdf(ANNOTS))
    data = api.as_tenant(t, "GET", fields_of(d)).json()["data"]
    a = {x["annotation_id"]: x for x in data["annotations"]}
    assert list(a) == ["a1", "a2", "a3"]   # the link is not an annotation of this kind
    assert (a["a1"]["category"], a["a1"]["author"], a["a1"]["contents"], a["a1"]["modified"], a["a1"]["page"]) == ("markup", "Asha Rao", "Key term", "2026-12-14T10:30:00Z", 1)
    assert a["a1"]["marked_text"] == "Payment is due in thirty days." and a["a1"]["marked_block_ids"]
    assert a["a1"]["quads"] == [{"x": 70.0, "y": 80.0, "width": 180.0, "height": 14.0}]
    assert (a["a2"]["category"], a["a2"]["in_reply_to"], a["a2"]["marked_text"]) == ("comment", "a1", None)
    assert a["a3"]["hidden"] is True
    assert all(x["source"] == "file" for x in a.values())
    assert data["annotation_note"] is None


def test_TC_RCH01_007_C02_category_and_pages_narrow_the_answer_and_a_file_without_annotations_says_so(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=annot_pdf(ANNOTS))
    ids = lambda q: [x["annotation_id"] for x in api.as_tenant(t, "GET", fields_of(d) + q).json()["data"]["annotations"]]  # noqa: E731
    assert ids("?category=comment") == ["a2", "a3"]
    assert ids("?category=markup&pages=1") == ["a1"]
    assert api.as_tenant(t, "GET", fields_of(d) + "?category=stamp").json()["data"]["annotation_note"] == "no annotation was found for these pages or this category"
    plain = make(api, t, content=annot_pdf())
    assert api.as_tenant(t, "GET", fields_of(plain)).json()["data"]["annotation_note"] == "the document has no annotations or comments"


def test_TC_RCH01_007_C03_the_stored_file_is_not_changed_and_wrong_input_other_tenants_get_nothing(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=annot_pdf(ANNOTS))
    before = api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]
    assert api.as_tenant(t, "GET", fields_of(d)).status_code == 200
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"] == before
    assert_error(api.as_tenant(t, "GET", fields_of(d) + "?category=sticker"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", fields_of(UNKNOWN_ID)), 404, "NOT_FOUND")
    r = api.as_tenant(api.make_tenant()["id"], "GET", fields_of(d))
    assert_error(r, 404, "NOT_FOUND")
    assert "Asha Rao" not in r.text
    assert_error(api.call("GET", fields_of(d), None), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", fields_of(d), api.admin), 403, "PERMISSION_DENIED")
