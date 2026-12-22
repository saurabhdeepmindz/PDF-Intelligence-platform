"""
@file    test_content_fields_api.py
@module  EPIC-RCH-01 Tables, images and forms
@description Contract tests of API-CNT-05 (US-RCH01-003): the fields of a fillable form (AcroForm and XFA) with name, type, value, empty fields listed as empty, flags, choices, page and place; a document with no form says so; passwords and signatures are never given; wrong input, other tenants and callers without the right.
@story   US-RCH01-003
@ac      AC-RCH-10, AC-RCH-11, AC-RCH-12, AC-RCH-13
@subtask ST-RCH01-003-BE-05
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

SECRET = "hunter2-secret"


def form_pdf(fields=(), xfa=None, form=True):
    """fields: (name, kind, value) with kind text | password | checkbox | choice | signature; one widget each on page 1 (more pages are not needed)."""
    objs = ["", "<< /Type /Pages /Count 1 /Kids [4 0 R] >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>", ""]
    streams, nums = {}, []
    for i, (name, kind, value) in enumerate(fields):
        ft = {"text": "/Tx", "password": "/Tx", "checkbox": "/Btn", "choice": "/Ch", "signature": "/Sig"}[kind]
        ff = {"password": 8192, "choice": 131072}.get(kind, 0)
        if kind == "checkbox":
            v = f" /V /{'Yes' if value else 'Off'} /AS /{'Yes' if value else 'Off'}"
        elif kind == "signature":
            v = " /V << /Type /Sig /Contents <00> >>" if value else ""
        else:
            v = f" /V ({value})" if value else ""
        opt = " /Opt [(Pune) (Delhi)]" if kind == "choice" else ""
        objs.append(f"<< /Type /Annot /Subtype /Widget /FT {ft} /T ({name}) /Ff {ff}{v}{opt} /Rect [72 {700 - 30 * i} 272 {720 - 30 * i}] /P 4 0 R >>")
        nums.append(len(objs))
    objs[3] = f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Annots [{' '.join(f'{n} 0 R' for n in nums)}] >>"
    xfa_part = ""
    if xfa:
        for key, body in xfa:
            objs.append(f"<< /Length {len(body)} >>")
            streams[len(objs)] = body.encode()
        xfa_part = " /XFA [" + " ".join(f"({key}) {len(objs) - len(xfa) + 1 + k} 0 R" for k, (key, _) in enumerate(xfa)) + "]"
    objs[0] = "<< /Type /Catalog /Pages 2 0 R" + (f" /AcroForm << /Fields [{' '.join(f'{n} 0 R' for n in nums)}]{xfa_part} >>" if form else "") + " >>"
    out = b"%PDF-1.7\n"
    for i, d in enumerate(objs, 1):
        out += f"{i} 0 obj\n{d}\n".encode("latin1")
        if i in streams:
            out += b"stream\n" + streams[i] + b"\nendstream\n"
        out += b"endobj\n"
    return out + f"trailer\n<< /Root 1 0 R /Size {len(objs) + 1} >>\n%%EOF\n".encode("latin1")


FIELDS = [("full_name", "text", "Asha Rao"), ("email", "text", ""), ("agree", "checkbox", True), ("city", "choice", ""), ("pin", "password", SECRET), ("sig", "signature", True)]


def fields_of(doc):
    return f"{DOCS}/{doc}/content/fields"


def test_TC_RCH01_003_C01_the_fields_of_a_form_are_listed_with_type_value_and_place_and_empty_ones_stay(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=form_pdf(FIELDS))
    r = api.as_tenant(t, "GET", fields_of(d))
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["document_id"] == d and data["note"] is None and data["problems"] == []
    assert data["form"] == {"type": "acroform", "field_count": 6, "empty_count": 2, "required_count": 0}
    by = {f["name"]: f for f in data["fields"]}
    assert (by["full_name"]["type"], by["full_name"]["value"], by["full_name"]["empty"], by["full_name"]["page"]) == ("text", "Asha Rao", False, 1)
    assert by["full_name"]["bbox"] == {"x": 72.0, "y": 72.0, "width": 200.0, "height": 20.0}
    assert by["email"]["value"] is None and by["email"]["empty"] is True
    assert by["agree"]["type"] == "checkbox" and by["agree"]["checked"] is True and by["agree"]["value"] == "Yes"
    assert by["city"]["type"] == "choice" and by["city"]["empty"] is True and [o["value"] for o in by["city"]["options"]] == ["Pune", "Delhi"]


def test_TC_RCH01_003_C02_a_password_value_and_a_signature_are_never_given(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=form_pdf(FIELDS))
    r = api.as_tenant(t, "GET", fields_of(d))
    assert SECRET not in r.text
    by = {f["name"]: f for f in r.json()["data"]["fields"]}
    assert by["pin"]["value"] is None and by["pin"]["protected"] is True and by["pin"]["empty"] is False
    assert by["sig"]["type"] == "signature" and by["sig"]["signed"] is True and by["sig"]["value"] is None


def test_TC_RCH01_003_C03_type_and_empty_narrow_the_answer(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=form_pdf(FIELDS))
    names = lambda q: [f["name"] for f in api.as_tenant(t, "GET", fields_of(d) + q).json()["data"]["fields"]]  # noqa: E731
    assert names("?type=text") == ["full_name", "email", "pin"]
    assert names("?empty=true") == ["email", "city"]
    assert names("?type=checkbox&empty=false") == ["agree"]
    assert names("?pages=1") == ["full_name", "email", "agree", "city", "pin", "sig"]


def test_TC_RCH01_003_C04_an_xfa_form_is_read_from_its_template_and_data(api):
    t = api.make_tenant()["id"]
    template = '<template><subform name="f"><field name="applicant"><ui><textEdit/></ui></field><field name="agree"><ui><checkButton/></ui></field></subform></template>'
    datasets = '<xfa:datasets xmlns:xfa="http://www.xfa.org/schema/xfa-data/1.0/"><xfa:data><f><applicant>Ravi</applicant><agree>1</agree></f></xfa:data></xfa:datasets>'
    d = make(api, t, content=form_pdf(xfa=[("template", template), ("datasets", datasets)]))
    data = api.as_tenant(t, "GET", fields_of(d)).json()["data"]
    assert data["form"]["type"] == "xfa"
    assert [(f["name"], f["kind"], f["type"], f["value"]) for f in data["fields"]] == [("applicant", "xfa", "text", "Ravi"), ("agree", "xfa", "checkbox", "1")]


def test_TC_RCH01_003_C05_a_document_with_no_form_says_so(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=form_pdf([("a", "text", "x")], form=False))
    data = api.as_tenant(t, "GET", fields_of(d)).json()["data"]
    assert data["fields"] == [] and data["form"]["type"] == "none" and data["note"] == "the document has no form fields"


def test_TC_RCH01_003_C06_wrong_input_gets_a_422_and_an_unknown_document_a_404(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=form_pdf(FIELDS))
    for q in ("?type=dial", "?empty=maybe", "?pages=9", "?pages=a", "?extra=1"):
        assert_error(api.as_tenant(t, "GET", fields_of(d) + q), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", fields_of(UNKNOWN_ID)), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", fields_of("not-an-id")), 422, "VALIDATION_FAILED")


def test_TC_RCH01_003_C07_another_tenant_no_sign_in_and_the_administrator_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=form_pdf(FIELDS))
    r = api.as_tenant(b, "GET", fields_of(d))
    assert_error(r, 404, "NOT_FOUND")
    assert "Asha" not in r.text
    assert_error(api.call("GET", fields_of(d), None), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", fields_of(d), api.admin), 403, "PERMISSION_DENIED")


INVOICE = [(72, 740, "Invoice No: INV-2041"), (72, 720, "Customer: Asha Rao"), (72, 700, "Total: 9,000"), (72, 660, "Address:"), (72, 644, "12 MG Road, Pune")]


def test_TC_RCH01_004_C01_label_and_value_pairs_are_read_with_page_place_and_confidence(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(INVOICE))
    data = api.as_tenant(t, "GET", fields_of(d)).json()["data"]
    by = {p["label"]: p for p in data["pairs"]}
    assert list(by) == ["Invoice No", "Customer", "Total", "Address"]
    assert (by["Invoice No"]["value"], by["Invoice No"]["page"], by["Invoice No"]["pattern"], by["Invoice No"]["confidence"]) == ("INV-2041", 1, "inline", 0.9)
    assert by["Invoice No"]["bbox"]["width"] > 0 and by["Invoice No"]["needs_review"] is False
    assert (by["Address"]["value"], by["Address"]["pattern"], by["Address"]["needs_review"]) == ("12 MG Road, Pune", "below", True)
    assert data["pairs_flagged"] == 1 and data["pairs_flag_below"] == 0.7 and data["pair_note"] is None
    assert data["note"] == "the document has no form fields"


def test_TC_RCH01_004_C02_the_tenant_names_the_labels_it_cares_about(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(INVOICE))
    data = api.as_tenant(t, "GET", fields_of(d) + "?labels=total,%20invoice%20no,Due%20date").json()["data"]
    assert [(p["label"], p["wanted"]) for p in data["pairs"]] == [("Invoice No", True), ("Total", True)]
    assert data["missing_labels"] == ["Due date"]
    assert api.as_tenant(t, "GET", fields_of(d) + "?flag_below=95").json()["data"]["pairs_flagged"] == 4


def test_TC_RCH01_004_C03_a_document_without_pairs_says_so_and_wrong_labels_get_a_422(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 700, "Just some words with no label in it")]))
    assert api.as_tenant(t, "GET", fields_of(d)).json()["data"]["pair_note"] == "no key-value pair was found in the document"
    d2 = make(api, t, content=text_pdf(INVOICE))
    for q in ("?labels=%20,%20", "?labels=" + ",".join(f"L{i}" for i in range(21)), "?labels=" + "x" * 49, "?flag_below=101"):
        assert_error(api.as_tenant(t, "GET", fields_of(d2) + q), 422, "VALIDATION_FAILED")
    other = api.make_tenant()["id"]
    r = api.as_tenant(other, "GET", fields_of(d2))
    assert_error(r, 404, "NOT_FOUND")
    assert "INV-2041" not in r.text
