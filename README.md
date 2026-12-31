# Foot Max +

Appli de foot : boutique de maillots originaux (flocage nom et numéro), fiches joueurs de Ligue 1 et de la Ligue des champions, scores, classements, jeux et vidéo.

En ligne via GitHub Pages : https://antoinelamyipesup.github.io/footmaxplus/

## Contenu

- `index.html` : l'appli entière (une seule page).
- `manifest.json`, `icon-*.png`, `logo.svg` : installation sur l'écran d'accueil du téléphone.
- `golf/` : le jeu de foot golf en 3D (`trous.js` = parcours, `monde.js` = décor, `objets.js` = trou, drapeau et objets, `betes.js` = animaux et ballon, `joueur.js` = joueur, `golf.js` = jeu, `post.js` = lumière et couleurs finales, `musique.js` = musique, `musiques/` = airs fabriqués avec `outils/musique/`, `ciels/` = images du ciel, `three.min.js` = moteur 3D Three.js, licence MIT). Après un changement, augmenter le `?v=` de l'import dans `index.html` et ceux entre fichiers.
- `kart/` : le jeu de course Foot Kart en 3D (`circuits.js` = tracés, `piste.js` = géométrie, `course.js` = règles et réglages, `decor.js` = route et décors, `mondes.js` = montagne, ville, Grand Prix et canyon, `ravins.js` = gouffres des sauts géants, cascades et ponts, `arrivee.js` = cage de but géante de la ligne d'arrivée, filet, but de la victoire, `public.js` = spectateurs, commissaires, caméras, feux de départ, écran géant, hélicoptère, `nature.js` = fleurs, buissons, feuilles qui tombent, papillons, `ciels/` = images de ciel, `vignettes/` = photos des circuits pour le menu, `musique.js` = musique, `karts.js` = karts et pilotes, `kart.js` = jeu). Il utilise aussi `three.min.js`, `monde.js` et `betes.js` du dossier `golf/`. Après un changement, augmenter le `?v=` de l'import dans `index.html`.
- `duel/` : le jeu Duel au gardien en 3D (`gestes.js` = règles et difficulté, `corps.js` = poses des personnages, `objets.js` = banane, plume, boule disco, soucoupe, bonnet, `stade.js` = stade, `duel.js` = jeu). Il utilise aussi des fichiers de `golf/` et `kart/public.js`. Après un changement, augmenter les `?v=`.
- `tennis/` : le jeu de tennis foot en 3D (`regles.js` = règles, effets et adversaires, sans dessin, `court.js` = les trois courts, `gestes.js` = gestes des joueurs, `tennis.js` = jeu). Il utilise aussi des fichiers de `golf/` et de `kart/`. Après un changement, augmenter le `?v=` de l'import dans `index.html` et ceux entre fichiers.
- `video/` : la vidéo officielle Foot Max + et son affiche.
- `outils/fd_fetch.py` et `.github/workflows/foot-max-donnees.yml` : un robot GitHub récupère toutes les 30 minutes les scores et classements de football-data.org et les range dans la branche `foot-max-data` (fichier `fd.json`). Il lui faut le secret `FD_KEY` (Settings › Secrets and variables › Actions).
