#!/usr/bin/env python3
"""check_branch_rules.py - read the branch rules of the repository and fail when the main line is not protected.
Needs REPO_TOKEN (read-only) and GITHUB_REPOSITORY (owner/name) in the environment of the build. Reads, never sets."""
import json, os, sys, urllib.request

def main():
    repo, tok = os.environ.get("GITHUB_REPOSITORY"), os.environ.get("REPO_TOKEN")
    if not repo or not tok: print("GITHUB_REPOSITORY and REPO_TOKEN are required"); return 2
    req = urllib.request.Request("https://api.github.com/repos/%s/branches/main/protection" % repo, headers={"Authorization": "Bearer " + tok, "Accept": "application/vnd.github+json"})
    try: p = json.load(urllib.request.urlopen(req, timeout=20))
    except Exception as e: print("PROBLEM: branch protection not readable:", type(e).__name__); return 1
    bad = []
    if int((p.get("required_pull_request_reviews") or {}).get("required_approving_review_count", 0)) < 1: bad.append("a change needs at least one approving review")
    if not (p.get("required_status_checks") or {}).get("contexts") and not (p.get("required_status_checks") or {}).get("checks"): bad.append("the pipeline must be a required check")
    if (p.get("allow_force_pushes") or {}).get("enabled"): bad.append("force pushes must be off")
    if not (p.get("enforce_admins") or {}).get("enabled"): bad.append("rules must apply to administrators")
    for b in bad: print("PROBLEM:", b)
    print("RESULT:", "FAIL" if bad else "PASS"); return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(main())
