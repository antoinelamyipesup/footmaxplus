/* Foot Kart : les circuits.
   Tout est en mètres, vu du ciel : [x, z, hauteur]. La route passe par ces points, dans l'ordre, et revient au premier.
   Le départ est au premier point. larg = demi-largeur de la route.
   Positions le long de la piste, de 0 (départ) à 1 (un tour) :
   cadeaux = rangées de pochettes surprise, pieces = [position, côté de −1 à 1, combien], turbos = [position, côté], tremplins = [position, côté],
   ia = vitesse des adversaires sur ce circuit (1 = normale),
   fourches = deux chemins entre deux points [x, z] (haut = hauteur en plus à gauche et à droite),
   tunnels = entre deux points (cote : -1 seulement le chemin de gauche, 1 celui de droite, 0 toute la route),
   mobiles = [position, vitesse] de l'obstacle qui traverse la route (ballon géant, crabe ou pingouin), glace = [début, fin] où ça glisse. */
export const CIRCUITS=[
{id:"stade",nom:"Le Grand Stade",ico:"🏟️",mot:"Pars devant les supporters et fais le tour du terrain.",larg:7.5,graine:5,
 pts:[[0,0,0],[45,0,0],[88,4,0],[118,28,1],[116,66,3],[84,84,4],[60,106,4],[72,138,6],[108,152,9],[122,184,10],[96,212,8],[52,206,4],[20,180,2],[-14,162,2],[-52,172,3],[-92,164,4],[-116,132,4],[-108,96,3],[-124,60,1],[-112,20,0],[-76,2,0],[-38,0,0]],
 cadeaux:[.14,.33,.47,.68,.85],pieces:[[.09,-.5,5],[.25,.5,5],[.4,0,6],[.57,-.5,5],[.68,.5,5],[.85,0,6]],turbos:[[.055,0],[.2,.4],[.38,.4],[.56,0],[.63,-.4],[.76,.3],[.93,.45]],tremplins:[[.515,0]],mobiles:[[.3,.9],[.8,.75]],
 theme:{soleil:[.5,.62,-.45],solC:"#fff1d6",solI:3.2,cielI:1.9,cielH:"#d5e9ff",cielB:"#86a35c",haut:"#2673d8",bas:"#c3e2f8",halo:"#fff3d2",nuage:"#ffffff",ombreN:"#a9bdd3",couv:.5,brume:"#c5dfee",brumeD:[130,760],expo:1,mont:["#6f9ab0","#5b9068","#4a8543"],
  sol:["#6fae3d","#5c9a35","#8fc24e"],route:"#5b6069",bord:["#e23b32","#ffffff"],panneau:["#0b6b3f","#ffd400"]}},
{id:"plage",nom:"La Plage des Tropiques",ico:"🌴",mot:"Sable, palmiers, ponton au-dessus de la mer et coucher de soleil.",larg:7.5,graine:12,
 pts:[[0,0,2],[40,-2,2],[82,4,2.4],[112,26,4],[110,62,7],[80,80,9],[70,112,8],[98,136,6],[104,172,4],[74,198,2.4],[34,190,2],[12,160,2],[-18,142,2],[-56,148,2],[-92,140,2],[-114,110,2],[-104,78,2.6],[-78,60,3],[-84,28,2.6],[-62,4,2],[-30,0,2]],
 cadeaux:[.16,.31,.49,.73,.88],pieces:[[.1,.5,5],[.28,-.5,5],[.42,.4,5],[.6,0,8],[.7,-.5,5],[.9,.5,5]],turbos:[[.06,-.4],[.24,.3],[.38,0],[.45,-.3],[.58,.45],[.78,.3],[.95,0]],tremplins:[[.65,0]],mobiles:[[.33,.8],[.84,.9]],ponton:[.525,.7],ia:.975,
 theme:{soleil:[-.62,.3,.6],solC:"#ffc98a",solI:3.5,cielI:1.75,cielH:"#ffd9cf",cielB:"#c79a72",haut:"#3f6fc4",bas:"#ffc79a",halo:"#ffd08a",nuage:"#ffe6d6",ombreN:"#c795a8",couv:.46,brume:"#f6c6a4",brumeD:[140,800],expo:1,mont:["#a487a8","#8f7f9c","#6d8a78"],
  sol:["#ecd29a","#e2c284","#f5e2b4"],route:"#8a7f7c",bord:["#ff7a3c","#fff6e2"],panneau:["#0c7f8f","#ffffff"],mer:true}},
{id:"neige",nom:"La Nuit Polaire",ico:"❄️",mot:"Une aurore boréale, des pingouins et un lac gelé qui glisse.",larg:7.5,graine:23,
 pts:[[0,0,2],[42,0,2],[84,-6,3],[120,8,5],[128,44,8],[100,68,11],[60,64,12],[34,84,12],[46,118,10],[86,126,7],[116,150,4],[108,188,2],[68,204,1],[24,196,1],[-20,200,1],[-62,190,1.5],[-84,156,3],[-60,124,5],[-32,96,6],[-46,64,6],[-88,64,5],[-116,40,3.5],[-104,8,2.4],[-66,0,2],[-32,0,2]],
 cadeaux:[.13,.33,.56,.7,.87],pieces:[[.08,.5,5],[.22,-.5,5],[.37,.5,5],[.54,0,8],[.66,-.4,5],[.9,0,6]],turbos:[[.05,.4],[.24,-.3],[.41,0],[.52,-.45],[.61,.4],[.76,0],[.95,-.4]],tremplins:[[.47,0]],mobiles:[[.29,.8],[.8,.8]],glace:[.5,.635],ia:.93,
 theme:{soleil:[.45,.55,.4],solC:"#c3d6ff",solI:2.5,cielI:2.1,cielH:"#8fb0f5",cielB:"#8d9cc9",haut:"#0a1238",bas:"#31528f",halo:"#9fc0ff",nuage:"#41588f",ombreN:"#1a2a58",couv:.3,brume:"#34548f",brumeD:[90,640],expo:1.05,mont:["#4a68a8","#6a86c0","#8aa4d6"],
  sol:["#e9f1ff","#d5e3fb","#ffffff"],route:"#8790a6",bord:["#36a8ff","#ffffff"],panneau:["#1c2c74","#7ff0ff"],nuit:true}},
{id:"champi",nom:"La Forêt Fluo",ico:"🍄",mot:"Champignons géants qui brillent, deux chemins et un tunnel arc-en-ciel.",larg:7.8,graine:31,mob:"ballon",sol:"herbe",psy:true,
 pts:[[0,0,2],[55,0,2],[115,0,2],[168,14,2],[200,52,2.5],[208,104,3],[208,162,3],[208,216,3],[190,262,4],[148,286,5],[98,286,6],[50,274,6],[12,246,5],[-12,206,4],[-36,170,3],[-76,150,3],[-122,146,3],[-164,126,3],[-184,86,2.5],[-172,42,2],[-136,12,2],[-90,0,2],[-45,0,2]],
 fourches:[{de:[207,58],a:[207,232],haut:[0,5]}],tunnels:[{de:[207,108],a:[207,184],cote:-1},{de:[-60,156],a:[-140,140]}],
 cadeaux:[.1,.29,.46,.62,.85],pieces:[[.05,-.5,6],[.24,.7,6],[.33,-.5,6],[.52,.4,6],[.7,0,8],[.9,.5,6]],turbos:[[.06,0],[.13,.4],[.265,-.75],[.31,.75],[.42,0],[.55,-.3],[.67,.3],[.94,0]],tremplins:[[.52,0]],mobiles:[[.44,.8],[.8,.8]],
 theme:{soleil:[.4,.6,-.5],solC:"#ffd9ff",solI:2.6,cielI:2.3,cielH:"#d9a6ff",cielB:"#3fae9a",haut:"#2a0f6e",bas:"#ff7ac8",halo:"#ffd0f4",nuage:"#ff9be0",ombreN:"#6a37b8",couv:.42,brume:"#c06ad6",brumeD:[120,680],expo:1.02,mont:["#7a3fc0","#a04fc8","#2f9c9a"],
  sol:["#2fae8c","#2492a0","#6fdc8a"],usee:"#7a4fb0",route:"#54408c",bord:["#ff3fb4","#3ff0ff"],panneau:["#3a1a86","#7dffcf"],lum:true,
  plasma:["#ff4fd0","#36e0ff","#ffe45c",.3],points:"#d8ff7a",tunnel:["#ff3fb4","#3ff0ff","#ffe45c"],roche:"#6a3fa8"}},
{id:"cosmos",nom:"La Planète Cosmique",ico:"🪐",mot:"Des planètes géantes, des cristaux et de très longues lignes droites.",larg:8,graine:44,mob:"ballon",sol:"neige",psy:true,
 pts:[[0,0,3],[65,0,3],[130,0,3],[195,0,3],[244,20,4],[266,64,5],[250,110,6],[204,134,7],[150,142,7],[102,154,6],[72,188,5],[64,234,4],[42,276,3],[-4,294,3],[-52,280,3],[-80,238,3],[-92,186,3.5],[-122,144,4],[-164,110,4],[-196,68,4],[-182,22,3.5],[-134,0,3],[-65,0,3]],
 fourches:[{de:[34,0],a:[208,3],haut:[6,0]}],tunnels:[{de:[84,0],a:[156,0],cote:1},{de:[-106,162],a:[-166,108]}],
 cadeaux:[.1,.27,.43,.6,.86],pieces:[[.07,-.7,6],[.14,.7,6],[.31,0,8],[.5,.5,6],[.66,-.4,6],[.9,0,8]],turbos:[[.09,.75],[.125,-.75],[.22,.3],[.35,-.3],[.47,0],[.66,.35],[.76,0],[.95,0]],tremplins:[[.355,0]],mobiles:[[.52,.8],[.8,.9]],ia:1.01,
 theme:{soleil:[-.4,.55,.5],solC:"#cfe4ff",solI:2.7,cielI:2.2,cielH:"#a99bff",cielB:"#7a4a9c",haut:"#05031c",bas:"#3b1a7a",halo:"#8fd8ff",nuage:"#7a3fd0",ombreN:"#1d0f52",couv:.36,brume:"#3a2080",brumeD:[140,720],expo:1.05,mont:["#5a3fb0","#7a4fc8","#a06ae0"],
  sol:["#8f7ac8","#7563b4","#b39ae6"],usee:"#5a4796",route:"#3d3f66",bord:["#00f0ff","#ffffff"],panneau:["#10104a","#ffe45c"],lum:true,
  plasma:["#7a3fff","#00d8ff","#ff4fa0",.34],points:"#ffffff",tunnel:["#00f0ff","#7a3fff","#ff4fa0"],roche:"#5a4a9a",etoiles:true}},
{id:"canyon",nom:"Le Canyon Disco",ico:"🪩",mot:"Des boules disco géantes, un grand saut et la plus longue ligne droite.",larg:8,graine:57,mob:"ballon",sol:"sable",psy:true,
 pts:[[0,0,3],[75,0,3],[150,0,3],[214,2,3],[262,24,4],[284,68,5],[264,110,6],[218,138,7],[164,170,8],[110,202,8],[56,234,7],[10,264,6],[-42,284,5],[-94,274,4],[-124,234,4],[-128,176,4],[-128,118,3.5],[-134,66,3],[-120,22,3],[-80,0,3],[-40,0,3]],
 fourches:[{de:[238,126],a:[60,232],haut:[0,5]},{de:[-125,226],a:[-131,84],haut:[4,0]}],tunnels:[{de:[190,155],a:[116,199],cote:-1},{de:[60,0],a:[128,0]}],
 cadeaux:[.13,.29,.44,.61,.88],pieces:[[.06,.4,6],[.16,-.4,8],[.32,.7,6],[.41,-.7,6],[.55,0,8],[.7,.7,6],[.93,0,6]],turbos:[[.05,0],[.15,.3],[.35,-.75],[.38,.75],[.5,0],[.68,-.75],[.72,.75],[.94,-.3]],tremplins:[[.2,0]],mobiles:[[.56,.9],[.87,.8]],ia:1.02,
 theme:{soleil:[.62,.36,.4],solC:"#ffc08a",solI:3.3,cielI:1.9,cielH:"#ffb0e0",cielB:"#c8603c",haut:"#5a1f9c",bas:"#ff9a4a",halo:"#ffe08a",nuage:"#ff8fb0",ombreN:"#9a3fa0",couv:.4,brume:"#f08a72",brumeD:[150,780],expo:1,mont:["#c0507a","#d8683c","#a8408a"],
  sol:["#e88a4a","#d46a3f","#f4b05c"],usee:"#b04a5a",route:"#6a4a6e",bord:["#ffd400","#ff3f8e"],panneau:["#7a1a6e","#ffe45c"],lum:true,
  plasma:["#ff5fa0","#ffb03f","#7a3fff",.26],points:"#ffe45c",tunnel:["#ffd400","#ff3f8e","#7a3fff"],roche:"#c25a3a"}}];
/* les deux coupes : trois circuits à la suite */
export const COUPES=[{id:"max",nom:"La Coupe Max",ico:"🏆",l:[0,1,2]},{id:"fluo",nom:"La Coupe Fluo",ico:"🌈",l:[3,4,5]}];
