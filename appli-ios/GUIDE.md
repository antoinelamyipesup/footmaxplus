# Foot Max + sur l'App Store : ce qu'il reste à faire

Tout le code et la construction de l'appli sont faits par Claude, sur un Mac de GitHub. Pas besoin de Mac ni de Xcode à la maison. Il reste seulement ce qui demande un adulte et un compte Apple.

## 1. Compte Apple Developer (une fois, 99 $ par an)

1. Sur ton iPhone, installe l'appli **Apple Developer**, connecte-toi avec ton identifiant Apple (double authentification activée), puis **Compte › S'inscrire maintenant**. Choisis **Particulier**.
2. Apple vérifie ton identité (photo de la pièce d'identité) et tu paies 99 $. La validation prend en général 1 à 2 jours.

⚠️ Avec un compte « Particulier », **ton nom et prénom s'affichent comme vendeur** sur la page de l'appli. Pour afficher « Foot Max + » à la place, il faudra un compte « Organisation » (société + numéro D-U-N-S gratuit), à faire plus tard quand l'entreprise existera. On pourra transférer l'appli.

## 2. Clé App Store Connect (pour que le robot envoie l'appli)

1. Va sur [appstoreconnect.apple.com](https://appstoreconnect.apple.com) › **Utilisateurs et accès › Intégrations › API App Store Connect** › **Clés d'équipe** › **+**.
2. Nom : `robot-github`, accès : **Admin**. Clique sur Générer.
3. Note l'**ID de clé** et l'**ID de l'émetteur** (en haut de la page), puis **télécharge le fichier .p8** (une seule fois possible).
4. Ton **Team ID** est sur [developer.apple.com/account](https://developer.apple.com/account) › Détails de l'abonnement (10 lettres et chiffres).

## 3. Mettre les 4 secrets dans GitHub (jamais dans le chat)

Page : [Secrets du dépôt footmaxplus](https://github.com/antoinelamyipesup/footmaxplus/settings/secrets/actions) › **New repository secret** :

| Nom | Valeur |
|---|---|
| `APPLE_TEAM_ID` | le Team ID |
| `ASC_KEY_ID` | l'ID de clé |
| `ASC_ISSUER_ID` | l'ID de l'émetteur |
| `ASC_KEY_P8` | tout le contenu du fichier .p8, de `-----BEGIN PRIVATE KEY-----` à `-----END PRIVATE KEY-----` |

## 4. Lancer le robot

1. [Robot Appli iPhone](https://github.com/antoinelamyipesup/footmaxplus/actions/workflows/appli-ios.yml) › **Run workflow** › coche **Envoyer sur TestFlight** › Run.
2. La première fois, il enregistre l'identifiant `fr.footmaxplus.app` chez Apple puis s'arrête en disant de créer la fiche. Dans App Store Connect › **Apps › + › Nouvelle app** : iOS, nom **Foot Max +**, langue Français, identifiant `fr.footmaxplus.app`, SKU `footmaxplus`. Si le nom est déjà pris, essaie « Foot Max + : scores et jeux ».
3. Relance le robot. Environ 20 minutes après, l'appli apparaît dans **TestFlight**. Installe l'appli TestFlight sur l'iPhone pour l'essayer.

## 5. La fiche App Store (Claude prépare les textes et les captures)

- Catégorie **Sports**, gratuite, **pas** « Conçue pour les enfants » (règles trop strictes pour les liens et vidéos).
- Confidentialité : **Aucune donnée collectée**. Lien : https://antoinelamyipesup.github.io/footmaxplus/confidentialite.html
- Âge : répondre au questionnaire (tout « Aucun ») : 4+ ou 9+.
- Lien d'assistance : il faut une adresse e-mail de contact publique (une adresse dédiée, par exemple une nouvelle boîte Gmail « footmaxplus », est mieux que ton adresse perso).
- Statut de commerçant (UE) : « Je ne suis pas un commerçant » tant que l'appli ne rapporte rien.
