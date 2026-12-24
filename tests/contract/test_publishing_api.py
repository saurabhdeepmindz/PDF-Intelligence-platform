"""
@file    test_publishing_api.py
@module  EPIC-PUB-01 Publishing and document viewer (APIs)
@description Contract tests of publish and unpublish (US-PUB01-001): only a review that has completed all its approvals can be published; one version is published at a time; who published and who took it off, and when, are kept; a repeat changes nothing; only the tenant that owns the document reaches it.
@story   US-PUB01-001
@ac      AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
@subtask ST-PUB01-001-BE-05
"""
from datetime import datetime, timedelta, timezone

from test_review_api import REVIEWS, decide, opened
from test_tenants_api import UNKNOWN_ID, assert_error
from test_content_structure_api import CURRENT


def approved(api, t):
    d, _, fees = opened(api, t)
    assert decide(api, t, d, "approve", {"base_revision": 1}).status_code == 200
    return d, fees


def publish(api, t, d, body=None):
    return api.as_tenant(t, "POST", f"{REVIEWS}/{d}/publish", body)


def unpublish(api, t, d, body=None):
    return api.as_tenant(t, "POST", f"{REVIEWS}/{d}/unpublish", body)


def events(api, t, action):
    return [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == action]


def test_TC_PUB01_001_C01_an_approved_review_is_published_with_who_and_when(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    r = publish(api, t, d, {"note": "Spring release"})
    assert r.status_code == 200, r.text
    p = r.json()["data"]
    assert p["id"] == d and p["document_id"] == d and p["status"] == "published" and p["published"] is True and p["changed"] is True
    assert p["version"] == 1 and p["revision"] == 2 and p["note"] == "Spring release" and p["published_by"] and p["published_at"]
    assert p["unpublished_by"] is None and p["unpublished_at"] is None
    rows = events(api, t, "publication.published")
    assert len(rows) == 1 and rows[0]["result"] == "success" and rows[0]["detail"]["version"] == 1 and rows[0]["detail"]["replaced"] is False
    assert "Spring" not in str(rows)


def test_TC_PUB01_001_C02_a_review_that_has_not_completed_its_approvals_is_refused(api):
    t = api.make_tenant()["id"]
    d, _, _ = opened(api, t)
    assert_error(publish(api, t, d), 409, "CONFLICT")
    assert api.as_tenant(t, "PATCH", CURRENT, {"review_approval_levels": 2}).status_code == 200
    d2, _, _ = opened(api, t)
    assert decide(api, t, d2, "approve", {"base_revision": 1}).status_code == 200
    assert_error(publish(api, t, d2), 409, "CONFLICT")
    d3, _, _ = opened(api, t)
    assert decide(api, t, d3, "reject", {"base_revision": 1, "reason": "No."}).status_code == 200
    assert_error(publish(api, t, d3), 409, "CONFLICT")
    assert events(api, t, "publication.published") == []
    assert len(events(api, t, "publication.refused")) == 3


def test_TC_PUB01_001_C03_a_repeat_changes_nothing_and_is_recorded_once(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    a = publish(api, t, d).json()["data"]
    b = publish(api, t, d, {"note": "again"}).json()["data"]
    assert b["changed"] is False and b["published_at"] == a["published_at"] and b["note"] is None and b["status"] == "published"
    assert len(events(api, t, "publication.published")) == 1


def test_TC_PUB01_001_C04_a_document_is_taken_off_publication_and_can_be_published_again(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    publish(api, t, d)
    r = unpublish(api, t, d, {"note": "Wrong file"})
    assert r.status_code == 200, r.text
    u = r.json()["data"]
    assert u["status"] == "unpublished" and u["published"] is False and u["changed"] is True and u["unpublished_by"] and u["unpublished_at"] and u["published_by"] and u["version"] == 1
    again = unpublish(api, t, d).json()["data"]
    assert again["changed"] is False and again["status"] == "unpublished"
    rows = events(api, t, "publication.unpublished")
    assert len(rows) == 1 and "Wrong" not in str(rows)
    back = publish(api, t, d).json()["data"]
    assert back["status"] == "published" and back["changed"] is True and back["unpublished_by"] == u["unpublished_by"]


def test_TC_PUB01_001_C05_a_document_that_was_never_published_is_answered_as_unpublished(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    u = unpublish(api, t, d).json()["data"]
    assert u["status"] == "unpublished" and u["changed"] is False and u["version"] is None and u["published_at"] is None
    assert events(api, t, "publication.unpublished") == []


def test_TC_PUB01_001_S01_other_tenants_unknown_ids_roles_bad_bodies_and_no_sign_in_change_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, _ = approved(api, a)
    for what in ("publish", "unpublish"):
        assert_error(api.as_tenant(b, "POST", f"{REVIEWS}/{d}/{what}", {}), 404, "NOT_FOUND")
        assert_error(api.as_tenant(a, "POST", f"{REVIEWS}/{UNKNOWN_ID}/{what}", {}), 404, "NOT_FOUND")
        assert_error(api.as_tenant(a, "POST", f"{REVIEWS}/not-an-id/{what}", {}), 404, "NOT_FOUND")
        assert_error(api.call("POST", f"{REVIEWS}/{d}/{what}", None, {}), 401, "UNAUTHENTICATED")
        assert_error(api.as_admin("POST", f"{REVIEWS}/{d}/{what}", {}), 403, "PERMISSION_DENIED")
        for bad in ({"status": "published"}, {"tenant_id": b}, {"note": 5}, {"note": "x" * 501}, {"version": 3}, [1]):
            assert_error(api.as_tenant(a, "POST", f"{REVIEWS}/{d}/{what}", bad), 422, "VALIDATION_FAILED")
    assert api.as_tenant(b, "GET", f"{REVIEWS}/{d}").status_code == 404
    assert unpublish(api, a, d).json()["data"]["status"] == "unpublished"
    assert events(api, a, "publication.published") == []


def audience(api, t, d, body=None, get=False):
    return api.as_tenant(t, "GET" if get else "PUT", f"{REVIEWS}/{d}/audience", None if get else body)


def test_TC_PUB01_002_C01_a_document_never_given_an_audience_is_open_to_all_users(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    r = audience(api, t, d, get=True)
    assert r.status_code == 200, r.text
    a = r.json()["data"]
    assert a["id"] == d and a["document_id"] == d and a["mode"] == "all" and a["roles"] == [] and a["groups"] == []
    assert a["set_by"] is None and a["set_at"] is None and a["published"] is False and a["changed"] is False


def test_TC_PUB01_002_C02_chosen_roles_and_groups_are_set_read_back_and_recorded_without_the_names(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    r = audience(api, t, d, {"mode": "selected", "roles": ["Clinician", "Auditor"], "groups": ["ward-7"]})
    assert r.status_code == 200, r.text
    a = r.json()["data"]
    assert a["mode"] == "selected" and a["roles"] == ["Clinician", "Auditor"] and a["groups"] == ["ward-7"] and a["changed"] is True and a["set_by"] and a["set_at"]
    got = audience(api, t, d, get=True).json()["data"]
    assert got["mode"] == "selected" and got["roles"] == ["Clinician", "Auditor"] and got["set_at"] == a["set_at"] and got["changed"] is False
    rows = events(api, t, "publication.audience_set")
    assert len(rows) == 1 and rows[0]["detail"]["roles"] == 2 and rows[0]["detail"]["groups"] == 1 and "Clinician" not in str(rows) and "ward-7" not in str(rows)


def test_TC_PUB01_002_C03_a_change_counts_at_once_and_a_repeat_changes_nothing(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    audience(api, t, d, {"mode": "selected", "roles": ["A"]})
    again = audience(api, t, d, {"mode": "selected", "roles": ["A"]}).json()["data"]
    assert again["changed"] is False
    assert audience(api, t, d, {"mode": "selected", "roles": ["A", "B"]}).json()["data"]["changed"] is True
    assert audience(api, t, d, get=True).json()["data"]["roles"] == ["A", "B"]
    assert audience(api, t, d, {"mode": "all"}).json()["data"]["roles"] == []
    assert audience(api, t, d, get=True).json()["data"]["mode"] == "all"
    assert len(events(api, t, "publication.audience_set")) == 3


def test_TC_PUB01_002_C04_the_audience_stays_when_the_document_is_published_and_taken_off(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    audience(api, t, d, {"mode": "selected", "groups": ["ward-7"]})
    assert publish(api, t, d).json()["data"]["status"] == "published"
    a = audience(api, t, d, get=True).json()["data"]
    assert a["published"] is True and a["groups"] == ["ward-7"]
    assert unpublish(api, t, d).json()["data"]["status"] == "unpublished"
    a = audience(api, t, d, get=True).json()["data"]
    assert a["published"] is False and a["groups"] == ["ward-7"]
    assert audience(api, t, d, {"mode": "all"}).json()["data"]["published"] is False


def test_TC_PUB01_002_S01_other_tenants_unknown_ids_roles_and_hostile_bodies_change_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, _ = approved(api, a)
    audience(api, a, d, {"mode": "selected", "roles": ["Keep"]})
    for get in (True, False):
        assert_error(audience(api, b, d, {"mode": "all"}, get=get), 404, "NOT_FOUND")
        assert_error(audience(api, a, UNKNOWN_ID, {"mode": "all"}, get=get), 404, "NOT_FOUND")
        assert_error(audience(api, a, "not-an-id", {"mode": "all"}, get=get), 404, "NOT_FOUND")
        m = "GET" if get else "PUT"
        assert_error(api.call(m, f"{REVIEWS}/{d}/audience", None, None if get else {"mode": "all"}), 401, "UNAUTHENTICATED")
        assert_error(api.as_admin(m, f"{REVIEWS}/{d}/audience", None if get else {"mode": "all"}), 403, "PERMISSION_DENIED")
    for bad in ({}, {"mode": "everyone"}, {"mode": "all", "roles": ["A"]}, {"mode": "selected"}, {"mode": "selected", "roles": []}, {"mode": "selected", "roles": "Admin"},
                {"mode": "selected", "roles": ["<script>"]}, {"mode": "selected", "roles": ["x" * 101]}, {"mode": "selected", "roles": [str(i) for i in range(51)]},
                {"mode": "all", "tenant_id": b}, {"mode": "all", "published": True}, [1]):
        assert_error(audience(api, a, d, bad), 422, "VALIDATION_FAILED")
    got = audience(api, a, d, get=True).json()["data"]
    assert got["mode"] == "selected" and got["roles"] == ["Keep"]
    assert audience(api, b, d, get=True).status_code == 404


IST = timezone(timedelta(hours=5, minutes=30))


def later(days, hour=9, minute=30):
    """A local date and time in the default time zone of a tenant (Asia/Kolkata), some days from now, as the API writes it."""
    t = (datetime.now(IST) + timedelta(days=days)).replace(hour=hour, minute=minute, second=0, microsecond=0)
    return t.strftime("%Y-%m-%dT%H:%M"), t.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:00.000Z")


def schedule(api, t, d, body):
    return api.as_tenant(t, "PUT", f"{REVIEWS}/{d}/schedule", body)


def test_TC_PUB01_008_C01_a_publication_and_an_expiry_are_scheduled_in_the_time_zone_of_the_tenant(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    (p_local, p_utc), (e_local, e_utc) = later(10), later(40, 23, 59)
    r = schedule(api, t, d, {"publish_at": p_local, "expire_at": e_local})
    assert r.status_code == 200, r.text
    s = r.json()["data"]
    assert s["id"] == d and s["time_zone"] == "Asia/Kolkata" and s["publish_at"] == p_local and s["expire_at"] == e_local
    assert s["publish_at_utc"] == p_utc and s["expire_at_utc"] == e_utc and s["status"] == "unpublished" and s["changed"] is True and s["set_by"] and s["set_at"]
    assert publish(api, t, d).json()["data"]["status"] == "published"
    rows = events(api, t, "publication.scheduled")
    assert len(rows) == 1 and rows[0]["detail"]["publish"] is True and rows[0]["detail"]["expire"] is True and p_local not in str(rows)


def test_TC_PUB01_008_C02_the_time_zone_set_for_the_tenant_decides_the_moment(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    local, _ = later(20, 12, 0)
    kolkata = schedule(api, t, d, {"publish_at": local}).json()["data"]["publish_at_utc"]
    assert api.as_tenant(t, "PATCH", CURRENT, {"time_zone": "UTC"}).status_code == 200
    s = schedule(api, t, d, {"publish_at": local}).json()["data"]
    assert s["time_zone"] == "UTC" and s["publish_at_utc"].startswith(local) and s["publish_at_utc"] != kolkata and s["changed"] is True


def test_TC_PUB01_008_C03_a_schedule_is_changed_cancelled_and_a_repeat_changes_nothing(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    a, _ = later(10)
    b, _ = later(12)
    assert schedule(api, t, d, {"publish_at": a}).json()["data"]["changed"] is True
    assert schedule(api, t, d, {"publish_at": a}).json()["data"]["changed"] is False
    m = schedule(api, t, d, {"publish_at": b}).json()["data"]
    assert m["publish_at"] == b and m["changed"] is True
    c = schedule(api, t, d, {}).json()["data"]
    assert c["publish_at"] is None and c["expire_at"] is None and c["publish_at_utc"] is None and c["changed"] is True
    assert schedule(api, t, d, {"publish_at": None, "expire_at": None}).json()["data"]["changed"] is False
    assert [x["action"] for x in reversed([x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"].startswith("publication.sched")])] == ["publication.scheduled", "publication.scheduled", "publication.schedule_cancelled"]


def test_TC_PUB01_008_C04_a_review_without_all_approvals_cannot_be_scheduled_but_a_cancel_is_allowed(api):
    t = api.make_tenant()["id"]
    d, _, _ = opened(api, t)
    a, _ = later(10)
    assert_error(schedule(api, t, d, {"publish_at": a}), 409, "CONFLICT")
    assert schedule(api, t, d, {}).json()["data"]["changed"] is False


def test_TC_PUB01_008_S01_past_times_wrong_order_hostile_bodies_other_tenants_and_no_sign_in_change_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, _ = approved(api, a)
    good, _ = later(10)
    early, _ = later(5)
    past, _ = later(-3)
    far, _ = later(4000)
    assert schedule(api, a, d, {"publish_at": good}).status_code == 200
    for bad in ({"publish_at": past}, {"expire_at": past}, {"publish_at": far}, {"publish_at": good, "expire_at": early}, {"publish_at": good, "expire_at": good},
                {"publish_at": "2031-02-30T09:00"}, {"publish_at": "tomorrow"}, {"publish_at": good + ":00"}, {"publish_at": good + "Z"}, {"publish_at": 5}, {"publish_at": [good]},
                {"status": "published"}, {"tenant_id": b}, {"publish_at": good, "note": "x"}, [good], "text"):
        assert_error(schedule(api, a, d, bad), 422, "VALIDATION_FAILED")
    assert_error(schedule(api, b, d, {"publish_at": good}), 404, "NOT_FOUND")
    assert_error(schedule(api, a, UNKNOWN_ID, {"publish_at": good}), 404, "NOT_FOUND")
    assert_error(schedule(api, a, "not-an-id", {"publish_at": good}), 404, "NOT_FOUND")
    assert_error(api.call("PUT", f"{REVIEWS}/{d}/schedule", None, {"publish_at": good}), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("PUT", f"{REVIEWS}/{d}/schedule", {"publish_at": good}), 403, "PERMISSION_DENIED")
    assert schedule(api, a, d, {"publish_at": good}).json()["data"]["changed"] is False


def controls(api, t, d, body=None, get=False):
    return api.as_tenant(t, "GET" if get else "PUT", f"{REVIEWS}/{d}/controls", None if get else body)


def test_TC_PUB01_006_C01_everything_is_allowed_until_a_publisher_blocks_it(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    c = controls(api, t, d, get=True).json()["data"]
    assert c["id"] == d and c["download"] is True and c["print"] is True and c["copy"] is True and c["set_by"] is None and c["set_at"] is None and c["changed"] is False


def test_TC_PUB01_006_C02_download_print_and_copy_are_blocked_one_by_one_and_recorded(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    r = controls(api, t, d, {"download": False})
    assert r.status_code == 200, r.text
    a = r.json()["data"]
    assert a["download"] is False and a["print"] is True and a["copy"] is True and a["changed"] is True and a["set_by"] and a["set_at"]
    b = controls(api, t, d, {"copy": False, "print": False}).json()["data"]
    assert (b["download"], b["print"], b["copy"]) == (False, False, False)
    got = controls(api, t, d, get=True).json()["data"]
    assert (got["download"], got["print"], got["copy"]) == (False, False, False) and got["changed"] is False
    rows = events(api, t, "publication.controls_set")
    assert len(rows) == 2 and rows[0]["detail"] == {"download": False, "print": False, "copy": False} or rows[1]["detail"] == {"download": False, "print": False, "copy": False}


def test_TC_PUB01_006_C03_a_repeat_changes_nothing_and_a_block_can_be_lifted_and_survives_publishing(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    assert controls(api, t, d, {"download": True, "print": True}).json()["data"]["changed"] is False
    controls(api, t, d, {"download": False})
    assert controls(api, t, d, {"download": False}).json()["data"]["changed"] is False
    assert publish(api, t, d).status_code == 200
    assert controls(api, t, d, get=True).json()["data"]["download"] is False
    assert unpublish(api, t, d).status_code == 200
    assert controls(api, t, d, {"download": True}).json()["data"]["changed"] is True
    assert len(events(api, t, "publication.controls_set")) == 2


def test_TC_PUB01_006_S01_other_tenants_unknown_ids_roles_and_hostile_bodies_change_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, _ = approved(api, a)
    controls(api, a, d, {"copy": False})
    for get in (True, False):
        assert_error(controls(api, b, d, {"copy": True}, get=get), 404, "NOT_FOUND")
        assert_error(controls(api, a, UNKNOWN_ID, {"copy": True}, get=get), 404, "NOT_FOUND")
        assert_error(controls(api, a, "not-an-id", {"copy": True}, get=get), 404, "NOT_FOUND")
        m = "GET" if get else "PUT"
        assert_error(api.call(m, f"{REVIEWS}/{d}/controls", None, None if get else {"copy": True}), 401, "UNAUTHENTICATED")
        assert_error(api.as_admin(m, f"{REVIEWS}/{d}/controls", None if get else {"copy": True}), 403, "PERMISSION_DENIED")
    for bad in ({}, {"download": "no"}, {"print": 0}, {"copy": None}, {"download": [True]}, {"download": False, "tenant_id": b}, {"status": "published"}, [True], "text"):
        assert_error(controls(api, a, d, bad), 422, "VALIDATION_FAILED")
    got = controls(api, a, d, get=True).json()["data"]
    assert got["copy"] is False and got["download"] is True
    assert controls(api, b, d, get=True).status_code == 404


def theme(api, t, body):
    return api.as_tenant(t, "PATCH", CURRENT, body)


def test_TC_PUB01_005_C01_the_theme_has_readable_defaults_and_is_saved_and_read_back(api):
    t = api.make_tenant()["id"]
    got = api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["viewer"]
    assert got == {"text_colour": "#1A1A1A", "background_colour": "#FFFFFF", "font": "system", "logo_url": ""}
    body = {"viewer_text_colour": "#000000", "viewer_background_colour": "#FFF8E7", "viewer_font": "serif", "viewer_logo_url": "https://cdn.example.org/logo.png"}
    r = theme(api, t, body)
    assert r.status_code == 200
    assert r.json()["data"]["settings"]["viewer"]["font"] == "serif"
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["viewer"]["logo_url"] == "https://cdn.example.org/logo.png"
    assert theme(api, t, {"reset": ["viewer_font", "viewer_logo_url"]}).json()["data"]["settings"]["viewer"]["font"] == "system"


def test_TC_PUB01_005_S01_unreadable_colours_bad_fonts_and_unsafe_logo_links_are_refused_and_nothing_is_stored(api):
    t = api.make_tenant()["id"]
    for bad in ({"viewer_text_colour": "#CCCCCC"}, {"viewer_background_colour": "#1A1A1A"}, {"viewer_text_colour": "#777777", "viewer_background_colour": "#888888"}):
        assert_error(theme(api, t, bad), 422, "VALIDATION_FAILED")
    for bad in ({"viewer_text_colour": "black"}, {"viewer_font": "comic"}, {"viewer_logo_url": "http://a.example.org/l.png"}, {"viewer_logo_url": "javascript:alert(1)"}, {"viewer_logo_url": "https://a.example.org/\"onload=x"}):
        assert_error(theme(api, t, bad), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["viewer"]["text_colour"] == "#1A1A1A"
    theme(api, t, {"viewer_text_colour": "#FFFFFF", "viewer_background_colour": "#000000"})
    assert_error(theme(api, t, {"reset": ["viewer_text_colour"]}), 422, "VALIDATION_FAILED")


PUBLISHED = "/api/v1/published"


def read(api, t, d, query="", anon=False):
    path = f"{PUBLISHED}/{d}" + (f"?{query}" if query else "")
    return api.call("GET", path) if anon else api.as_tenant(t, "GET", path)


def test_TC_PUB01_003_C01_a_published_document_is_read_with_its_sections_controls_and_theme(api):
    t = api.make_tenant()["id"]
    d, fees = approved(api, t)
    assert publish(api, t, d).status_code == 200
    r = read(api, t, d)
    assert r.status_code == 200, r.text
    v = r.json()["data"]
    assert v["id"] == d and v["document_id"] == d and v["version"] >= 1 and v["revision"] >= 1 and v["published_at"]
    ids = {n["id"] for n in v["nodes"]}
    assert fees["id"] in ids and all(n["parent_id"] is None or n["parent_id"] in ids for n in v["nodes"])
    assert [n["order"] for n in v["nodes"]] == sorted(n["order"] for n in v["nodes"])
    assert set(v["nodes"][0]) == {"id", "parent_id", "level", "order", "number", "title", "text", "page"}
    assert v["controls"] == {"download": True, "print": True, "copy": True}
    assert v["theme"]["text_colour"] == "#1A1A1A" and v["theme"]["background_colour"] == "#FFFFFF" and v["theme"]["font"] == "system"


def test_TC_PUB01_003_C02_a_document_not_published_now_is_not_found_and_is_found_again_when_published(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    assert_error(read(api, t, d), 404, "NOT_FOUND")
    publish(api, t, d)
    assert read(api, t, d).status_code == 200
    unpublish(api, t, d)
    assert_error(read(api, t, d), 404, "NOT_FOUND")
    publish(api, t, d)
    assert read(api, t, d).status_code == 200


def test_TC_PUB01_003_C03_a_reader_outside_the_audience_is_refused_and_the_change_counts_at_once(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    publish(api, t, d)
    assert audience(api, t, d, {"mode": "selected", "roles": ["Doctor"], "groups": ["Ward 7"]}).status_code == 200
    assert_error(read(api, t, d), 403, "FORBIDDEN")
    assert_error(read(api, t, d, "reader_roles=Visitor&reader_groups=Front%20desk"), 403, "FORBIDDEN")
    assert read(api, t, d, "reader_roles=Visitor,Doctor").status_code == 200
    assert read(api, t, d, "reader_groups=Ward%207").status_code == 200
    audience(api, t, d, {"mode": "all"})
    assert read(api, t, d).status_code == 200
    refused = events(api, t, "publication.read_refused")
    assert len(refused) == 2 and all(e["result"] == "refused" and e["detail"]["code"] == "FORBIDDEN" for e in refused)
    assert "Visitor" not in str(refused) and "Front" not in str(refused)


def test_TC_PUB01_003_C04_the_controls_and_the_theme_of_the_moment_are_shown(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    publish(api, t, d)
    controls(api, t, d, {"download": False, "copy": False})
    assert api.as_tenant(t, "PATCH", CURRENT, {"viewer_text_colour": "#000000", "viewer_background_colour": "#FFF8E7", "viewer_font": "serif", "viewer_logo_url": "https://cdn.example.org/logo.png"}).status_code == 200
    v = read(api, t, d).json()["data"]
    assert v["controls"] == {"download": False, "print": True, "copy": False}
    assert v["theme"]["font"] == "serif" and v["theme"]["background_colour"] == "#FFF8E7" and v["theme"]["logo_url"] == "https://cdn.example.org/logo.png"
    controls(api, t, d, {"download": True})
    assert read(api, t, d).json()["data"]["controls"]["download"] is True


def test_TC_PUB01_003_S01_other_tenants_unknown_ids_no_sign_in_and_hostile_queries_give_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, _ = approved(api, a)
    publish(api, a, d)
    assert_error(read(api, b, d), 404, "NOT_FOUND")
    for bad in (UNKNOWN_ID, "not-an-id", "..%2F..%2Fetc%2Fpasswd", "%00"):
        assert_error(read(api, a, bad), 404, "NOT_FOUND")
    assert_error(read(api, a, d, anon=True), 401, "UNAUTHENTICATED")
    for q in ("tenant_id=" + b, "role=A1", "reader_roles=%3Cscript%3E", "reader_roles=A,,B", "reader_groups=" + ",".join(f"g{i}" for i in range(51)), "reader_roles=" + "a" * 101):
        assert_error(read(api, a, d, q), 422, "VALIDATION_FAILED")
    assert read(api, a, d).status_code == 200


def fetch_file(api, t, d, query="", anon=False):
    path = f"{PUBLISHED}/{d}/file" + (f"?{query}" if query else "")
    return api.call("GET", path) if anon else api.as_tenant(t, "GET", path)


def test_TC_PUB01_004_C01_the_original_pdf_is_downloaded_as_a_file_and_each_download_is_recorded(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    assert_error(fetch_file(api, t, d), 404, "NOT_FOUND")
    publish(api, t, d)
    r = fetch_file(api, t, d)
    assert r.status_code == 200, r.text[:200]
    assert r.content.startswith(b"%PDF") and r.headers["Content-Type"] == "application/pdf"
    assert r.headers["Content-Disposition"].startswith("attachment; filename=") and r.headers["X-Content-Type-Options"] == "nosniff"
    assert int(r.headers["Content-Length"]) == len(r.content)
    fetch_file(api, t, d)
    got = events(api, t, "publication.downloaded")
    assert len(got) == 2 and all(e["result"] == "success" and e["target_id"] == d and e["detail"]["bytes"] == len(r.content) for e in got)


def test_TC_PUB01_004_C02_a_blocked_download_is_refused_by_the_platform_and_allowed_again_at_once(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    publish(api, t, d)
    controls(api, t, d, {"download": False})
    r = fetch_file(api, t, d)
    assert_error(r, 403, "FORBIDDEN")
    assert not r.content.startswith(b"%PDF")
    assert read(api, t, d).status_code == 200
    assert len(events(api, t, "publication.download_refused")) == 1 and not events(api, t, "publication.downloaded")
    controls(api, t, d, {"download": True})
    assert fetch_file(api, t, d).status_code == 200


def test_TC_PUB01_004_C03_the_file_follows_publication_and_audience(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    publish(api, t, d)
    audience(api, t, d, {"mode": "selected", "roles": ["Doctor"], "groups": []})
    assert_error(fetch_file(api, t, d), 403, "FORBIDDEN")
    assert fetch_file(api, t, d, "reader_roles=Doctor").status_code == 200
    unpublish(api, t, d)
    assert_error(fetch_file(api, t, d, "reader_roles=Doctor"), 404, "NOT_FOUND")


def test_TC_PUB01_004_S01_other_tenants_unknown_ids_no_sign_in_and_hostile_queries_give_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, _ = approved(api, a)
    publish(api, a, d)
    assert_error(fetch_file(api, b, d), 404, "NOT_FOUND")
    for bad in (UNKNOWN_ID, "not-an-id", "..%2F..%2Fetc%2Fpasswd", "%00"):
        assert_error(fetch_file(api, a, bad), 404, "NOT_FOUND")
    assert_error(fetch_file(api, a, d, anon=True), 401, "UNAUTHENTICATED")
    for q in ("tenant_id=" + b, "reader_roles=%3Cscript%3E", "reader_roles=A,,B", "format=zip"):
        assert_error(fetch_file(api, a, d, q), 422, "VALIDATION_FAILED")
    assert not events(api, a, "publication.downloaded")
    assert fetch_file(api, a, d).status_code == 200
