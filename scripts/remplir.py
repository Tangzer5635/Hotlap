#!/usr/bin/env python3
"""
Remplit Hotlap avec des données réalistes, en passant par l'API (les données existantes sont gardées).

    python3 scripts/remplir.py                 # appli Docker (http://localhost:8090/api)
    python3 scripts/remplir.py --api http://localhost:8082/api   # back lancé avec mvnw
    python3 scripts/remplir.py --apercu        # affiche ce qui serait créé, sans rien envoyer
    python3 scripts/remplir.py --encore        # force un nouveau remplissage si la base est déjà bien remplie

Aucune dépendance : uniquement la bibliothèque standard de Python 3.
"""
import argparse
import json
import math
import random
import sys
import urllib.error
import urllib.request
from datetime import date, timedelta

random.seed(48)  # mêmes données à chaque exécution

# ---------------------------------------------------------------------------
# Référentiel
# ---------------------------------------------------------------------------

# (nom, pays, km, temps de référence d'une GT3 très rapide en secondes, popularité)
CIRCUITS = [
    ("Spa-Francorchamps", "Belgique", 7.004, 136.2, 10),
    ("Monza", "Italie", 5.793, 106.4, 9),
    ("Nordschleife", "Allemagne", 20.832, 418.0, 6),
    ("Suzuka", "Japon", 5.807, 119.8, 7),
    ("Silverstone", "Royaume-Uni", 5.891, 117.6, 7),
    ("Red Bull Ring", "Autriche", 4.318, 83.6, 6),
    ("Nürburgring GP", "Allemagne", 5.148, 113.4, 6),
    ("Imola", "Italie", 4.909, 100.6, 6),
    ("Barcelona-Catalunya", "Espagne", 4.657, 103.2, 5),
    ("Zandvoort", "Pays-Bas", 4.259, 94.8, 5),
    ("Mount Panorama", "Australie", 6.213, 121.0, 5),
    ("Brands Hatch", "Royaume-Uni", 3.916, 83.2, 4),
    ("Laguna Seca", "États-Unis", 3.602, 82.4, 4),
    ("Hungaroring", "Hongrie", 4.381, 103.4, 3),
    ("Misano", "Italie", 4.226, 92.8, 3),
    ("Paul Ricard", "France", 5.842, 113.8, 3),
    ("Circuit de la Sarthe", "France", 13.626, 231.0, 4),
]

# Multiplicateur de temps par catégorie (GT3 = 1)
CATEGORIES = {"GT3": 1.0, "GT4": 1.075, "TOURISME": 1.20, "F1": 0.775, "LMP2": 0.885}

# (marque, modèle, catégorie, petit écart de performance dans la catégorie)
VOITURES = [
    ("Ferrari", "296 GT3", "GT3", 1.000),
    ("Porsche", "911 GT3 R", "GT3", 1.001),
    ("BMW", "M4 GT3", "GT3", 1.003),
    ("McLaren", "720S GT3 Evo", "GT3", 0.999),
    ("Mercedes-AMG", "GT3 Evo", "GT3", 1.002),
    ("Audi", "R8 LMS GT3 Evo II", "GT3", 1.001),
    ("Lamborghini", "Huracán GT3 Evo2", "GT3", 1.000),
    ("Aston Martin", "Vantage AMR GT3", "GT3", 1.004),
    ("Porsche", "718 Cayman GT4", "GT4", 1.000),
    ("BMW", "M4 GT4", "GT4", 1.003),
    ("Mazda", "MX-5 Cup", "TOURISME", 1.000),
    ("Toyota", "GR86 Cup", "TOURISME", 0.990),
    ("Ferrari", "SF-23", "F1", 1.000),
    ("McLaren", "MCL60", "F1", 1.002),
    ("Oreca", "07 LMP2", "LMP2", 1.000),
]

# Petites différences entre simulateurs
JEUX = {"ASSETTO_CORSA": 1.000, "ASSETTO_CORSA_COMPETIZIONE": 1.004, "FORZA_MOTORSPORT": 0.996, "IRACING": 1.006}
JEUX_GT_SEULEMENT = {"ASSETTO_CORSA_COMPETIZIONE"}  # ACC n'a que des GT3/GT4

