"""
@file    test_content_structure_learning_api.py
@module  EPIC-STR-01 AI document structuring
@description Contract tests of the learning part of the platform (US-STR01-011): the tenant setting structure_learning switches learning on or off and is checked, and the structured output says which lessons it used (none until reviewers teach it; the route to teach it is not built yet).
@story   US-STR01-011
@ac      AC-STR-41, AC-STR-42, AC-STR-43, AC-STR-44
@subtask ST-STR01-011-BE-03
"""
from test_content_structure_api import CURRENT, REPORT, structure_of
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_tenants_api import assert_error


def test_TC_STR01_011_C01_learning_is_on_by_default_and_can_be_switched_off(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["structure"]["learning"] is True
    assert api.as_tenant(t, "PATCH", CURRENT, {"structure_learning": False}).status_code == 200
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["structure"]["learning"] is False


def test_TC_STR01_011_C02_a_setting_that_is_not_true_or_false_is_refused(api):
    t = api.make_tenant()["id"]
    for bad in ("yes", 1, None, []):
        assert_error(api.as_tenant(t, "PATCH", CURRENT, {"structure_learning": bad}), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["structure"]["learning"] is True


def test_TC_STR01_011_C03_the_structure_says_which_lessons_it_used_and_none_before_anything_is_taught(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    assert api.as_tenant(t, "GET", structure_of(d)).json()["data"]["processing"]["learned"] == []
    api.as_tenant(t, "PATCH", CURRENT, {"structure_learning": False})
    assert api.as_tenant(t, "GET", structure_of(d)).json()["data"]["processing"]["learned"] == []
