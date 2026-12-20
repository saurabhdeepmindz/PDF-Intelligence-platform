"""
@file    test_content_text_api.py
@module  EPIC-EXT-01 Text and layout extraction from native PDFs
@description Contract tests of the text route (US-EXT01-001): API-CNT-01 gives the text of a document page by page, in reading order, with the box of each block in points from the top left
             corner of the page. The content is read the first time and kept; another tenant sees nothing.
@story   US-EXT01-001
@ac      AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
@subtask ST-EXT01-001-BE-01
"""
import uuid

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_versions_api import add
from test_tenants_api import UNKNOWN_ID, assert_error


def text_pdf(*pages, outline=None, links=(), info=None, lang=None):
    """A small PDF; each page is a list of (x, y, text) from the bottom left corner of an A4-like page."""
    objs = ["<< /Type /Catalog /Pages 2 0 R >>", f"<< /Type /Pages /Count {len(pages)} /Kids [{' '.join(f'{4 + 2 * i} 0 R' for i in range(len(pages)))}] >>",
            "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"]
    bold = 4 + 2 * len(pages)
    first_link = 5 + 2 * len(pages)
    objs_tail = ["<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"]
    def annots(page):
        on = [f"{first_link + k} 0 R" for k, lk in enumerate(links) if lk[0] == page]
        return f" /Annots [{' '.join(on)}]" if on else ""

    for i, items in enumerate(pages):
        body = "\n".join(f"{'0 0 1 rg ' if len(it) > 3 else '0 0 0 rg '}BT /{'F2' if len(it) > 3 else 'F1'} {it[3] if len(it) > 3 else 12} Tf {it[0]} {it[1]} Td ({it[2]}) Tj ET" for it in items)
        objs.append(f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 {bold} 0 R >> >> /Contents {5 + 2 * i} 0 R{annots(i + 1)} >>")
        objs.append(f"<< /Length {len(body)} >>\nstream\n{body}\nendstream")
    objs += objs_tail
    for _page, rect, uri, to_page in links:
        target = f"/A << /S /URI /URI ({uri}) >>" if uri is not None else f"/Dest [{4 + 2 * (to_page - 1)} 0 R /Fit]"
        objs.append(f"<< /Type /Annot /Subtype /Link /Rect [{' '.join(map(str, rect))}] {target} >>")
    if outline:
        root = len(objs) + 1
        nodes = [{"item": it, "n": root + 1 + i, "parent": root, "kids": []} for i, it in enumerate(outline)]
        top, stack = [], []
        for nd in nodes:
            while stack and stack[-1][0] >= nd["item"][1]:
                stack.pop()
            if stack:
                nd["parent"] = stack[-1][1]
                nodes[stack[-1][1] - root - 1]["kids"].append(nd["n"])
            else:
                top.append(nd["n"])
            stack.append((nd["item"][1], nd["n"]))
        objs.append(f"<< /Type /Outlines /First {top[0]} 0 R /Last {top[-1]} 0 R /Count {len(nodes)} >>")
        for nd in nodes:
            sibs = top if nd["parent"] == root else nodes[nd["parent"] - root - 1]["kids"]
            at = sibs.index(nd["n"])
            prev_ = f" /Prev {sibs[at - 1]} 0 R" if at > 0 else ""
            next_ = f" /Next {sibs[at + 1]} 0 R" if at < len(sibs) - 1 else ""
            kids = f" /First {nd['kids'][0]} 0 R /Last {nd['kids'][-1]} 0 R /Count {len(nd['kids'])}" if nd["kids"] else ""
            objs.append(f"<< /Title ({nd['item'][0]}) /Parent {nd['parent']} 0 R{prev_}{next_}{kids} /Dest [{4 + 2 * (nd['item'][2] - 1)} 0 R /XYZ 0 842 0] >>")
        objs[0] = f"<< /Type /Catalog /Pages 2 0 R /Outlines {root} 0 R >>"
    info_ref = ""
    if info:
        objs.append("<< " + " ".join(f"/{k} ({v})" for k, v in info.items()) + " >>")
        info_ref = f" /Info {len(objs)} 0 R"
    if lang:
        objs[0] = objs[0].replace(" >>", f" /Lang ({lang}) >>", 1)
    out = "%PDF-1.7\n" + "".join(f"{n + 1} 0 obj\n{o}\nendobj\n" for n, o in enumerate(objs)) + f"trailer\n<< /Root 1 0 R{info_ref} >>\n%%EOF\n"
    return out.encode("latin1") + b"%" + uuid.uuid4().hex.encode()


def text_of(doc):
    return f"{DOCS}/{doc}/content/text"


def blocks(r, page=0):
    return [b["text"] for b in r.json()["data"]["pages"][page]["blocks"]]


def test_TC_EXT01_001_C01_the_text_comes_page_by_page_in_reading_order_with_the_place_of_each_block(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 100, "Last line"), (72, 760, "First line"), (72, 400, "Middle line")], [(72, 760, "Second page")]))
    r = api.as_tenant(t, "GET", text_of(d))
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["document_id"] == d and data["version"] == 1 and data["page_count"] == 2
    assert data["position_unit"] == "pt" and data["position_origin"] == "top-left"
    assert [p["page"] for p in data["pages"]] == [1, 2] and data["pages"][0]["width"] == 595 and data["pages"][0]["height"] == 842
    assert blocks(r) == ["First line", "Middle line", "Last line"] and blocks(r, 1) == ["Second page"]
    box = data["pages"][0]["blocks"][0]["bbox"]
    assert box["x"] == 72 and box["height"] == 12 and 60 < box["y"] < 90 and box["width"] > 30


