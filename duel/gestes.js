/* Duel au gardien : les règles (sans image). Gestes, trucs drôles, postures du gardien, difficulté. */
import{clamp,lerp}from"./corps.js?v=1";
/* bon = postures où le geste est parfait, moyen = où il passe avec un bon timing ; ailleurs c'est difficile */
export const GESTES={
 arc:{i:"🌈",n:"Arc-en-ciel",cri:"ARC-EN-CIEL !",bon:["bas"],moyen:["fonce","penche"]},
 som:{i:"🤠",n:"Sombrero",cri:"SOMBRERO !",bon:["bas"],moyen:["fonce","penche"]},
 vir:{i:"🌀",n:"Virgule",cri:"VIRGULE !",bon:["fonce"],moyen:["penche","ecarte","bas"]},
 pont:{i:"🦵",n:"Petit pont",cri:"PETIT PONT !",bon:["ecarte"],moyen:["penche"]},
 tir:{i:"💥",n:"Frappe",cri:"QUELLE FRAPPE !",bon:["penche"],moyen:["bas","ecarte"]}};
export const DROLES={
 ban:{i:"🍌",n:"Peau de banane",cri:"OUPS, ÇA GLISSE !"},
 cha:{i:"🪶",n:"Chatouilles",cri:"GUILI GUILI !"},
 ovni:{i:"🛸",n:"Regarde là-haut !",cri:"BIEN EU !"},
 dis:{i:"🪩",n:"Boule disco",cri:"IL DANSE !"},
 dod:{i:"😴",n:"Berceuse",cri:"BONNE NUIT !"}};
export const POSTURES={
 ecarte:{t:"Il écarte les jambes !",a:"Le petit pont est parfait."},
 bas:{t:"Il est accroupi !",a:"Passe le ballon par-dessus lui."},
 fonce:{t:"Il te fonce dessus !",a:"La virgule est parfaite."},
 penche:{t:"Il se penche d'un côté !",a:"Frappe de l'autre côté."}};
export const GARDIENS=[
 {nom:"Gino",sur:"les Gants",ma:"#ff7a1a",sh:"#20242e",co:"court",ch:"#2a1a10",pe:"#e8b98f",t:1},
 {nom:"Momo",sur:"la Muraille",ma:"#7a3fd0",sh:"#1d1238",co:"afro",ch:"#15100e",pe:"#7a4a2c",t:1.12},
 {nom:"Lola",sur:"la Panthère",ma:"#ff4f9a",sh:"#2a1430",co:"long",ch:"#d9a23c",pe:"#f3cfae",t:.97},
 {nom:"Titi",sur:"le Géant",ma:"#21b6d8",sh:"#0d2d44",co:"court",ch:"#e07a2a",pe:"#f3cfae",t:1.22},
 {nom:"Punky",sur:"Punk",ma:"#a6e02a",sh:"#15181c",co:"crete",ch:"#e0268f",pe:"#e8b98f",t:1.03},
 {nom:"Nina",sur:"l'Élastique",ma:"#e23434",sh:"#ffffff",co:"long",ch:"#1c1310",pe:"#b97a50",t:1},
 {nom:"Papi",sur:"Paul",ma:"#f0f0ea",sh:"#3a4150",co:"court",ch:"#d8d8d4",pe:"#f3cfae",t:.94}];
export const PAR_GARDIEN=3,BALLONS=3;
/* 0 au début, vers 1 quand on a marqué beaucoup de buts */
export const dur=n=>1-Math.exp(-n/13);
/* 2 = parfait, 1 = possible, 0 = très dur. Refaire le même geste trop vite : le gardien s'y attend. */
export function qualite(g,posture,hist=[]){const G=GESTES[g];let q=G.bon.includes(posture)?2:G.moyen.includes(posture)?1:0;if(hist.slice(-2).includes(g))q--;return Math.max(0,q)}
/* le cercle : durée avant le bon moment, et marge d'erreur (en secondes) */
export const cercleT=n=>lerp(1.3,.8,dur(n));
export const marge=(q,n)=>[.06,.12,.2][q]*lerp(1,.38,dur(n));
export const margeDrole=(deja,n)=>Math.max(.045,.17*Math.pow(.78,deja))*lerp(1,.5,dur(n));
/* la frappe : le gardien (en kx) plonge vers le ballon. cote = côté où il penche (0 = aucun) */
export function plongeon(X,Y,kx,q,n,cote){if(Math.abs(X)>3.72||Y>2.5)return{r:"dehors",x:kx};if(Math.abs(X)>3.52||Y>2.36)return{r:"poteau",x:clamp(X,kx-1.2,kx+1.2)};
 const a=[1.75,1.2,.85][q]+1.7*dur(n),s=Math.sign(X-kx),ra=cote&&s!=cote?lerp(.35,1.9,dur(n)):a,x=kx+clamp(X-kx,-ra,ra);return{r:Math.abs(X-x)<.6?"arret":"but",x}}
export function posture(n,rnd=Math.random,avant){const L=Object.keys(POSTURES).filter(k=>k!=avant);return L[rnd()*L.length|0]}
export const delai=n=>n<3?0:lerp(11,5,dur(n));/* temps pour choisir (0 = pas de limite) */
