/* Foot golf : les parcours.
   Tout est en mètres, vu du départ : [x, d] avec x = à droite (négatif = à gauche) et d = distance vers l'avant.
   ch = ligne du fairway, w = demi-largeur du fairway, green = [x, d, rayon x, rayon d], bk = bunkers [x, d, rayon x, rayon d, angle],
   eau = lacs faits de ronds qui se mélangent [x, d, rayon] (jamais sur le départ ni sur le green : un green entouré d'eau devient une île),
   mer = même chose, mais avec des vagues, foret = densité des arbres (0 à 1), relief = hauteur des bosses. */
export const PARCOURS=[
{id:"lac",nom:"Le Lac des Canards",ico:"🦆",mot:"Un matin d'été, des chênes, des cygnes et un green sur une île.",
 theme:{
  soleil:[.62,.72,-.52],astre:[.14,.245,-.95],solC:"#fff0cf",solI:3.5,cielI:2.0,cielH:"#d6ebff",cielB:"#93ad68",haut:"#2b6fcf",bas:"#c3e0f6",halo:"#fff3d2",nuage:"#ffffff",ombreN:"#a9bdd3",couv:.48,
  brume:"#cfe8f6",brumeD:[90,700],expo:1.0,
  rough:["#55742f","#82954a"],fairway:["#7ba646","#64913a"],green:["#8fc058","#83b54f"],sable:"#eddcae",terre:"#6b5a38",eauF:"#0f5f74",eauC:"#4fae9f",mont:["#6f93a8","#5b8468","#4a7543"],
  arbres:["chene","chene","bouleau"],teintes:["#7ba84c","#6a9c49","#90b856","#a6c463"],fleurs:["#ffffff","#ffd94a","#e8483a","#b78be8"],roseaux:1,nenuphars:1},
 trous:[
  {nom:"Le petit plongeon",par:3,ch:[[0,0],[1,30],[-2,58]],w:8.5,green:[-2,58,9,8],bk:[[-14,53,4.2,3,.4],[-11.5,66,3.4,2.6,-.5]],eau:[[27,30,13],[24,50,11],[36,40,16]],foret:.55,relief:2.2,graine:11,betes:{canards:2,cygnes:1,grenouilles:3,poissons:2,tortues:1,papillons:6,lapins:1}},
  {nom:"Le tour du lac",par:4,ch:[[0,0],[9,30],[8,58],[-10,84],[-30,97]],w:9,green:[-32,98,9.5,8.5],bk:[[20,62,4.5,3.4,.8],[-23,109,4,2.8,.2],[-43,90,3,3.6,0]],eau:[[-22,38,14],[-30,54,15],[-19,60,9],[-38,38,12]],foret:.7,relief:2.6,graine:27,betes:{canards:2,cygnes:2,grenouilles:4,poissons:3,tortues:2,heron:1,papillons:5,lapins:2}},
  {nom:"L'île du roi cygne",par:3,ch:[[0,0],[0,46]],w:7,green:[0,47,9.5,8.5],bk:[[8.5,40.5,2.4,1.7,.5]],eau:[[0,46,24],[-22,40,17],[24,50,18],[4,24,12]],foret:.6,relief:2,graine:35,betes:{canards:3,cygnes:3,grenouilles:5,poissons:4,tortues:2,heron:1,papillons:4}}]},
{id:"foret",nom:"La Forêt d'Automne",ico:"🍁",mot:"Des érables rouge et or, des sapins, des biches et des étangs.",
 theme:{
  soleil:[-.66,.56,-.55],astre:[-.26,.25,-.93],solC:"#ffe9c4",solI:4.0,cielI:1.95,cielH:"#e4ecfb",cielB:"#b08a50",haut:"#3f7cc0",bas:"#f3dfbf",halo:"#ffd48a",nuage:"#fff6e6",ombreN:"#c9b5a8",couv:.42,
  brume:"#f8e4c2",brumeD:[80,640],expo:1.0,
  rough:["#87984a","#b0a04c"],fairway:["#8cb052","#789c47"],green:["#9ac763","#8cba5a"],sable:"#e8d2a0",terre:"#7a5a30",eauF:"#1f5560",eauC:"#7a9a68",mont:["#a08c84","#96704a","#8a5c30"],
  arbres:["erable","erable","sapin","sapin","bouleau"],teintes:["#d0622c","#dc9430","#e3b742","#bc4a2c","#c5843a"],fleurs:["#e7a13a","#ffffff","#b56bd0"],roseaux:.8,nenuphars:.6},
 trous:[
  {nom:"Le chemin des biches",par:4,ch:[[0,0],[-3,34],[4,62],[24,86],[36,100]],w:8.5,green:[38,102,9,8],bk:[[-9,64,4.4,3.2,.3],[27,108,3.4,3,0],[48,95,3,3.8,.3]],eau:[[34,52,10],[42,60,9]],foret:1,relief:3.6,graine:52,betes:{canards:2,grenouilles:2,poissons:1,biches:3,lapins:2,papillons:3,heron:1}},
  {nom:"L'étang doré",par:3,ch:[[0,0],[2,24],[0,60]],w:8,green:[0,61,9.5,8],bk:[[-12,58,3.2,4,.2],[12.5,64,3.4,3.2,0]],eau:[[-6,38,11],[8,36,10],[20,32,9],[-20,36,8]],foret:.95,relief:3,graine:64,betes:{canards:3,cygnes:1,grenouilles:4,poissons:3,tortues:2,biches:2,papillons:3}},
  {nom:"Le grand serpent",par:5,ch:[[0,0],[-6,35],[-20,62],[-14,92],[10,116],[14,140],[4,160]],w:9,green:[2,162,10,8.5],bk:[[-7,60,4,3.4,.6],[-29,84,4,3.2,-.3],[14,103,3.6,3,.2],[13,170,3.4,3,0],[-10,157,3,4,0]],eau:[[24,78,13],[34,90,12],[-20,122,10],[-28,132,9]],foret:1,relief:4,graine:78,betes:{canards:3,cygnes:1,grenouilles:3,poissons:3,biches:4,lapins:2,papillons:3,heron:1}}]},
{id:"cote",nom:"La Côte au Soleil couchant",ico:"🌅",mot:"La mer, les dunes, les pins parasols et peut-être un dauphin.",
 theme:{
  soleil:[-.66,.44,-.62],astre:[-.19,.20,-.96],solC:"#ffdcb4",solI:4.1,cielI:2.05,cielH:"#ecd6f4",cielB:"#c79a74",haut:"#4a5fa8",bas:"#ffb37a",halo:"#ff9a4a",nuage:"#ffd2b0",ombreN:"#a87f9d",couv:.5,
  brume:"#ffcba0",brumeD:[120,900],expo:1.0,
  rough:["#86a04c","#c0b266"],fairway:["#8bb658","#76a24b"],green:["#9acb68","#8cbf5e"],sable:"#f2d8a4",terre:"#d9bd88",eauF:"#1f6a94",eauC:"#62c0b8",mont:["#a77f9b","#8d7384","#7c7462"],
  arbres:["parasol","parasol","parasol"],teintes:["#74a052","#82a95a","#69934e"],fleurs:["#f07fb0","#ffffff","#c58af0"],roseaux:0,nenuphars:0,oyats:1},
 trous:[
  {nom:"La plage aux mouettes",par:4,ch:[[0,0],[6,34],[4,64],[-4,90],[-6,98]],w:9,green:[-6,99,9.5,8.5],bk:[[17,40,4.6,3.6,.4],[-7,60,3.6,3,.2],[7,92,3.6,3.2,0],[-3,111,4.4,2.6,.1]],mer:[[-222,60,200],[-215,-20,195],[-218,150,200]],eau:[],foret:.3,relief:3.4,graine:91,betes:{mouettes:6,dauphins:3,crabes:4,papillons:4,lapins:2}},
  {nom:"Par-dessus la crique",par:3,ch:[[0,0],[0,55]],w:8,green:[2,56,9.5,8],bk:[[-10,52,3.2,3.6,0],[13,60,3.2,3.8,.2],[4,67.5,4,2.2,0]],mer:[[-105,30,90],[-10,29,10],[4,29,9],[16,29,7]],eau:[],foret:.35,relief:3,graine:104,betes:{mouettes:6,dauphins:3,crabes:4,poissons:3,papillons:3}},
  {nom:"Le cap du champion",par:4,ch:[[0,0],[-4,36],[4,72],[2,108],[0,116]],w:8.5,green:[0,117,10,9],bk:[[-15,56,3.6,4.4,0],[14.5,80,3.4,4,.2],[-10,108,3,3.6,0],[11.5,121,2.6,3.6,0]],mer:[[-216,90,192],[0,320,189],[210,130,186]],eau:[],foret:.2,relief:3.2,graine:118,betes:{mouettes:8,dauphins:4,crabes:5,papillons:3,lapins:2}}]}
];
