# Releases and sprints

Made and filled by `/prd` (skill `prd-from-lld`).

```
docs/releases/
  R1/
    RELEASE.md                 scope (stories and sub-tasks), its sprints, client UAT, go / no-go
    sprints/
      S01/  PRD.md  TASKS.md  WALKTHROUGH.md  test-results/
      S02/  PRD.md  TASKS.md  WALKTHROUGH.md  test-results/
    test-results/              release journeys and the release regression
  R2/ ... (S03, S04)
  planned/                     plans for work not yet in a release
  archive/                     papers replaced by a re-cut or a rewrite
```

| Rule | Detail |
|---|---|
| Sprint numbers | Run on across the project: S01, S02, S03 ... |
| Release size | 2 sprints, then one week of client UAT (when the release has a screen). Changed only when the owner says so. |
| Sprint size | At most 10 tasks in a sprint, counting the baseline task, the closing regression task and (in the second sprint of a release) the release gate task. |
| Who makes the folders | `/prd`. It states which release and sprint it chose and why. |
| Dates | Filled at sprint planning, never guessed. |
| Test results | With the sprint: `sprints/S<nn>/test-results/`; release level in `R<n>/test-results/`. Map: `modules/<MODULE>/test-results-index/INDEX.md`. |
| Check | `python check_docs.py --docs <project>/docs` (skill `setup-project-docs`). |
