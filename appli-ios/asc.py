"""Petit outil App Store Connect (clé API dans les secrets GitHub, jamais dans le dépôt).
  python3 asc.py verifier <bundle_id> <nom>
  -> crée l'identifiant de l'appli s'il n'existe pas, puis vérifie que la fiche existe dans App Store Connect."""
import json, os, sys, time, urllib.request, urllib.error
import jwt  # pip install pyjwt cryptography

KID, ISS, KEY = os.environ["ASC_KEY_ID"].strip(), os.environ["ASC_ISSUER_ID"].strip(), os.environ["ASC_KEY_P8"].strip()
API = "https://api.appstoreconnect.apple.com/v1/"

def tok():
    return jwt.encode({"iss": ISS, "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"},
                      KEY, algorithm="ES256", headers={"kid": KID, "typ": "JWT"})

def call(method, path, body=None):
    req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body else None,
                                 headers={"Authorization": "Bearer " + tok(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"App Store Connect a refusé ({e.code}) : {e.read()[:500].decode('utf-8', 'replace')}")

if __name__ == "__main__":
    bid, nom = sys.argv[2], sys.argv[3]
    ids = call("GET", f"bundleIds?filter[identifier]={bid}")["data"]
    ids = [x for x in ids if x["attributes"]["identifier"] == bid]
    if ids:
        print("Identifiant déjà enregistré :", bid)
    else:
        call("POST", "bundleIds", {"data": {"type": "bundleIds", "attributes": {"identifier": bid, "name": nom.replace("+", "Plus"), "platform": "IOS"}}})
        print("Identifiant créé :", bid)
    apps = call("GET", f"apps?filter[bundleId]={bid}")["data"]
    if not apps:
        print(f"::error::La fiche de l'appli n'existe pas encore. Va sur appstoreconnect.apple.com > Apps > + > Nouvelle app, "
              f"plateforme iOS, nom « {nom} », langue Français, identifiant de lot {bid}, SKU footmaxplus. Puis relance ce robot.")
        sys.exit(1)
    print("Fiche App Store Connect trouvée :", apps[0]["attributes"]["name"])
