/* Duel au gardien : les poses. Une pose est une liste de nombres (angles) ; on passe de l'une à l'autre en douceur.
   P({b, j, t, c, h, y}) : b = bras [avant/arrière, écart, coude, coude vers l'intérieur], j = jambe [avant/arrière, écart, genou, pied tourné],
   b1/b2 et j1/j2 = seulement le côté −x ou +x, t = buste, c = tête, h = bassin [x, y, z], y = hauteur ajoutée. En avant = nombre négatif. Les pieds se posent tout seuls au sol. */
import * as T from "../golf/three.min.js";
import{fuse,mat}from"../golf/monde.js?v=5";
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,dx=t=>{t=clamp(t);return t*t*(3-2*t)};
export function P(o={}){const f=(a,d)=>[0,1,2,3].map(i=>(a||d||[])[i]||0),v=[...f(o.b1,o.b),...f(o.b2,o.b),...f(o.j1,o.j),...f(o.j2,o.j)];for(const k of["t","c","h"])for(let i=0;i<3;i++)v.push((o[k]||[])[i]||0);v.push(o.y||0);return v}
export const mele=(A,B,t)=>A.map((a,i)=>a+(B[i]-a)*t);
/* suite de poses : [[temps, pose], …] */
export function suite(t,L){if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<L[i][0])return mele(L[i-1][1],L[i][1],dx((t-L[i-1][0])/(L[i][0]-L[i-1][0])));return L[L.length-1][1]}
export function applique(g,v){const{hip,tor,tete,bras,jam}=g.userData.os;bras.forEach(([a,b,s],i)=>{const k=i*4;a.rotation.set(v[k],0,s*v[k+1]);b.rotation.set(-v[k+2],0,-s*v[k+3])});let H=.07;
 jam.forEach(([a,b,s],i)=>{const k=8+i*4,c=Math.cos(v[k+1]);a.rotation.set(v[k],0,s*v[k+1]);b.rotation.set(v[k+2],s*v[k+3],0);const g1=.425*Math.cos(v[k])*c;H=Math.max(H,g1,g1+.45*Math.cos(v[k]+v[k+2])*c)});
 tor.rotation.set(v[16],v[17],v[18]);tete.rotation.set(v[19],v[20],v[21]);hip.rotation.set(v[22],v[23],v[24]);hip.position.y=H+.045+v[25];tor.scale.y=1}
/* course : ph = avancement de la foulée en radians, k = énergie (0 marche, 1 sprint) */
export function course(ph,k=1){const s=Math.sin(ph),c=Math.cos(ph),a=lerp(.45,.95,k),q=lerp(.6,1.35,k);return P({j2:[-s*a,0,Math.max(0,c)*q+.08],j1:[s*a,0,Math.max(0,-c)*q+.08],b2:[s*a*.9,.15,.5+.7*k],b1:[-s*a*.9,.15,.5+.7*k],t:[.1+.16*k,s*.12,0],c:[-.05,0,0],y:Math.abs(c)*.05*k})}
/* gants de gardien par-dessus les mains */
export function gants(g,col){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.7});g.userData.os.bras.forEach(([a,b,s])=>{const L=[[new T.SphereGeometry(1,14,10),"#ffffff",mat(0,-.30,0,.032,.066,.058)],[new T.CylinderGeometry(.043,.040,.075,14),col,mat(0,-.225,0,.86,1,1.08)],[new T.SphereGeometry(1,12,8),col,mat(s*.016,-.30,0,.026,.05,.046)]];for(let i=0;i<4;i++)L.push([new T.CapsuleGeometry(.0155,.05,4,10),i%2?"#ffffff":col,mat(-s*.006,-.375-[.0,.008,.01,.0][i],-.042+i*.028,1,1,1,0,0,-s*.18)]);L.push([new T.CapsuleGeometry(.017,.036,4,10),col,mat(-s*.006,-.305,.066,1,1,1,-.7,0,0)]);const o=new T.Mesh(fuse(L),m);o.castShadow=true;b.add(o)})}