def test_TC_EXT01_001_C02_the_content_is_read_once_and_kept_with_one_audit_entry(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 700, "Kept")]))
    a = api.as_tenant(t, "GET", text_of(d)).json()["data"]
    b = api.as_tenant(t, "GET", text_of(d)).json()["data"]
    assert a == b
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    mine = [x for x in rows if x["action"] == "document.content_extracted"]
    assert len(mine) == 1 and mine[0]["target_id"] == d and mine[0]["detail"]["pages"] == 1 and mine[0]["result"] == "success"


def test_TC_EXT01_001_C03_a_document_without_text_gives_empty_pages_and_a_new_version_gives_its_own_text(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([]))
    assert blocks(api.as_tenant(t, "GET", text_of(d))) == []
    assert add(api, t, d, text_pdf([(72, 700, "Version two")])).status_code == 202
    r = api.as_tenant(t, "GET", text_of(d))
    assert r.json()["data"]["version"] == 2 and blocks(r) == ["Version two"]


def test_TC_EXT01_001_C04_another_tenant_an_unknown_document_and_a_wrong_identifier_get_no_content(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=text_pdf([(72, 700, "Private")]))
    r = api.as_tenant(b, "GET", text_of(d))
    assert_error(r, 404, "NOT_FOUND")
    assert "Private" not in r.text
    assert_error(api.as_tenant(a, "GET", text_of(UNKNOWN_ID)), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", text_of("not-an-id")), 422, "VALIDATION_FAILED")


def test_TC_EXT01_001_C05_no_sign_in_gives_401_the_platform_administrator_403_and_an_unknown_query_field_422(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 700, "x")]))
    assert_error(api.call("GET", text_of(d), None), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", text_of(d), api.admin), 403, "PERMISSION_DENIED")
    assert_error(api.as_tenant(t, "GET", text_of(d) + "?extra=1"), 422, "VALIDATION_FAILED")


def test_TC_EXT01_003_C01_each_block_carries_its_typeface_size_weight_style_and_colour_and_the_cues_for_headings(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 780, "A big heading", 24), (72, 700, "Ordinary words of the body text go here"), (72, 680, "More ordinary words of the body text")]))
    page = api.as_tenant(t, "GET", text_of(d)).json()["data"]["pages"][0]
    by = {b["text"]: b for b in page["blocks"]}
    assert page["body_size"] == 12
    head, body = by["A big heading"], by["Ordinary words of the body text go here"]
    assert head["font"] == {"typeface": "Helvetica-Bold", "size": 24, "bold": True, "italic": False, "color": "#0000ff"}
    assert head["cues"] == {"relative_size": 2.0, "larger_than_body": True, "emphasised": True}
    assert body["font"] == {"typeface": "Helvetica", "size": 12, "bold": False, "italic": False, "color": "#000000"}
    assert body["cues"] == {"relative_size": 1.0, "larger_than_body": False, "emphasised": False}
