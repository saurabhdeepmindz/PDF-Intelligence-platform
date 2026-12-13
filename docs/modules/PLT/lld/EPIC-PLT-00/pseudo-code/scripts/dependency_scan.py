"""
@file    dependency_scan.py
@module  EPIC-PLT-00 Security Baseline

@description
Supports the story. In plain words: this helps the story work.

@author  Deepmindz presales
@version 0.1.0
@since   2026-12-11

@lld           LLD-EPIC-PLT-00-security-baseline-v0.1.md
@lld-file      docs/modules/PLT/lld/EPIC-PLT-00/LLD-EPIC-PLT-00-security-baseline-v0.1.md
@pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/scripts/dependency_scan.py
@lld-synced    v0.1
@status        built

@story   US-PLT00-005
@subtask ST-PLT00-005-BE-04
"""
import json
from pathlib import Path

BLOCKING = ("critical", "high")


class DependencyScan:
    """
    DependencyScan
    Scans the dependency files and the audit result before a release.
    In plain words: this stops a build on a serious known weakness that has a fix, and checks the lock files, the component list and the install rules.

    @rtm      epic EPIC-PLT-00; stories US-PLT00-005; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
    @story    US-PLT00-005
    @contract none
    @ac       AC-SEC-PLT-32, AC-SEC-PLT-33, AC-SEC-PLT-34, AC-SEC-PLT-35, AC-SEC-PLT-36, AC-SEC-PLT-43
    @owasp   A06 AC-SEC-PLT-32
    @owasp   A06 AC-SEC-PLT-33
    @owasp   A06 AC-SEC-PLT-34
    @owasp   A06 AC-SEC-PLT-35
    @owasp   A06 AC-SEC-PLT-36
    """

    def run_audit(self, report):
        """
        Run audit.
        In plain words: read the result of `npm audit --json`; critical and high findings with a fix stop the build; the others without a fix are logged with a reason.

        @story    US-PLT00-005
        @subtask  ST-PLT00-005-BE-04
        @contract none
        @ac       AC-SEC-PLT-32
        @dependencies none (leaf component)
        @param   report - the parsed audit result
        @returns {"stop": bool, "blocking": [package names], "logged": [{"package", "severity", "reason"}]}
        """
        blocking, logged = [], []
        for name, v in sorted(report.get("vulnerabilities", {}).items()):
            if v.get("severity") not in BLOCKING:
                continue
            if v.get("fixAvailable"):
                blocking.append(name)
            else:
                logged.append({"package": name, "severity": v["severity"], "reason": "no fix is available yet; owner decision recorded in the defect register"})
        return {"stop": bool(blocking), "blocking": blocking, "logged": logged}

    def missing_locks(self, root, areas):
        """Names of the areas that have a package.json but no package-lock.json (AC-SEC-PLT-33)."""
        root = Path(root)
        return [a for a in areas if (root / a / "package.json").exists() and not (root / a / "package-lock.json").exists()]

    def components(self, lock):
        """Every package of a lock file, direct and indirect, with its version, sorted (AC-SEC-PLT-34)."""
        out = {}
        for path, info in lock.get("packages", {}).items():
            if path and "version" in info:
                out[path.split("node_modules/")[-1]] = info["version"]
        return [{"name": n, "version": v} for n, v in sorted(out.items())]

    def install_problems(self, lock, registry):
        """Packages with no hash, or not from the approved registry (AC-SEC-PLT-35)."""
        problems = []
        for path, info in sorted(lock.get("packages", {}).items()):
            if not path or "version" not in info:
                continue
            name = path.split("node_modules/")[-1]
            if "integrity" not in info:
                problems.append({"package": name, "problem": "no hash"})
            elif not str(info.get("resolved", "")).startswith(registry):
                problems.append({"package": name, "problem": "not from the approved registry"})
        return problems