# (pseudo, numéro, couleur, niveau = % plus lent que la référence, régularité = écart-type en %, jeu principal)
PILOTES = [
    ("Ghost", 1, "#ff8a00", 0.15, 0.12, "ASSETTO_CORSA_COMPETIZIONE"),
    ("Tangzer", 7, "#ffd400", 0.60, 0.20, "ASSETTO_CORSA"),
    ("Rival", 16, "#ff4d4d", 0.70, 0.22, "ASSETTO_CORSA"),
    ("MiTix", 44, "#4dd0ff", 1.40, 0.35, "ASSETTO_CORSA"),
    ("Apex", 4, "#00c2a8", 0.40, 0.15, "ASSETTO_CORSA_COMPETIZIONE"),
    ("LateBraker", 21, "#ff5fa2", 0.90, 0.40, "IRACING"),
    ("Kerb_Hunter", 63, "#e0e0e0", 1.10, 0.30, "ASSETTO_CORSA"),
    ("Sector3", 3, "#6ea8ff", 0.80, 0.18, "IRACING"),
    ("Vortex", 99, "#c08a5a", 1.60, 0.45, "FORZA_MOTORSPORT"),
    ("Pitlane", 12, "#ff7f50", 2.20, 0.50, "ASSETTO_CORSA"),
    ("Chicane", 27, "#b0b7c3", 1.90, 0.40, "FORZA_MOTORSPORT"),
    ("Blue_Flag", 88, "#ffcf70", 3.40, 0.60, "ASSETTO_CORSA_COMPETIZIONE"),
]

COMMENTAIRES = [
    "Setup aéro bas", "Pneus froids au premier tour", "Trop large en sortie de virage",
    "Tour propre", "Trafic dans le dernier secteur", "Nouveau setup, ça paie",
    "Freinage tardif payant", "Session de nuit", "Ligne revue dans le secteur 2",
    "Fuel léger", "Pneus usés", "Petite faute au dernier virage", "Grosse glisse mais ça passe",
    "Enfin un tour sans erreur", "Vent de face dans la ligne droite", "Avec le nouveau volant",
]

# ---------------------------------------------------------------------------
# Accès API
# ---------------------------------------------------------------------------

API = "http://localhost:8090/api"


