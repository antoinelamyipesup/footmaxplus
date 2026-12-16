// Prépare le dossier www/ de l'appli iPhone à partir du site (../index.html).
// La version iPhone enlève la boutique, le panier, le Premium et le bouton dons
// (règles de l'App Store), et ajoute les fonctions natives (natif.js).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ici = path.dirname(fileURLToPath(import.meta.url));
const site = path.join(ici, "..");
const www = path.join(ici, "www");

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });
for (const f of ["manifest.json", "icon-180.png", "icon-192.png", "icon-512.png", "logo.svg"]) {
  fs.copyFileSync(path.join(site, f), path.join(www, f));
}
fs.cpSync(path.join(site, "video"), path.join(www, "video"), { recursive: true });
fs.copyFileSync(path.join(ici, "node_modules/@capacitor/core/dist/capacitor.js"), path.join(www, "capacitor.js"));
fs.copyFileSync(path.join(ici, "natif.js"), path.join(www, "natif.js"));

let html = fs.readFileSync(path.join(site, "index.html"), "utf8");
const remplacer = (avant, apres) => {
  if (!html.includes(avant)) throw new Error("Introuvable dans index.html (le site a changé ?) : " + avant.slice(0, 80));
  html = html.replace(avant, apres);
};

// 1. Tout en haut : marque l'appli iPhone et cache ce qui est interdit, avant le premier affichage.
const PAGES_INTERDITES = ["panier", "premium", "don", "shop"];
remplacer("</head>", `<style>
html.appios .hero,html.appios #shop,html.appios #coca,html.appios #cocah,html.appios .cocabtn,
html.appios #v-panier,html.appios #v-premium,html.appios #v-don,html.appios nav a[data-v=panier],
html.appios a[href="#panier"],html.appios a[href="#premium"],html.appios a[href="#shop"],html.appios a[href="#don"]{display:none!important}
</style>
<script>
document.documentElement.classList.add("appios");
(function(){var no=${JSON.stringify(PAGES_INTERDITES)};function g(){if(no.indexOf(location.hash.slice(1))>=0)history.replaceState(null,"",location.pathname)}g();addEventListener("hashchange",g)})();
</script>
</head>`);

// 2. Onglet d'accueil : « Accueil » au lieu de « Boutique ».
remplacer('<a href="#boutique" data-v="boutique">Boutique</a>', '<a href="#boutique" data-v="boutique">Accueil</a>');
remplacer("Des maillots originaux, sans logo de club ni de marque.", "Scores, classements, fiches joueurs et jeux de foot.");

// 3. Aucun lien de paiement dans l'appli iPhone.
remplacer('const PPU="https://paypal.me/AntoineLAMY212";', 'const PPU="";');

// 4. Donne à natif.js l'accès au club favori et aux matchs (variables internes de la page).
remplacer("\nsel=null;renderShop();renderCart();renderPlayers();route();\n}",
  "\nwindow.FMX={fav:()=>FAV,CL,nextFor,fdName,FDU};\nsel=null;renderShop();renderCart();renderPlayers();route();\n}");

// 5. Scripts natifs à la fin.
remplacer("</body>", '<script src="capacitor.js"></script>\n<script src="natif.js"></script>\n</body>');

if (html.includes("paypal.me")) throw new Error("Il reste un lien PayPal dans la version iPhone");
fs.writeFileSync(path.join(www, "index.html"), html);
console.log("www/ prêt :", fs.readdirSync(www).join(", "));
