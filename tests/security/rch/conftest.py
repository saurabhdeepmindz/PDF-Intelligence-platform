"""
@file    conftest.py
@module  EPIC-RCH-01 security pack (tables, images, forms and rich element extraction)
@description Gives the security pack (tables, images, forms and rich element extraction) the same running API and client as the contract tests (one fixture, defined once in tests/contract/conftest.py).
"""
import importlib.util
import sys
from pathlib import Path

_contract = Path(__file__).resolve().parents[2] / "contract"
sys.path.insert(0, str(_contract))   # so the pack can use the helpers of the contract tests (assert_error, UNKNOWN_ID, text_pdf)
_spec = importlib.util.spec_from_file_location("contract_conftest", _contract / "conftest.py")
_mod = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_mod)
api = _mod.api
