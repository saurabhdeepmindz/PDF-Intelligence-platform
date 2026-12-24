"""
@file    test_pub_viewer_security.py
@module  EPIC-PUB-01 Publishing and document viewer (APIs)
@description Security pack of the viewer routes (US-PUB01-009, second part): the read of a published document, the download of its original file, the controls and the viewer theme are called as each caller type (no sign-in, a wrong token, the platform administrator, another tenant), with hostile identifiers and queries, with a blocked download that must stay blocked whatever the request says, with several readers at once, and the audit trail is read to see that it holds numbers and never the names of roles or groups.
@story   US-PUB01-009
@ac      AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-03, AC-SEC-PUB-04
@subtask ST-PUB01-009-IN-01
"""
from concurrent.futures import ThreadPoolExecutor

import pytest

from test_pub_security import BAD_IDS, REVIEWS, SECRET_WORD, audit_rows, build, clean
from test_tenants_api import UNKNOWN_ID, assert_error

PUBLISHED = "/api/v1/published"
CURRENT = "/api/v1/tenants/current"

# (id, method, path, body, status of a good call)
OPS = [
    ("API-REV-14", "GET", lambda w: f"{PUBLISHED}/{w['doc']}", lambda w: None, 200),
    ("API-REV-15", "GET", lambda w: f"{PUBLISHED}/{w['doc']}/file", lambda w: None, 200),
    ("API-REV-16", "GET", lambda w: f"{REVIEWS}/{w['doc']}/controls", lambda w: None, 200),
    ("API-REV-17", "PUT", lambda w: f"{REVIEWS}/{w['doc']}/controls", lambda w: {"print": True}, 200),
]
READ_OPS = OPS[:2]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731


def publish(api, t, w):
    assert api.as_tenant(t, "POST", f"{REVIEWS}/{w['doc']}/publish", {}).status_code == 200
    return w


def downloads(api, t):
    return [x for x in audit_rows(api, t) if x["action"] == "publication.downloaded"]


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    return {"a": a, "b": b, "ta": f"{api.tenant}.{a}", "tb": f"{api.tenant}.{b}", **publish(api, a, build(api, a))}


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_PUB01_009_S01_a_good_call_works_and_no_sign_in_or_wrong_token_is_refused(api, world, op):
    assert api.call(op[1], op[2](world), world["ta"], op[3](world)).status_code == op[4]
    for token in (None, "", "garbage", world["ta"] + "x"):
        r = api.call(op[1], op[2](world), token, op[3](world))
        assert r.status_code == 401 and clean(r)


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_PUB01_009_S01_the_platform_administrator_cannot_read_what_a_tenant_published(api, world, op):
    r = api.as_admin(op[1], op[2](world), op[3](world))
    assert r.status_code in (403, 404) and clean(r) and not r.content.startswith(b"%PDF")


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_PUB01_009_S01_a_tenant_never_reaches_the_publication_of_another(api, world, op):
    r = api.call(op[1], op[2](world), world["tb"], op[3](world))
    assert_error(r, 404, "NOT_FOUND")
    assert not r.content.startswith(b"%PDF") and "nodes" not in r.text


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
@pytest.mark.parametrize("bad", BAD_IDS + [UNKNOWN_ID])
def test_TC_PUB01_009_S02_a_hostile_identifier_in_the_path_is_refused(api, world, op, bad):
    path = op[2](world).replace(world["doc"], bad)
    r = api.call(op[1], path, world["ta"], op[3](world))
    assert r.status_code in (400, 404) and clean(r) and not r.content.startswith(b"%PDF")


@pytest.mark.parametrize("op", READ_OPS, ids=ids(READ_OPS))
@pytest.mark.parametrize("q", [
    "tenant_id=x", "role=A1", "reader_roles=%3Cscript%3Ealert(1)%3C%2Fscript%3E", "reader_roles=x'%20OR%20'1'='1", "reader_roles=%7B%7B7*7%7D%7D",
    "reader_roles=..%2F..%2Fetc%2Fpasswd", "reader_roles=a%00b", "reader_groups=" + "a" * 101, "reader_roles=A,,B", "reader_roles=" + ",".join(f"r{i}" for i in range(51)),
    "reader_roles[]=x", "download=true", "format=zip",
])
def test_TC_PUB01_009_S02_a_hostile_query_is_refused_with_a_422_and_gives_nothing(api, world, op, q):
    r = api.call(op[1], op[2](world) + "?" + q, world["ta"])
    assert r.status_code == 422 and clean(r) and not r.content.startswith(b"%PDF") and "nodes" not in r.text