/* ---- les poses du gardien ---- */
export const G={
 pret:P({b:[-.5,.55,.8],j:[-.35,.22,.6],t:[.32],c:[-.25]}),
 ecarte:P({b:[-.2,1.75,.35],j:[-.12,.62,.2],t:[.08],c:[-.02]}),
 bas:P({b:[-1.05,.35,.25],j:[-1.45,.5,2.0],t:[.62],c:[-.5]}),
 fonce:P({b1:[-1.5,.35,.5],b2:[-1.2,.4,.6],j1:[-.75,.05,.7],j2:[.55,.05,.75],t:[.62],c:[-.55]}),
 pencheG:P({b1:[-.5,1.5,.3],b2:[-.7,.5,.9],j1:[-.75,.35,1.35],j2:[.05,.72,.05],t:[.25,0,.42],c:[-.2,0,.1]}),
 pencheD:P({b2:[-.5,1.5,.3],b1:[-.7,.5,.9],j2:[-.75,.35,1.35],j1:[.05,.72,.05],t:[.25,0,-.42],c:[-.2,0,-.1]}),
 plonge:P({b:[-.2,2.85,.1],j1:[-.3,.05,.5],j2:[.2,.05,.4],t:[.0],c:[-.3]}),
 regardeEntre:P({b:[-.9,.25,.1],j:[.1,.6,.1],t:[1.75],c:[.75]}),
 saute:P({b:[-.1,2.8,.05],j:[.15,.12,.7],t:[-.12],c:[-.55]}),
 assis:P({b:[.55,.45,.15],j:[-1.42,.35,.35],t:[-.12],c:[.15]}),
 couche:P({b:[.05,1.1,.35],j:[-.05,.28,.12],t:[0],c:[-.1,.3]}),
 triste:P({b:[-2.5,.42,2.1,.3],j:[-.05,.12,.1],t:[.2],c:[.4]}),
 attrape:P({b:[-.95,.1,1.35,.55],j:[-.1,.14,.2],t:[.12],c:[.1]}),
 montre:P({b1:[.1,.55,1.2,1.2],b2:[-.2,2.85,.15],j:[0,.16,.05],t:[-.08],c:[-.2]}),
 rit:P({b:[-.75,.2,1.75,.55],j:[-.35,.16,.55],t:[.55],c:[.1]}),
 dort:P({b:[-.1,.12,.2],j:[-.12,.1,.22],t:[.32],c:[.62,0,.25]}),
 cherche:P({b1:[-2.0,.35,2.1,.2],b2:[.1,.35,.5],j:[0,.14,.05],t:[-.08],c:[-.35]})};
/* ---- les poses de l'attaquant ---- */
export const A={
 pose:P({b:[0,.35,.45],j1:[-.25,.08,.35],j2:[.12,.08,.2],t:[.14],c:[.05]}),
 arme:P({b1:[-.7,1.0,.4],b2:[.6,.7,.4],j1:[-.25,.08,.35],j2:[.95,.1,1.35],t:[.22,.3],c:[.2]}),
 frappe:P({b1:[.5,.9,.4],b2:[-.7,.6,.5],j1:[.05,.1,.25],j2:[-1.25,.02,.12],t:[-.05,-.4],c:[.12]}),
 pique:P({b:[.1,1.0,.5],j1:[-.1,.1,.4],j2:[-.95,.05,.25],t:[-.12],c:[-.25]}),
 pince:P({b:[.3,.9,.4],j1:[.05,.1,.3],j2:[.35,.05,.6],t:[.25],c:[.35,.4]}),
 talon:P({b:[-.8,1.25,.3],j1:[-.15,.1,.5],j2:[.75,.12,1.95],t:[.42],c:[-.1]}),
 ext:P({b:[0,.95,.4],j1:[-.2,.12,.5],j2:[-.45,.55,.45],t:[.18,-.25,-.12],c:[.25]}),
 int:P({b:[0,.95,.4],j1:[-.2,.2,.6],j2:[-.55,-.35,.35],t:[.18,.3,.15],c:[.25]}),
 joie:P({b:[-.1,2.6,.15],j:[-.1,.14,.2],t:[-.1],c:[-.25]}),
 glisse:P({b:[-.1,1.9,.2],j:[-.35,.2,1.95],t:[-.28],c:[-.25]}),
 main:P({b1:[-1.9,.35,2.0,.9],b2:[-1.9,.35,2.0,.9],j:[-.1,.12,.2],t:[.3],c:[.35]}),
 doigt:P({b1:[.1,.35,.5],b2:[-1.75,.15,.05],j:[-.05,.12,.12],t:[0],c:[-.1]}),
 lance:P({b1:[.1,.5,.5],b2:[-1.2,.3,.3],j1:[-.4,.05,.3],j2:[.3,.05,.3],t:[.25,-.4],c:[.05]}),
 danse:k=>P({b1:[-.3,1.6+.9*Math.sin(k),.9],b2:[-.3,1.6-.9*Math.sin(k),.9],j1:[-.3-.25*Math.sin(k),.2,.55+.4*Math.sin(k)],j2:[-.3+.25*Math.sin(k),.2,.55-.4*Math.sin(k)],t:[0,.35*Math.sin(k),.18*Math.sin(k)],c:[-.1,0,-.2*Math.sin(k)],h:[0,0,-.16*Math.sin(k)]})};
