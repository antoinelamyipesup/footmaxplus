"""Foot golf : fabrique les trois musiques calmes du jeu (golf/musiques/*.mp3).

Airs originaux. Les notes sont de vrais instruments enregistrés (guitare nylon, piano, contrebasse) :
projet tonejs-instruments, licence CC BY 3.0. Voir README.md dans ce dossier.

Usage : python3 composer.py <dossier avec les paquets npm> <dossier de sortie>
"""
import os, re, subprocess, sys
import numpy as np

SR = 44100
NOMS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
# notes mal accordées dans les enregistrements, en centièmes de demi-ton (mesurées), corrigées ici
JUSTESSE = {"guitar-nylon": {74: 99, 73: 12, 82: -12}, "contrabass": {40: -19}, "piano": {}}
MARGE = 1.0  # secondes répétées avant et après la boucle, pour qu'elle s'enchaîne sans trou


def midi(n):
    m = re.fullmatch(r"([A-G])(s|#|b)?(\d)", n)
    return NOMS[m[1]] + {"s": 1, "#": 1, "b": -1, None: 0}[m[2]] + 12 * (int(m[3]) + 1)


class Instrument:
    def __init__(self, dossier, coupe, nom):
        self.sons, self.faux = {}, JUSTESSE[nom]
        for f in sorted(os.listdir(dossier)):
            if f.endswith(".mp3"):
                brut = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(dossier, f), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
                x = np.frombuffer(brut, np.float32).astype(float)
                debut = int(np.argmax(np.abs(x) > 0.02 * np.abs(x).max()))
                x = self.adoucir(x[max(0, debut - 60):], coupe)
                # même force pour toutes les notes : on mesure la première demi-seconde
                self.sons[midi(f[:-4])] = x / (np.sqrt(np.mean(x[: SR // 2] ** 2)) + 1e-9) * 0.1

    @staticmethod
    def adoucir(x, coupe):
        S, f = np.fft.rfft(x), np.fft.rfftfreq(len(x), 1 / SR)
        return np.fft.irfft(S / np.sqrt(1 + (f / coupe) ** 4), len(x))

    def note(self, n, duree, relache):
        base = min(self.sons, key=lambda k: abs(k - n))
        x, r = self.sons[base], 2 ** ((n - base - self.faux.get(base, 0) / 100) / 12)
        L = min(int((duree + relache) * SR), int(len(x) / r) - 2)
        y = np.interp(np.arange(L) * r, np.arange(len(x)), x)
        y[:40] *= np.linspace(0, 1, 40)
        k = min(L, int(relache * SR))
        y[L - k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
        return y


class Morceau:
    def __init__(self, bpm, temps, mesures, graine):
        self.t, self.temps = 60 / bpm, temps
        self.N = int(round(mesures * temps * self.t * SR))
        self.sec, self.salle = np.zeros((2, self.N)), np.zeros((2, self.N))
        self.r = np.random.default_rng(graine)

    def pose(self, ins, n, beat, duree, force, pan=0.0, salle=0.3, relache=0.5):
        """ajoute une note ; ce qui dépasse la fin revient au début, donc la boucle est parfaite"""
        y = ins.note(n, duree * self.t, relache) * force * self.r.uniform(0.9, 1.08)
        i = (int((beat * self.t + self.r.normal(0, 0.006)) * SR) + np.arange(len(y))) % self.N
        a = (pan + 1) * np.pi / 4
        for c, g in ((0, np.cos(a)), (1, np.sin(a))):
            np.add.at(self.sec[c], i, y * g)
            np.add.at(self.salle[c], i, y * g * salle)

    def melodie(self, ins, texte, debut, force, **k):
        b = debut
        for mot in texte.replace("|", " ").split():
            n, d = mot.split(":")
            if n != "-":
                self.pose(ins, midi(n), b, float(d), force, **k)
            b += float(d)
        return b - debut

    def finir(self):
        """petite salle en bois autour des instruments, puis niveau régulier"""
        L = int(1.9 * SR)
        t = np.arange(L) / SR
        out = []
        for c in range(2):
            ir = np.random.default_rng(5 + c).normal(size=L) * np.exp(-t * 3.6) * np.minimum(1, t / 0.012)
            S, f = np.fft.rfft(ir), np.fft.rfftfreq(L, 1 / SR)
            ir = np.fft.irfft(S / np.sqrt(1 + (f / 2600) ** 4) * (f > 180), L)
            ir /= np.sqrt(np.sum(ir ** 2))
            plein = np.zeros(self.N)
            plein[:L] = ir
            out.append(self.sec[c] + np.fft.irfft(np.fft.rfft(self.salle[c]) * np.fft.rfft(plein), self.N))
        x = np.array(out)
        x *= 0.1 / np.sqrt(np.mean(x ** 2))
        return np.tanh(x * 1.1) / 1.1


def arpege(m, g, mesure, accord, motif, force):
    """accord = notes de la plus grave à la plus aiguë ; motif = (temps, corde, durée)"""
    for b, c, d in motif:
        m.pose(g, midi(accord[c]), mesure * m.temps + b, d, force * (1.25 if c == 0 else 1.0), pan=-0.22, salle=0.28, relache=0.6)


def lac(g, p, c):
    """Le Lac des Canards : sol majeur, une promenade au bord de l'eau"""
    A = {"G": "G2 D3 G3 B3 D4", "Cj": "C3 G3 B3 E4 G4", "D": "D3 A3 D4 F#4 A4", "Em": "E2 B2 G3 B3 E4", "Bm": "B2 F#3 B3 D4 F#4", "Am": "A2 E3 A3 C4 E4", "D7": "D3 A3 C4 F#4 A4"}
    suite = "G Cj G D Em Cj D G " + "G Cj G D Em Cj D G " + "Em Bm Cj G Am Cj D D7"
    m = Morceau(80, 4, 24, 1)
    motif = [(0, 0, 2.6), (0.5, 1, 1.5), (1, 2, 1.5), (1.5, 3, 1.5), (2, 4, 1.5), (2.5, 3, 1.2), (3, 2, 1.0), (3.5, 1, 0.7)]
    for i, k in enumerate(suite.split()):
        arpege(m, g, i, A[k].split(), motif, 0.62)
        m.pose(c, midi({"G": "G1", "Cj": "C2", "D": "D2", "Em": "E2", "Bm": "B1", "Am": "A1", "D7": "D2"}[k]), i * 4, 3, 0.5, salle=0.06)
    chant = ("-:1 D5:1 B4:1 D5:1 | E5:3 D5:1 | B4:3 -:1 | A4:3 -:1 | -:1 G4:1 B4:1 D5:1 | E5:2 D5:1 B4:1 | A4:2 B4:1 A4:1 | G4:3 -:1 |"
             "-:1 D5:1 B4:1 D5:1 | G5:3 E5:1 | D5:3 -:1 | A4:1 B4:1 A4:2 | -:1 G4:1 B4:1 D5:1 | E5:2 G5:1 E5:1 | D5:2 A4:1 B4:1 | G4:4 |"
             "-:1 B4:1 E5:1 G5:1 | F#5:3 D5:1 | E5:2 D5:1 C5:1 | B4:3 -:1 | -:1 C5:1 E5:1 C5:1 | B4:2 G4:1 B4:1 | A4:4 | -:4")
    assert m.melodie(p, chant, 0, 0.6, pan=0.2, salle=0.5, relache=0.9) == 96
    return m


def foret(g, p, c):
    """La Forêt d'Automne : une valse tranquille en ré majeur"""
    A = {"D": "D3 A3 D4 F#4", "G": "G2 D3 B3 D4", "Bm": "B2 F#3 D4 F#4", "Em": "E2 B2 G3 B3", "A": "A2 E3 C#4 E4", "F#m": "F#2 C#3 A3 C#4"}
    suite = "D D G G D Bm Em A D D G G Bm A D D " + "G A F#m Bm Em A D D G A F#m Bm Em Em A A"
    m = Morceau(96, 3, 32, 2)
    motif = [(0, 0, 2.8), (1, 1, 1.6), (1.5, 2, 1.4), (2, 3, 1.0), (2.5, 2, 0.7)]
    for i, k in enumerate(suite.split()):
        arpege(m, g, i, A[k].split(), motif, 0.66)
        if i % 2 == 0:
            m.pose(c, midi({"D": "D2", "G": "G1", "Bm": "B1", "Em": "E2", "A": "A1", "F#m": "F#2"}[k]), i * 3, 2.6, 0.46, salle=0.06)
    chant = ("F#4:2 A4:1 | D5:3 | B4:2 D5:1 | G4:3 | A4:2 F#4:1 | D4:3 | E4:2 G4:1 | E4:3 |"
             "F#4:2 A4:1 | D5:2 E5:1 | D5:2 B4:1 | G4:3 | F#4:1 D5:2 | C#5:2 E5:1 | D5:3 | -:3 |"
             "B4:2 D5:1 | C#5:2 A4:1 | A4:3 | F#4:3 | G4:2 B4:1 | A4:2 E4:1 | F#4:3 | -:3 |"
             "B4:2 D5:1 | E5:2 C#5:1 | F#5:3 | D5:3 | B4:2 G4:1 | B4:3 | A4:3 | -:3")
    assert m.melodie(p, chant, 0, 0.58, pan=0.2, salle=0.55, relache=1.0) == 96
    return m


def cote(g, p, c):
    """La côte : une bossa très douce en fa majeur, la guitare devant"""
    A = {"F": "F2 C3 A3 E4", "Gm": "G2 D3 Bb3 F4", "C": "C3 G3 Bb3 E4", "Dm": "D3 A3 C4 F4", "Bb": "Bb2 F3 A3 D4", "Am": "A2 E3 G3 C4"}
    suite = "F F Gm C F Dm Gm C F F Gm C F Dm Gm C Bb Am Gm C F Dm Gm C"
    m = Morceau(98, 4, 24, 3)
    for i, k in enumerate(suite.split()):
        a = A[k].split()
        # le pouce fait la basse, les doigts pincent l'accord ensemble, un peu en décalé
        for b, d in ((0, 1.8), (2, 1.8)):
            m.pose(g, midi(a[0]), i * 4 + b, d, 0.62, pan=-0.18, salle=0.2)
        for b, d, f in ((0, 0.9, 0.36), (1.5, 1.2, 0.42), (3, 0.9, 0.36)):
            for j, n in enumerate(a[1:]):
                m.pose(g, midi(n), i * 4 + b + j * 0.02, d, f, pan=-0.18, salle=0.28)
        m.pose(c, midi({"F": "F2", "Gm": "G1", "C": "C2", "Dm": "D2", "Bb": "A#1", "Am": "A1"}[k]), i * 4, 2.6, 0.4, salle=0.05)
    chant = ("-:1.5 C5:1.5 A4:1 | C5:3 -:1 | -:1.5 Bb4:1.5 G4:1 | E4:3 -:1 | -:1.5 A4:1.5 C5:1 | D5:2.5 C5:1.5 | Bb4:2.5 A4:1.5 | G4:3 -:1 |"
             "-:1.5 C5:1.5 A4:1 | E5:3 -:1 | -:1.5 D5:1.5 Bb4:1 | G4:3 -:1 | -:1.5 A4:1.5 C5:1 | F5:2.5 D5:1.5 | Bb4:2.5 G4:1.5 | A4:3 -:1 |"
             "D5:2.5 F5:1.5 | E5:2.5 C5:1.5 | D5:2.5 Bb4:1.5 | G4:3 -:1 | A4:2.5 C5:1.5 | A4:2.5 F4:1.5 | G4:4 | -:4")
    assert m.melodie(p, chant, 0, 0.5, pan=0.22, salle=0.5, relache=0.9) == 96
    return m


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    os.makedirs(dst, exist_ok=True)
    ins = [Instrument(os.path.join(src, f"tonejs-instrument-{n}-mp3"), k, n) for n, k in (("guitar-nylon", 4200), ("piano", 2600), ("contrabass", 900))]
    for f in (lac, foret, cote):
        x = f(*ins).finir()
        k = int(MARGE * SR)
        x = np.concatenate([x[:, -k:], x, x[:, :k]], 1)
        chemin = os.path.join(dst, f.__name__ + ".mp3")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-map_metadata", "-1", "-b:a", "96k", chemin], input=x.T.astype(np.float32).tobytes(), check=True)
        print(f"{f.__name__}: boucle {x.shape[1] / SR - 2 * MARGE:.4f} s, crête {np.abs(x).max():.2f}, {os.path.getsize(chemin) // 1024} Ko")