@pytest.mark.parametrize("method,tail", [("POST", ""), ("PUT", ""), ("DELETE", ""), ("PATCH", ""), ("POST", "/file"), ("PUT", "/file"), ("DELETE", "/file")])
def test_TC_PUB01_009_S02_a_method_the_viewer_routes_do_not_have_is_refused_and_changes_nothing(api, world, method, tail):
    r = api.call(method, f"{PUBLISHED}/{world['doc']}{tail}", world["ta"], {})
    assert r.status_code in (404, 405) and clean(r)
    assert api.as_tenant(world["a"], "GET", f"{PUBLISHED}/{world['doc']}").status_code == 200


def test_TC_PUB01_009_S01_a_blocked_download_stays_blocked_whatever_the_request_says(api):
    t = api.make_tenant()["id"]
    w = publish(api, t, build(api, t))
    assert api.as_tenant(t, "PUT", f"{REVIEWS}/{w['doc']}/controls", {"download": False}).status_code == 200
    f = f"{PUBLISHED}/{w['doc']}/file"
    tries = [f, f + "?reader_roles=Admin,A1,A4", f + "?reader_groups=Everyone", f.replace("/file", "/file/"), f.upper().replace("/API/V1/PUBLISHED/", "/api/v1/published/").replace("/FILE", "/file")]
    for path in tries:
        r = api.as_tenant(t, "GET", path)
        assert r.status_code in (403, 404) and not r.content.startswith(b"%PDF") and clean(r), path
    for hdr in ({"X-Download": "true"}, {"X-Forwarded-For": "127.0.0.1"}, {"Range": "bytes=0-10"}, {"Accept": "application/pdf"}):
        r = api.call("GET", f, f"{api.tenant}.{t}", headers=hdr)
        assert r.status_code == 403 and not r.content.startswith(b"%PDF"), hdr
    assert not downloads(api, t)
    assert api.as_tenant(t, "GET", f"{PUBLISHED}/{w['doc']}").json()["data"]["controls"]["download"] is False


def test_TC_PUB01_009_S01_a_document_taken_off_publication_is_closed_to_the_read_and_the_file_at_once(api):
    t = api.make_tenant()["id"]
    w = publish(api, t, build(api, t))
    for tail in ("", "/file"):
        assert api.as_tenant(t, "GET", f"{PUBLISHED}/{w['doc']}{tail}").status_code == 200
    assert api.as_tenant(t, "POST", f"{REVIEWS}/{w['doc']}/unpublish", {}).status_code == 200
    for tail in ("", "/file"):
        r = api.as_tenant(t, "GET", f"{PUBLISHED}/{w['doc']}{tail}")
        assert_error(r, 404, "NOT_FOUND")
        assert not r.content.startswith(b"%PDF") and "nodes" not in r.text


def test_TC_PUB01_009_S01_a_document_that_was_never_approved_or_never_published_is_not_found(api):
    t = api.make_tenant()["id"]
    w = build(api, t, approve=False)
    for tail in ("", "/file"):
        assert_error(api.as_tenant(t, "GET", f"{PUBLISHED}/{w['doc']}{tail}"), 404, "NOT_FOUND")
    assert api.as_tenant(t, "POST", f"{REVIEWS}/{w['doc']}/publish", {}).status_code == 409
    assert_error(api.as_tenant(t, "GET", f"{PUBLISHED}/{w['doc']}"), 404, "NOT_FOUND")


