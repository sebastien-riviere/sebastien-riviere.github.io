#!/usr/bin/env python3
"""Merge observatoire data.json items into a cumulative history file.

data.json keeps only the last 300 notices; historique.json keeps every notice
ever seen (compact fields), so the dashboard can count by year, month, theme,
region and procedure.

Usage:
  obs_history.py                 merge the current data.json
  obs_history.py --bootstrap     rebuild from every git version of data.json
"""
import json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = "outils/observatoire-ia/data.json"
HIST = ROOT / "outils/observatoire-ia/historique.json"
FIELDS = ("dp", "th", "ia", "s", "src", "dep", "proc", "fam", "tm")


def key(it):
    return (it.get("k") or it.get("u") or "").strip()


def fix(v):
    """Repair UTF-8 read as Latin-1 (e.g. 'ProcÃ©dure')."""
    if isinstance(v, str) and "Ã" in v:
        try:
            v = v.encode("latin-1").decode("utf-8")
        except (UnicodeDecodeError, UnicodeEncodeError):
            pass
    return v


def compact(it):
    it = {f: fix(v) for f, v in it.items()}
    if it.get("dep"):
        it["dep"] = ",".join(d.strip().zfill(2) for d in str(it["dep"]).split(",") if d.strip())
    out = {"k": key(it)}
    for f in FIELDS:
        v = it.get(f)
        if v not in (None, "", 0) or f == "ia":
            out[f] = v if v is not None else 0
    return out


def merge(store, items):
    added = 0
    for it in items:
        k = key(it)
        if not k or not it.get("dp"):
            continue
        new = compact(it)
        old = store.get(k)
        if old is None:
            store[k] = new
            added += 1
        else:  # keep earliest publication date, fill fields that were empty
            for f, v in new.items():
                if f not in old or old[f] in ("", None) or "Ã" in str(old[f]):
                    old[f] = v
            if new["dp"] < old["dp"]:
                old["dp"] = new["dp"]
    return added


def load():
    if HIST.exists():
        h = json.loads(HIST.read_text(encoding="utf-8"))
        return {x["k"]: compact(x) for x in h.get("items", [])}, h.get("depuis")
    return {}, None


def save(store, maj):
    items = sorted(store.values(), key=lambda x: (x["dp"], x["k"]))
    out = {"maj": maj, "depuis": items[0]["dp"] if items else None, "total": len(items),
           "note": "Historique cumulé des avis captés par l'observatoire (dédoublonnés). Collecte quotidienne depuis le 20/06/2026 ; les mois antérieurs ne comptent que les avis encore ouverts à cette date.",
           "items": items}
    HIST.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def main():
    store, _ = load()
    if "--bootstrap" in sys.argv:
        revs = subprocess.run(["git", "-C", str(ROOT), "log", "--format=%H", "--reverse", "--", DATA],
                              capture_output=True, text=True, check=True).stdout.split()
        for r in revs:
            raw = subprocess.run(["git", "-C", str(ROOT), "show", f"{r}:{DATA}"], capture_output=True, text=True)
            if raw.returncode:
                continue
            try:
                merge(store, json.loads(raw.stdout).get("items", []))
            except ValueError:
                pass
        print(f"bootstrap: {len(revs)} versions")
    d = json.loads((ROOT / DATA).read_text(encoding="utf-8"))
    added = merge(store, d.get("items", []))
    save(store, d.get("maj"))
    print(f"historique: {len(store)} avis (+{added})")


if __name__ == "__main__":
    main()
