"""Récupère scores et classements sur football-data.org (plan gratuit) et écrit fd.json dans le dossier donné par OUT (branche foot-max-data).
La clé vient du secret GitHub FD_KEY : elle n'est jamais écrite dans le dépôt."""
import json, os, sys, time, urllib.request, urllib.error, datetime as dt

import re as _re
_raw = os.environ.get("FD_KEY", "")
# garde seulement les lettres et chiffres (enlève espaces, guillemets, « X-Auth-Token: »...)
_m = _re.findall(r"[0-9a-fA-F]{32}", _raw)
KEY = _m[-1] if _m else _re.sub(r"[^0-9A-Za-z]", "", _raw)
print("clé reçue :", len(_raw), "caractères ; après nettoyage :", len(KEY), "(une clé football-data en a 32)")
if not KEY:
    sys.exit("FD_KEY manquant : ajoute le secret dans Settings > Secrets and variables > Actions")
BASE = "https://api.football-data.org/v4/"
# code football-data -> code de l'appli
COMPS = {"FL1": "L1", "CL": "C1", "PL": "PL", "PD": "LIGA", "SA": "SA", "BL1": "BL"}

def get(path):
    req = urllib.request.Request(BASE + path, headers={"X-Auth-Token": KEY})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        # affiche la raison donnée par l'API (jamais la clé)
        raise RuntimeError(f"{path.split('?')[0]} -> HTTP {e.code} {e.read()[:300].decode('utf-8', 'replace')}") from None

def team(t):
    return [t.get("name") or "", t.get("shortName") or t.get("name") or "", t.get("tla") or ""]

today = dt.datetime.now(dt.timezone.utc).date()
out = {"upd": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "m": [], "s": {}}

# 1 requête pour tous les matchs de J-3 à J+6 (le plan gratuit limite à 10 jours)
# (le plan gratuit limite l'intervalle de dates : on reste sous 10 jours)
try:
    d = get(f"matches?competitions={','.join(COMPS)}&dateFrom={today - dt.timedelta(days=3)}&dateTo={today + dt.timedelta(days=5)}")
except Exception as e:
    print("matchs (toutes compétitions)", e)
    d = {"matches": []}
    for code in COMPS:
        time.sleep(7)
        try:
            d["matches"] += get(f"competitions/{code}/matches?dateFrom={today - dt.timedelta(days=3)}&dateTo={today + dt.timedelta(days=5)}").get("matches", [])
        except Exception as e2:
            print("matchs", code, e2)
for m in d.get("matches", []):
    ft = (m.get("score") or {}).get("fullTime") or {}
    out["m"].append([COMPS.get(m["competition"]["code"], m["competition"]["code"]), m["utcDate"], m["status"],
                     team(m["homeTeam"]), team(m["awayTeam"]), ft.get("home"), ft.get("away"), m.get("matchday")])

# 6 requêtes de classement, espacées (limite : 10 requêtes par minute)
for code, k in COMPS.items():
    time.sleep(7)
    try:
        s = get(f"competitions/{code}/standings")
    except Exception as e:
        print("classement", code, e)
        continue
    tables = [t for t in s.get("standings", []) if t.get("type") == "TOTAL"]
    if not tables:
        continue
    rows = []
    for t in tables[0]["table"] if k != "C1" else [r for tb in tables for r in tb["table"]]:
        rows.append([team(t["team"]), t["points"], t["playedGames"], t["won"], t["draw"], t["lost"], t["goalsFor"], t["goalsAgainst"]])
    if k == "C1":
        rows.sort(key=lambda r: (-r[1], -(r[6] - r[7]), -r[6]))
    out["s"][k] = {"md": (s.get("season") or {}).get("currentMatchday"), "rows": rows}

out_dir = os.environ.get("OUT", ".")
os.makedirs(out_dir, exist_ok=True)
path = os.path.join(out_dir, "fd.json")
old = None
if os.path.exists(path):
    with open(path) as f:
        old = json.load(f)
if not out["m"] and not out["s"]:
    sys.exit("aucune donnée reçue (voir les messages au-dessus)")
if old and old.get("m") == out["m"] and old.get("s") == out["s"]:
    print("rien de nouveau")
    sys.exit(0)
with open(path, "w") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
print("écrit", len(out["m"]), "matchs,", len(out["s"]), "classements")