def test_TC_PUB01_009_S01_the_audience_is_checked_for_every_read_and_every_file_and_names_are_compared_exactly(api):
    t = api.make_tenant()["id"]
    w = publish(api, t, build(api, t))
    assert api.as_tenant(t, "PUT", f"{REVIEWS}/{w['doc']}/audience", {"mode": "selected", "roles": ["Doctor"], "groups": ["Ward 7"]}).status_code == 200
    for tail in ("", "/file"):
        p = f"{PUBLISHED}/{w['doc']}{tail}"
        for q in ("", "?reader_roles=doctor", "?reader_roles=DOCTOR", "?reader_roles=Doctors", "?reader_groups=ward%207", "?reader_roles=Doc"):
            r = api.as_tenant(t, "GET", p + q)
            assert r.status_code == 403 and not r.content.startswith(b"%PDF") and "nodes" not in r.text, (p, q)
        assert api.as_tenant(t, "GET", p + "?reader_roles=Doctor").status_code == 200
        assert api.as_tenant(t, "GET", p + "?reader_groups=Ward%207").status_code == 200


def test_TC_PUB01_009_S02_the_answers_of_the_viewer_routes_are_json_or_the_file_and_nothing_else(api, world):
    r = api.as_tenant(world["a"], "GET", f"{PUBLISHED}/{world['doc']}")
    assert r.headers["Content-Type"].startswith("application/json") and r.headers.get("X-Content-Type-Options") == "nosniff"
    assert set(r.json()["data"]) == {"id", "document_id", "title", "version", "revision", "published_at", "nodes", "controls", "theme"}
    f = api.as_tenant(world["a"], "GET", f"{PUBLISHED}/{world['doc']}/file")
    assert f.headers["Content-Type"] == "application/pdf" and f.headers["Content-Disposition"].startswith("attachment;")
    assert f.headers["X-Content-Type-Options"] == "nosniff" and f.headers["Cache-Control"] == "no-store" and f.content.startswith(b"%PDF")
    e = api.as_tenant(world["a"], "GET", f"{PUBLISHED}/{UNKNOWN_ID}/file")
    assert e.headers["Content-Type"].startswith("application/json") and e.json()["error"]["request_id"]


def test_TC_PUB01_009_S03_six_readers_at_once_each_get_the_file_and_each_download_is_recorded(api):
    t = api.make_tenant()["id"]
    w = publish(api, t, build(api, t))
    token = f"{api.tenant}.{t}"
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda i: api.call("GET", f"{PUBLISHED}/{w['doc']}/file", token), range(6)))
    assert [r.status_code for r in results] == [200] * 6 and all(r.content.startswith(b"%PDF") for r in results)
    assert len(downloads(api, t)) == 6


def test_TC_PUB01_009_S03_a_block_set_while_readers_are_downloading_counts_for_the_next_request(api):
    t = api.make_tenant()["id"]
    w = publish(api, t, build(api, t))
    token = f"{api.tenant}.{t}"
    assert api.call("GET", f"{PUBLISHED}/{w['doc']}/file", token).status_code == 200
    assert api.as_tenant(t, "PUT", f"{REVIEWS}/{w['doc']}/controls", {"download": False}).status_code == 200
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda i: api.call("GET", f"{PUBLISHED}/{w['doc']}/file", token), range(6)))
    assert [r.status_code for r in results] == [403] * 6
    assert len(downloads(api, t)) == 1


def test_TC_PUB01_009_S04_the_audit_of_the_viewer_holds_numbers_and_never_the_names_or_the_file(api):
    t = api.make_tenant()["id"]
    w = publish(api, t, build(api, t))
    assert api.as_tenant(t, "PUT", f"{REVIEWS}/{w['doc']}/audience", {"mode": "selected", "roles": ["Doctor"]}).status_code == 200
    q = f"?reader_roles={SECRET_WORD}&reader_groups={SECRET_WORD}2"
    assert api.as_tenant(t, "GET", f"{PUBLISHED}/{w['doc']}{q}").status_code == 403
    assert api.as_tenant(t, "GET", f"{PUBLISHED}/{w['doc']}/file{q}").status_code == 403
    assert api.as_tenant(t, "PUT", f"{REVIEWS}/{w['doc']}/audience", {"mode": "all"}).status_code == 200
    assert api.as_tenant(t, "PUT", f"{REVIEWS}/{w['doc']}/controls", {"download": False}).status_code == 200
    assert api.as_tenant(t, "GET", f"{PUBLISHED}/{w['doc']}/file").status_code == 403
    rows = audit_rows(api, t)
    text = str(rows)
    assert SECRET_WORD not in text and "%PDF" not in text
    refused = [x for x in rows if x["action"] in ("publication.read_refused", "publication.download_refused")]
    assert sorted((x["action"], x["detail"]["code"]) for x in refused) == [("publication.download_refused", "DOWNLOAD_BLOCKED"), ("publication.download_refused", "FORBIDDEN"), ("publication.read_refused", "FORBIDDEN")]
    assert all(x["result"] == "refused" and x["target_id"] == w["doc"] for x in refused)