def requete(methode, chemin, corps=None):
    data = None if corps is None else json.dumps(corps, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(API + chemin, data=data, method=methode)
    req.add_header("Content-Type", "application/json; charset=utf-8")
    with urllib.request.urlopen(req, timeout=30) as rep:
        contenu = rep.read().decode("utf-8")
        return json.loads(contenu) if contenu else None


def message_erreur(e):
    try:
        return json.loads(e.read().decode("utf-8")).get("message") or str(e)
    except Exception:
        return str(e)


# ---------------------------------------------------------------------------
# Génération des chronos
# ---------------------------------------------------------------------------

def fmt(ms):
    return f"{ms // 60000}:{(ms % 60000) // 1000:02d}.{ms % 1000:03d}"


def choisir_circuits(n):
    """n circuits différents, les plus populaires ayant plus de chances d'être choisis."""
    restants = list(CIRCUITS)
    res = []
    for _ in range(min(n, len(restants))):
        total = sum(c[4] for c in restants)
        tirage = random.uniform(0, total)
        cumul = 0
        for c in restants:
            cumul += c[4]
            if tirage <= cumul:
                res.append(c)
                restants.remove(c)
                break
    return res


def jeux_compatibles(categorie):
    return [j for j in JEUX if categorie in ("GT3", "GT4") or j not in JEUX_GT_SEULEMENT]


def generer_tours():
    """Liste de tours : (jours_avant, pseudo, circuit, voiture, temps_ms, jeu, meteo, commentaire)."""
    tours = []
    gt3 = [v for v in VOITURES if v[2] == "GT3"]
    autres = [v for v in VOITURES if v[2] != "GT3"]

    for pseudo, _, _, niveau, regularite, jeu_principal in PILOTES:
        favorites = random.sample(gt3, 2)

        for circuit in choisir_circuits(random.randint(5, 12)):
            nb_sessions = 1 if random.random() < 0.75 else 2
            for s in range(nb_sessions):
                # Surtout de la GT3 avec une voiture favorite, parfois autre chose
                if s == 0 and random.random() < 0.85:
                    voiture = random.choice(favorites)
                else:
                    voiture = random.choice(autres + gt3)

                jeux = jeux_compatibles(voiture[2])
                jeu = jeu_principal if jeu_principal in jeux and random.random() < 0.65 else random.choice(jeux)

                # Potentiel du pilote dans cette config
                potentiel = (circuit[3] * CATEGORIES[voiture[2]] * voiture[3] * JEUX[jeu]
                             * (1 + niveau / 100) * 1000)

                nb_tours = random.randint(2, 7)
                ecart_depart = random.uniform(1.0, 3.0) / 100   # on commence 1 à 3 % au-dessus de son potentiel
                jours = random.randint(15, 175)

                for i in range(nb_tours):
                    progression = ecart_depart * math.exp(-0.7 * i)
                    bruit = random.gauss(0, regularite / 100)
                    if random.random() < 0.12:
                        bruit += random.uniform(0.008, 0.02)      # tour avec une faute
                    meteo = "PLUIE" if random.random() < 0.10 else "SEC"
                    pluie = random.uniform(1.08, 1.13) if meteo == "PLUIE" else 1.0

                    temps = round(potentiel * (1 + progression + max(bruit, -0.003)) * pluie)
                    commentaire = random.choice(COMMENTAIRES) if random.random() < 0.15 else ""
                    if meteo == "PLUIE" and random.random() < 0.5:
                        commentaire = random.choice(["Sous la pluie", "Aquaplaning", "Piste détrempée", "Pluie fine"])

                    tours.append((jours, pseudo, circuit[0], f"{voiture[0]} {voiture[1]}", temps, jeu, meteo, commentaire))
                    jours = max(0, jours - random.randint(1, 9))

    # Du plus ancien au plus récent : l'ordre d'insertion sert au fil des "records battus"
    tours.sort(key=lambda t: -t[0])
    return tours


# ---------------------------------------------------------------------------
# Programme principal
# ---------------------------------------------------------------------------

def main():
    global API
    parser = argparse.ArgumentParser(description="Remplit Hotlap avec des données réalistes")
    parser.add_argument("--api", default=API, help="URL de l'API (défaut : %(default)s)")
    parser.add_argument("--apercu", action="store_true", help="n'envoie rien, affiche seulement un résumé")
    parser.add_argument("--encore", action="store_true", help="remplit même si la base contient déjà beaucoup de chronos")
    args = parser.parse_args()
    API = args.api.rstrip("/")

    tours = generer_tours()

    if args.apercu:
        print(f"{len(PILOTES)} pilotes, {len(CIRCUITS)} circuits, {len(VOITURES)} voitures, {len(tours)} chronos")
        for t in tours[-8:]:
            print(f"  il y a {t[0]:>3} j  {t[1]:<12} {t[2]:<22} {t[3]:<24} {fmt(t[4])}  {t[5]}  {t[6]}")
        return

    # 0. Le back répond ? La base est-elle déjà remplie ?
    try:
        dash = requete("GET", "/dashboard")
    except (urllib.error.URLError, ConnectionError) as e:
        sys.exit(f"Impossible de joindre {API} ({e}). Le back tourne bien ?")
    if dash["nbChronos"] >= 200 and not args.encore:
        sys.exit(f"La base contient déjà {dash['nbChronos']} chronos. Relance avec --encore pour en ajouter quand même.")

    # 1. Pilotes : on réutilise ceux qui existent (même pseudo), on crée les autres
    pilotes = {p["pseudo"].lower(): p["id"] for p in requete("GET", "/pilotes")}
    for pseudo, numero, couleur, *_ in PILOTES:
        if pseudo.lower() not in pilotes:
            p = requete("POST", "/pilotes", {"pseudo": pseudo, "numero": numero, "couleur": couleur})
            pilotes[pseudo.lower()] = p["id"]
            print(f"+ pilote   {pseudo}")

    # 2. Circuits
    circuits = {c["nom"].lower(): c["id"] for c in requete("GET", "/circuits")}
    for nom, pays, km, *_ in CIRCUITS:
        if nom.lower() not in circuits:
            c = requete("POST", "/circuits", {"nom": nom, "pays": pays, "longueurKm": km})
            circuits[nom.lower()] = c["id"]
            print(f"+ circuit  {nom}")

    # 3. Voitures
    voitures = {f"{v['marque']} {v['modele']}".lower(): v["id"] for v in requete("GET", "/voitures")}
    for marque, modele, categorie, _ in VOITURES:
        cle = f"{marque} {modele}".lower()
        if cle not in voitures:
            v = requete("POST", "/voitures", {"marque": marque, "modele": modele, "categorie": categorie})
            voitures[cle] = v["id"]
            print(f"+ voiture  {marque} {modele}")

    # 4. Chronos
    print(f"\nEnvoi de {len(tours)} chronos…")
    aujourdhui = date.today()
    records, erreurs = 0, 0
    for i, (jours, pseudo, circuit, voiture, temps, jeu, meteo, commentaire) in enumerate(tours, 1):
        try:
            r = requete("POST", "/chronos", {
                "piloteId": pilotes[pseudo.lower()],
                "circuitId": circuits[circuit.lower()],
                "voitureId": voitures[voiture.lower()],
                "tempsMs": temps,
                "jeu": jeu,
                "meteo": meteo,
                "dateTour": (aujourdhui - timedelta(days=jours)).isoformat(),
                "commentaire": commentaire,
            })
            if r["recordCircuit"]:
                records += 1
        except urllib.error.HTTPError as e:
            erreurs += 1
            print(f"  ! {pseudo} / {circuit} {fmt(temps)} : {message_erreur(e)}")
        if i % 50 == 0:
            print(f"  {i}/{len(tours)}")

    print(f"\nTerminé : {len(tours) - erreurs} chronos ajoutés, {records} records de circuit battus en route, {erreurs} erreur(s).")


if __name__ == "__main__":
    main()
