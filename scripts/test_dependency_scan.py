"""
@file    test_dependency_scan.py
@module  EPIC-PLT-00 Security Baseline

@description
Security tests of the dependency scan. In plain words: a build stops on a known serious weakness that has a fix,
weaknesses without a fix are logged with a reason, the dependency files are locked, the component list can be made,
packages are installed only from the lock file, and the release image is built only by the pipeline.

@tc       TC-PLT00-005-S07, TC-PLT00-005-S08, TC-PLT00-005-S09, TC-PLT00-005-S10, TC-PLT00-005-S11, TC-PLT00-005-S12
@story    US-PLT00-005
@ac       AC-SEC-PLT-32, AC-SEC-PLT-33, AC-SEC-PLT-34, AC-SEC-PLT-35, AC-SEC-PLT-36, AC-SEC-PLT-43
@contract none
@subtask  ST-PLT00-005-BE-04

Run: python -m unittest scripts.test_dependency_scan   (standard library only; pytest also runs it)
"""
import json
import tempfile
import unittest
from pathlib import Path

from scripts.dependency_scan import DependencyScan

ROOT = Path(__file__).resolve().parent.parent


def audit(*vulns):
    return {"vulnerabilities": {name: {"severity": sev, "fixAvailable": fix, "via": [{"title": f"{name} issue"}]} for name, sev, fix in vulns}}


class DependencyScanTests(unittest.TestCase):
    def setUp(self):
        self.scan = DependencyScan()

    # In plain words: a critical or high finding that has a fix stops the build; one without a fix is logged with a reason.
    def test_s07_audit_stops_on_fixable_high_and_logs_the_rest(self):
        r = self.scan.run_audit(audit(("a", "critical", True), ("b", "high", False), ("c", "moderate", True), ("d", "high", {"name": "d", "version": "2.0.0"})))
        self.assertTrue(r["stop"])
        self.assertEqual(sorted(r["blocking"]), ["a", "d"])
        self.assertEqual([x["package"] for x in r["logged"]], ["b"])
        self.assertIn("no fix", r["logged"][0]["reason"])
        self.assertFalse(self.scan.run_audit(audit(("b", "high", False), ("c", "moderate", True)))["stop"])

    def test_s07_the_pipeline_runs_the_audit_at_high_level(self):
        self.assertIn("npm audit --audit-level=high", (ROOT / "Jenkinsfile").read_text(encoding="utf8"))

    # In plain words: dependency files are locked, and updates come on a schedule.
    def test_s08_a_folder_with_a_package_file_needs_a_lock_file(self):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / "a").mkdir(); (Path(d) / "a" / "package.json").write_text("{}")
            (Path(d) / "b").mkdir(); (Path(d) / "b" / "package.json").write_text("{}"); (Path(d) / "b" / "package-lock.json").write_text("{}")
            self.assertEqual(self.scan.missing_locks(Path(d), ["a", "b"]), ["a"])

    def test_s08_the_back_end_is_locked(self):
        self.assertEqual(self.scan.missing_locks(ROOT, ["backend"]), [])

    # In plain words: a list of every component, direct and indirect, with versions, can be made for a release.
    def test_s09_the_component_list_has_every_package_with_its_version(self):
        lock = {"packages": {"": {"name": "x"}, "node_modules/a": {"version": "1.0.0"}, "node_modules/a/node_modules/b": {"version": "2.1.0"}}}
        self.assertEqual(self.scan.components(lock), [{"name": "a", "version": "1.0.0"}, {"name": "b", "version": "2.1.0"}])
        self.assertIn("cyclonedx", (ROOT / "Jenkinsfile").read_text(encoding="utf8"))

    # In plain words: packages come only from the approved registry, from the lock file, and a package without a hash stops the build.
    def test_s10_install_is_from_the_lock_file_and_every_package_has_a_hash(self):
        text = (ROOT / "Jenkinsfile").read_text(encoding="utf8")
        self.assertIn("npm ci", text)
        self.assertNotIn("npm install", text)
        lock = {"packages": {"": {}, "node_modules/a": {"version": "1", "integrity": "sha512-x", "resolved": "https://registry.npmjs.org/a/-/a-1.tgz"}, "node_modules/b": {"version": "1", "resolved": "https://registry.npmjs.org/b/-/b-1.tgz"}, "node_modules/c": {"version": "1", "integrity": "sha512-y", "resolved": "https://evil.example.com/c.tgz"}}}
        self.assertEqual(self.scan.install_problems(lock, "https://registry.npmjs.org/"), [{"package": "b", "problem": "no hash"}, {"package": "c", "problem": "not from the approved registry"}])

    def test_s10_the_back_end_lock_file_passes_the_install_check(self):
        lock = json.loads((ROOT / "backend" / "package-lock.json").read_text(encoding="utf8"))
        self.assertEqual(self.scan.install_problems(lock, "https://registry.npmjs.org/"), [])

    # In plain words: the main line is protected and the pipeline checks the branch rules.
    def test_s11_the_pipeline_reads_the_branch_rules(self):
        self.assertIn("check_branch_rules.py", (ROOT / "Jenkinsfile").read_text(encoding="utf8"))
        self.assertTrue((ROOT / "scripts" / "check_branch_rules.py").exists())

    # In plain words: the release image is built only by the pipeline.
    def test_s12_the_release_image_is_built_only_in_the_pipeline_files(self):
        for name in ("Jenkinsfile", ".github/workflows/build.yml"):
            self.assertRegex((ROOT / name).read_text(encoding="utf8"), r"docker build|docker\.build|\.build\(")
        others = [p for p in (ROOT / "deploy").rglob("*") if p.is_file() and p.suffix in (".sh", ".yml", ".yaml") and "docker build" in p.read_text(encoding="utf8", errors="ignore")]
        self.assertEqual(others, [])


if __name__ == "__main__":
    unittest.main()