def test_TC_PUB01_009_S04_a_download_is_recorded_once_with_who_and_which_version_and_the_audit_of_another_tenant_never_shows_it(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    w = publish(api, a, build(api, a))
    assert api.as_tenant(a, "GET", f"{PUBLISHED}/{w['doc']}/file").status_code == 200
    rows = downloads(api, a)
    assert len(rows) == 1 and rows[0]["result"] == "success" and rows[0]["target_id"] == w["doc"] and rows[0]["detail"]["bytes"] > 0 and rows[0]["detail"]["version"] >= 1
    assert not downloads(api, b) and w["doc"] not in str(audit_rows(api, b))


@pytest.mark.parametrize("bad", [
    {"viewer_logo_url": "javascript:alert(1)"}, {"viewer_logo_url": "http://a.example.org/l.png"},
    {"viewer_logo_url": "https://a.example.org/l.png\"><script>x</script>"}, {"viewer_logo_url": "https://" + "a" * 500}, {"viewer_logo_url": "data:image/svg+xml;base64,PHN2Zz4="},
    {"viewer_text_colour": "red"}, {"viewer_text_colour": "#12345"}, {"viewer_text_colour": "url(x)"}, {"viewer_background_colour": "#GGGGGG"}, {"viewer_background_colour": "#FFFFFF;background:url(x)"},
    {"viewer_font": "Comic Sans"}, {"viewer_font": "serif;color:red"}, {"viewer_font": 5}, {"viewer_text_colour": "#CCCCCC"}, {"viewer_text_colour": "#FFFFFF", "viewer_background_colour": "#FEFEFE"},
])
def test_TC_PUB01_009_S02_a_hostile_or_unreadable_theme_is_refused_with_a_422_and_nothing_is_stored(api, bad):
    t = api.make_tenant()["id"]
    r = api.as_tenant(t, "PATCH", CURRENT, bad)
    assert_error(r, 422, "VALIDATION_FAILED")
    assert clean(r)
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["viewer"] == {"text_colour": "#1A1A1A", "background_colour": "#FFFFFF", "font": "system", "logo_url": ""}


def test_TC_PUB01_009_S01_the_theme_of_one_tenant_is_never_shown_to_another_and_a_reset_brings_back_the_default(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    wa, wb = publish(api, a, build(api, a)), publish(api, b, build(api, b))
    assert api.as_tenant(a, "PATCH", CURRENT, {"viewer_font": "mono", "viewer_logo_url": "https://cdn.example.org/a.png"}).status_code == 200
    assert api.as_tenant(a, "GET", f"{PUBLISHED}/{wa['doc']}").json()["data"]["theme"]["font"] == "mono"
    theme_b = api.as_tenant(b, "GET", f"{PUBLISHED}/{wb['doc']}").json()["data"]["theme"]
    assert theme_b["font"] == "system" and theme_b["logo_url"] == ""
    assert api.as_tenant(a, "PATCH", CURRENT, {"reset": ["viewer_font", "viewer_logo_url"]}).status_code == 200
    assert api.as_tenant(a, "GET", f"{PUBLISHED}/{wa['doc']}").json()["data"]["theme"]["font"] == "system"


def test_TC_PUB01_009_S03_requests_above_the_rate_limit_answer_429_on_the_viewer_routes(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")
