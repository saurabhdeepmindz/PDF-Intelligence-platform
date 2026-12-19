"""
@file delivery_status.py
@module scripts
@description Builds docs/Pipeline/DELIVERY-STATUS.md and .html: modules, releases, sprints and user stories (built and pending) from the stories files and the release notes.
"""
import glob, html, json, math, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "Pipeline"
ROW = re.compile(r"^\| (US-[^|]*)\|[^|]*\|\s*(S\d+)", re.M)
IDS = re.compile(r"US-([A-Z]+\d+)-(\d+)((?:,\s*\d{3}\b)*)")


def row_ids(text):
    for cell, sp in ROW.findall(text):
        for epic, n, more in IDS.findall(cell):
            for k in [n] + re.findall(r"\d{3}", more):
                yield f"US-{epic}-{k}", sp
ORDER = "PLT TEN IDN AIG PIP ADM USG AUD DEV ING VAL OPS DOC EXT OCR STR RCH INS SRC CMP REV PUB GEN RDX FBK NOT OPX".split()


def num(tag):
    return int(re.sub(r"\D", "", tag))


def load():
    stories = {}
    for f in glob.glob(str(ROOT / "docs/modules/*/stories/*/stories.json")):
        for s in json.load(open(f, encoding="utf-8"))["stories"]:
            stories[s["id"]] = {"name": s["name"], "type": s["type"], "mod": s["id"].split("-")[1][:3]}
    built, rel_sprints = {}, {}
    for f in glob.glob(str(ROOT / "docs/releases/R*/RELEASE.md")):
        rel = Path(f).parent.name
        text = open(f, encoding="utf-8").read()
        pairs = list(row_ids(text))
        for sid, sp in pairs:
            built.setdefault(sid, (rel, sp))
        rel_sprints[rel] = sorted(set(re.findall(r"^S\d+", text, re.M)) | {sp for _, sp in pairs}, key=num)
    return stories, built, rel_sprints


def main():
    stories, built, rel_sprints = load()
    today = sys.argv[1] if len(sys.argv) > 1 else ""
    rels = sorted(rel_sprints, key=num)
    sprints = sorted({sp for r in rel_sprints.values() for sp in r}, key=num)
    total, done = len(stories), sum(1 for i in stories if i in built)
    pace = done / max(len(rels), 1)
    pending_rel = math.ceil((total - done) / pace) if pace else 0
    L = ["# Delivery status - PDF Intelligence Platform", "",
         f"Made {today}. Generated from the stories files and the release notes by `scripts/delivery_status.py`; refreshed at every sprint close.", "",
         "Written for: the product owner, to follow what is built and what is left.", "",
         "## 1. Totals", "", "| Item | Count |", "|---|---|",
         f"| Modules | {len(ORDER)} (complete {sum(1 for m in ORDER if all(i in built for i in stories if stories[i]['mod']==m))}) |",
         f"| User stories in the plan | {total} |", f"| User stories built | {done} |",
         f"| User stories pending | {total-done} |", f"| Releases cut so far | {len(rels)} (R1 to {rels[-1]}) |",
         f"| Sprints built so far | {len(sprints)} (S01 to {sprints[-1]}) |",
         f"| Stories per release so far | {pace:.1f} |",
         f"| Releases still to come (estimate) | about {pending_rel} at the same pace |", "",
         "The estimate is stories pending divided by the pace so far. It is a guide, not a plan: security packs and client screens (built last) change the pace. Two sprints make a release.", "",
         "## 2. Modules (build order)", "",
         "| Order | Module | Stories | Built | Pending | Done | Releases used | Next story |", "|---|---|---|---|---|---|---|---|"]
    mod_rows, pend = [], {}
    for n, m in enumerate(ORDER, 1):
        ids = sorted(i for i in stories if stories[i]["mod"] == m)
        b = [i for i in ids if i in built]
        p = [i for i in ids if i not in built]
        pend[m] = p
        rr = sorted({built[i][0] for i in b}, key=num)
        used = f"{rr[0]} to {rr[-1]}" if rr else "-"
        api = [i for i in p if stories[i]["type"] != "FE"]
        pick = (api or p or [None])[0]
        nxt = (f"{pick} {stories[pick]['name']}" + ("" if api else " (screens last)")) if pick else "-"
        state = "Complete" if not p else ("In progress" if b else "Not started")
        L.append(f"| {n} | {m} | {len(ids)} | {len(b)} | {len(p)} | {100*len(b)//max(len(ids),1)}% ({state}) | {used} | {nxt} |")
    L += ["", "## 3. Releases", "", "| Release | Sprints | User stories built |", "|---|---|---|"]
    for r in rels:
        ids = sorted((i for i, (rr, _) in built.items() if rr == r), key=lambda i: (num(built[i][1]), i))
        L.append(f"| {r} | {', '.join(rel_sprints[r])} | {'; '.join(ids) or '-'} |")
    L += ["", "## 4. User stories still to build", ""]
    for m in ORDER:
        if pend[m]:
            L += [f"### {m} ({len(pend[m])} pending)", "", "| Story | Name | Kind |", "|---|---|---|"]
            L += [f"| {i} | {stories[i]['name']} | {stories[i]['type']} |" for i in pend[m]] + [""]
    md = "\n".join(L) + "\n"
    (OUT / "DELIVERY-STATUS.md").write_text(md, encoding="utf-8")
    (OUT / "DELIVERY-STATUS.html").write_text(render(md), encoding="utf-8")
    print(f"DELIVERY-STATUS: {done}/{total} stories, {len(rels)} releases, about {pending_rel} to come")


def render(md):
    out, tbl = [], False
    for line in md.splitlines():
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip("|").split("|")]
            if set("".join(cells)) <= set("-"):
                continue
            tag = "th" if not tbl else "td"
            if not tbl:
                out.append("<table>")
            tbl = True
            out.append("<tr>" + "".join(f"<{tag}>{html.escape(c)}</{tag}>" for c in cells) + "</tr>")
            continue
        if tbl:
            out.append("</table>")
            tbl = False
        m = re.match(r"(#+) (.*)", line)
        if m:
            out.append(f"<h{len(m[1])}>{html.escape(m[2])}</h{len(m[1])}>")
        elif line.strip():
            out.append(f"<p>{html.escape(line)}</p>")
    if tbl:
        out.append("</table>")
    css = "body{font:14px Segoe UI,Arial;margin:24px;max-width:1200px}table{border-collapse:collapse;margin:8px 0}td,th{border:1px solid #ccc;padding:4px 8px;text-align:left;vertical-align:top}th{background:#eef}"
    return f"<!DOCTYPE html><html><head><meta charset='utf-8'><title>Delivery status</title><style>{css}</style></head><body>{''.join(out)}</body></html>"


if __name__ == "__main__":
    main()
