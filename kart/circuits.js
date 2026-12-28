/* Foot Kart : les circuits.
   Tout est en mètres, vu du ciel : [x, z, hauteur]. La route passe par ces points, dans l'ordre, et revient au premier.
   Le départ est au premier point. larg = demi-largeur de la route.
   Positions le long de la piste, de 0 (départ) à 1 (un tour) :
   cadeaux = rangées de pochettes surprise, pieces = [position, côté de −1 à 1, combien], turbos = [position, côté], tremplins = [position, côté],
   ia = vitesse des adversaires sur ce circuit (1 = normale),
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
  sol:["#e9f1ff","#d5e3fb","#ffffff"],route:"#8790a6",bord:["#36a8ff","#ffffff"],panneau:["#1c2c74","#7ff0ff"],nuit:true}}];
