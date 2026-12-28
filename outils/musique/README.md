# Musiques du foot golf

`composer.py` fabrique `golf/musiques/lac.mp3`, `foret.mp3` et `cote.mp3`. Les airs sont originaux.

Les notes viennent d'instruments enregistrés du projet
[tonejs-instruments](https://github.com/Makefully-Studios/tonejs-instruments)
(guitare nylon, piano, contrebasse), licence [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
Elles ont été adoucies, mélangées et jouées dans une petite salle calculée.

```
npm i tonejs-instrument-guitar-nylon-mp3 tonejs-instrument-piano-mp3 tonejs-instrument-contrabass-mp3
python3 composer.py node_modules ../../golf/musiques
```

Il faut `ffmpeg` et `numpy`. Si la durée d'un air change, la changer aussi dans `DUREE` (`golf/musique.js`).
