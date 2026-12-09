#!/usr/bin/env python3
"""Merge observatoire data.json items into a cumulative history file.

data.json keeps only the last 300 notices; historique.json keeps every notice
ever seen (compact fields), so the dashboard can count by year, month, theme,
region and procedure.

Noise is never deleted: a row that does not belong in the counts gets
`x` = "hors-sujet" (off-topic e-mail alert, telephony, meal vouchers) or
"doublon" (same notice already counted under another key). The dashboard
skips rows that carry `x`. The rules mirror obsBruit()/OBS_IA_RX in the
brain-os worker (workers/brain-os/src/index.ts): keep the two aligned.

Usage:
  obs_history.py                 merge the current data.json
  obs_history.py --bootstrap     rebuild from every git version of data.json
  obs_history.py --reclass       re-apply the rules to every stored row
"""
import json, re, subprocess, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = "outils/observatoire-ia/data.json"
HIST = ROOT / "outils/observatoire-ia/historique.json"
FIELDS = ("dp", "th", "ia", "s", "src", "dep", "proc", "fam", "tm", "x")

# Rules run on the normalized notice title (lower case, no accents or punctuation).
# "intelligence a$": titles cut at 90 characters in `k` end mid-word.
IA_RX = re.compile(r"intelligence artificielle|intelligence a$|intelligence art$|\bias?\b|machine learning"
                   r"|apprentissage automatique|deep learning|modeles? de langage|\bllm|vision par ordinateur"
                   r"|reseaux? de neurones|agent conversationnel|chatbot|callbot|voicebot|prompt engineering")
# Matched by "donnees" or "dematerialisation" but not IT/data work.
OFF_RX = re.compile(r"telecommunication|telephonie|voix (et )?donnees|\bvdi\b|services? voix|fixe (et )?mobile"
                    r"|donnees et de voix|titres? restaurant|cheques? dejeuner")
# E-mail alerts cover every subject; only these themes belong to the observatory.
NUM_RX = re.compile(r"donnees|\bdata\b|datalake|datawarehouse|business intelligence|decisionnel|dematerialis"
                    r"|logiciel|numerique|informatique|systemes? d information|digital|cyber|cloud"
                    r"|hebergement (de donnees|informatique|web|des (applications|sites|donnees|serveurs))"
                    r"|site (internet|web)|\bweb\b|application|plateforme (numerique|web|logiciel|de gestion|collaborative|lms)"
                    r"|\bsaas\b|\berp\b|\bged\b|serveurs?|infogerance|tierce maintenance"
                    r"|developpement (logiciel|d (une )?application|informatique|web)|automatisation|\brgpd\b|algorithm")


def norm(s):
    s = unicodedata.normalize("NFD", str(s or "").lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def title(it):
    """Normalized notice title: the full `o` when present, else the title half of `k`."""
    return norm(it.get("o")) if it.get("o") else norm(str(it.get("k", "")).split("|", 1)[-1])


def classify(row, text, source):
    """Set ia / th / x on a compact row from the notice title. Never lowers an ia=1."""
    is_ia = bool(IA_RX.search(text))
    if is_ia:
        row["ia"], row["th"] = 1, "ia"
    if row.get("x") == "doublon":
        return row
    if not is_ia and not row.get("ia") and (OFF_RX.search(text) or (source == "mail" and not NUM_RX.search(text))):
        row["x"] = "hors-sujet"
    else:
        row.pop("x", None)
    return row


def key(it):
    """Notice key: `k` (buyer|title) from the worker. Rows without `k` get the same
    buyer|title key rebuilt here: falling back to the URL (as on 20/06/2026) creates a
    second row for a notice that is later published with its `k`."""
    if it.get("k"):
        return str(it["k"]).strip()
    if it.get("o"):
        return (norm(it.get("a"))[:40] + "|" + norm(it["o"])[:90])[:140]
    return (it.get("u") or "").strip()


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
    return classify(out, title(it), it.get("s"))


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
            if new.get("ia"):
                old["ia"], old["th"] = 1, new["th"]
            if old.get("x") != "doublon":  # the full title in data.json decides
                if "x" in new:
                    old["x"] = new["x"]
                else:
                    old.pop("x", None)
            if new["dp"] < old["dp"]:
                old["dp"] = new["dp"]
    return added


def load():
    """Stored rows are kept as they are (their `x` included): the rules only run on new
    data, or on every row with --reclass."""
    if HIST.exists():
        h = json.loads(HIST.read_text(encoding="utf-8"))
        return {x["k"]: x for x in h.get("items", [])}, h.get("depuis")
    return {}, None


def url_to_key():
    """URL -> buyer|title key, read from every git version of data.json."""
    revs = subprocess.run(["git", "-C", str(ROOT), "log", "--format=%H", "--", DATA],
                          capture_output=True, text=True, check=True).stdout.split()
    out = {}
    for r in revs:
        raw = subprocess.run(["git", "-C", str(ROOT), "show", f"{r}:{DATA}"], capture_output=True, text=True)
        try:
            for it in json.loads(raw.stdout).get("items", []):
                if it.get("k") and it.get("u"):
                    out.setdefault(it["u"].strip(), it["k"])
        except ValueError:
            pass
    return out


def reclass(store):
    """Re-apply the rules to every row. URL-keyed rows (the first data.json, 20/06/2026,
    had no `k`) are marked "doublon" when the named row exists, renamed to it otherwise."""
    u2k = url_to_key()
    for k in [k for k in store if k.startswith("http")]:
        row, named = store[k], u2k.get(k)
        if named and named in store:
            row["x"] = "doublon"
        elif named:
            del store[k]
            row["k"] = named
            store[named] = row
    for row in store.values():
        if row.get("x") != "doublon":
            classify(row, title(row), row.get("s"))


def save(store, maj):
    items = sorted(store.values(), key=lambda x: (x["dp"], x["k"]))
    kept = [x for x in items if not x.get("x")]
    out = {"maj": maj, "depuis": items[0]["dp"] if items else None, "total": len(kept), "lignes": len(items),
           "note": "Historique cumulé des avis captés par l'observatoire (dédoublonnés). Collecte quotidienne depuis le 20/06/2026 ; les mois antérieurs ne comptent que les avis encore ouverts à cette date. Les lignes marquées x (hors-sujet, doublon) sont conservées mais exclues des chiffres.",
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
    if "--reclass" in sys.argv:  # before the merge: data.json full titles then have the last word
        reclass(store)
    d = json.loads((ROOT / DATA).read_text(encoding="utf-8"))
    added = merge(store, d.get("items", []))
    save(store, d.get("maj"))
    marked = sum(1 for x in store.values() if x.get("x"))
    print(f"historique: {len(store)} lignes, {len(store) - marked} avis comptés, {marked} marquées (+{added})")


if __name__ == "__main__":
    main()
