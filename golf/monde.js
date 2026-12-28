/* Foot golf : construction d'un trou en 3D (terrain, eau, ciel, arbres, herbe, fleurs).
   Repère : x à droite, y en haut, le jeu avance vers -z (donc d = -z). Le niveau de l'eau est y = 0. */
import * as T from "./three.min.js";
import{objets}from"./objets.js?v=1";

export const CASE=.75;/* taille d'une case du terrain, en mètres : le dessin ET la physique utilisent la même grille */
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;
export const doux=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export function hasard(g){let s=g>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function bruit(x,y){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v);return lerp(lerp(h2(a,b),h2(a+1,b),s),lerp(h2(a,b+1),h2(a+1,b+1),s),t)}
const fbm=(x,y)=>bruit(x,y)*.55+bruit(x*2.1+7,y*2.1+3)*.28+bruit(x*4.3+1,y*4.3+9)*.17;
const smin=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k);return lerp(b,a,h)-k*h*(1-h)};

/* ---------- le plan du trou : distances aux zones (négatif = dedans) ---------- */
export function plan(t,theme){
 const g=t.graine,ch=t.ch,[gx,gd,grx,grd]=t.green,mer=t.mer||[],eau=t.eau.concat(mer);
 const wob=(x,d,s,a)=>(bruit(x/s+g*3.7,d/s+g*1.3)-.5)*2*a;
 const sP=(x,d)=>{let m=1e9;for(let i=1;i<ch.length;i++){const[ax,ad]=ch[i-1],[bx,bd]=ch[i],vx=bx-ax,vd=bd-ad,k=clamp(((x-ax)*vx+(d-ad)*vd)/(vx*vx+vd*vd)),e=Math.hypot(x-ax-vx*k,d-ad-vd*k);if(e<m)m=e}return m-t.w};
 const sG=(x,d)=>{const u=(x-gx)/grx,v=(d-gd)/grd,r=Math.hypot(u,v),a=Math.atan2(v,u);return(r-1-.09*Math.sin(a*3+g)-.05*Math.sin(a*2+g*2))*Math.min(grx,grd)};
 const sT=(x,d)=>Math.max(Math.abs(x)-2.6,Math.abs(d-.2)-3.4);
 const bks=t.bk.map(([bx,bd,rx,rd,an],i)=>{const c=Math.cos(an),s=Math.sin(an),m=Math.min(rx,rd);return{x:bx,d:bd,r:Math.max(rx,rd)+3,f:(x,d)=>{const X=x-bx,D=d-bd,u=(X*c+D*s)/rx,v=(-X*s+D*c)/rd,a=Math.atan2(v,u);return(Math.hypot(u,v)-1-.16*Math.sin(a*3+i*2+g)-.07*Math.sin(a*5+i))*m}}});
 const sB=(x,d)=>{let m=99;for(const b of bks)if(Math.abs(x-b.x)<b.r+4&&Math.abs(d-b.d)<b.r+4)m=Math.min(m,b.f(x,d));return m};
 const sL=(x,d)=>{if(!eau.length)return 99;let m=1e9;for(const[ex,ed,er]of eau)m=smin(m,Math.hypot(x-ex,d-ed)-er,5);m+=wob(x,d,9,1.5);return Math.max(m,4.6-sG(x,d),5-sT(x,d))};
 const sF=(x,d)=>{const s=sP(x,d)+wob(x,d,14,1.6);return Math.max(s,13-d,3.2-sL(x,d))};
 const hg=1.5+.35*t.relief*bruit(gx/40+g,gd/40+g);
 const H=(x,z)=>{const d=-z,l=sL(x,d),gr=sG(x,d),te=sT(x,d);let h=.95+t.relief*fbm(x/34+g*1.7,d/34+g*.6)*1.25+.12*bruit(x/3.1,d/3.1);
  const loin=Math.max(Math.abs(x)-60,-d-45,d-gd-60);if(loin>0&&!mer.length)h+=loin*.035*(.4+bruit(x/70+g,d/70));
  /* dunes de la côte */
  if(theme.oyats){const s=sP(x,d);if(s>4&&gr>4)h+=doux(4,16,s)*2.2*bruit(x/11+g,d/8)}
  if(l<16){h=lerp(h,.28,doux(mer.length?14:9,.2,l)**.8);if(l<.5)h=.28-doux(.5,-7,l)*2.6-(l<-7?Math.min(6,(-7-l)*.05):0)}
  if(gr<7){const u=(x-gx)/grx,v=(d-gd)/grd;h=lerp(h,hg+.13*Math.sin(u*1.7+g)+.11*Math.sin(v*2.1+g*2)-.16*v*Math.cos(g)+.12*u*Math.sin(g),doux(4.4,.4,gr))}
  if(te<4)h=lerp(h,1.55,doux(4,0,te));
  const b=sB(x,d);if(b<2.2)h+=b<0?-.62*doux(.1,-1.5,b)-.02:.2*doux(2.2,.3,b);
  return h};
 return{sP,sG,sT,sB,sL,sF,H,mer:mer.length>0}}

/* ---------- petites images dessinées (feuilles, aiguilles, fleurs…) ---------- */
function toile(w,h,f){const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);return c}
function tex(c,rep){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function imgFeuilles(r,rond){return toile(256,256,(x,w)=>{for(let i=0;i<150;i++){const a=r()*TAU,q=Math.sqrt(r())*96,px=128+Math.cos(a)*q,py=128+Math.sin(a)*q,s=13+r()*11,l=150+r()*105-(q<50?26:0);
 x.save();x.translate(px,py);x.rotate(r()*TAU);x.fillStyle=`rgb(${l},${l},${l*.93|0})`;x.beginPath();if(rond){x.moveTo(-s,0);x.quadraticCurveTo(-s*.2,-s*.62,s,0);x.quadraticCurveTo(-s*.2,s*.62,-s,0)}else for(let k=0;k<10;k++){const b=k/10*TAU,m=k%2?s*.42:s;x.lineTo(Math.cos(b)*m,Math.sin(b)*m)}x.fill();x.strokeStyle="rgba(0,0,0,.18)";x.lineWidth=1.3;x.beginPath();x.moveTo(-s*.9,0);x.lineTo(s*.8,0);x.stroke();x.restore()}})}
function imgSapin(r){return toile(256,256,(x)=>{x.lineCap="round";x.strokeStyle="#6b5136";x.lineWidth=6;x.beginPath();x.moveTo(128,4);x.lineTo(128,250);x.stroke();
 for(let y=6;y<250;y+=3.2){const L=lerp(104,26,(y/250)**1.4)*(.8+r()*.3);for(const s of[-1,1]){const l=125+r()*110;x.strokeStyle=`rgb(${l*.92|0},${l|0},${l*.92|0})`;x.lineWidth=3.4;x.beginPath();x.moveTo(128,y);x.quadraticCurveTo(128+s*L*.5,y+8,128+s*L,y+20+r()*12);x.stroke()}}})}
function imgFleur(r){return toile(64,64,x=>{x.translate(32,32);for(let i=0;i<6;i++){x.rotate(TAU/6);x.fillStyle=i%2?"#fff":"#e9e9e9";x.beginPath();x.ellipse(0,-16,8.5,14,0,0,TAU);x.fill()}x.fillStyle="#ffc928";x.beginPath();x.arc(0,0,8,0,TAU);x.fill()})}

/* feuillage plus fin : petites feuilles sur des rameaux, chacune avec sa nuance */
function feuillage(r,rond){return toile(512,512,x=>{for(let b=0;b<30;b++){const a=r()*TAU,q=Math.sqrt(r())*165,bx=256+Math.cos(a)*q,by=256+Math.sin(a)*q,d=r()*TAU,L=54+r()*50;x.strokeStyle="rgba(84,66,46,.9)";x.lineWidth=2.4;x.beginPath();x.moveTo(bx,by);x.lineTo(bx+Math.cos(d)*L,by+Math.sin(d)*L);x.stroke();
  for(let i=0;i<13;i++){const t=(i+.4)/13,s=(rond?17:20)*(.7+r()*.5),cote=i%2?1:-1,l=158+r()*97-(q<80?22:0),v=r();x.save();x.translate(bx+Math.cos(d)*L*t,by+Math.sin(d)*L*t);x.rotate(d+cote*(.7+r()*.5));x.translate(s*.7,0);x.fillStyle=`rgb(${l*(.9+v*.12)|0},${l|0},${l*(.72+v*.2)|0})`;x.beginPath();if(rond){x.moveTo(-s*.8,0);x.quadraticCurveTo(-s*.1,-s*.62,s,0);x.quadraticCurveTo(-s*.1,s*.62,-s*.8,0)}else for(let k=0;k<10;k++){const e=k/10*TAU,m=k%2?s*.4:s*.95;x.lineTo(Math.cos(e)*m,Math.sin(e)*m)}x.fill();x.strokeStyle="rgba(255,255,230,.28)";x.lineWidth=1.2;x.beginPath();x.moveTo(-s*.7,0);x.lineTo(s*.8,0);x.stroke();x.restore()}}})}
function imgEcorce(r){return toile(256,512,x=>{x.scale(2,2);x.fillStyle="#cfcac2";x.fillRect(0,0,128,256);for(let i=0;i<520;i++){const a=r()*128,b=r()*256,h=14+r()*46,l=r();x.strokeStyle=l<.6?`rgba(40,30,22,${.18+r()*.4})`:`rgba(255,250,238,${.12+r()*.3})`;x.lineWidth=.5+r()*2.6;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+r()*9-4.5,b+h/2,a+r()*6-3,b+h);x.stroke()}})}

function imgBouleau(r){return toile(256,512,x=>{x.fillStyle="#ebe8e0";x.fillRect(0,0,256,512);for(let i=0;i<500;i++){const v=205+r()*50|0;x.fillStyle=`rgba(${v},${v-3},${v-10},.35)`;x.fillRect(r()*256,r()*512,10+r()*50,1+r()*3)}for(let i=0;i<120;i++){const a=r()*256,b=r()*512,l=6+r()*26;x.strokeStyle=`rgba(52,46,41,${.35+r()*.5})`;x.lineWidth=.8+r()*2;x.beginPath();x.moveTo(a,b);x.lineTo(a+l,b+r()*2-1);x.stroke()}for(let i=0;i<13;i++){const a=r()*256,b=r()*512,l=16+r()*30;x.fillStyle="#2b2622";x.beginPath();x.moveTo(a-l,b);x.quadraticCurveTo(a-l*.3,b-9-r()*8,a,b-5);x.quadraticCurveTo(a+l*.4,b-8,a+l,b+2);x.quadraticCurveTo(a,b+8+r()*10,a-l,b);x.fill()}})}

/* ---------- formes ---------- */
/* assemble des formes en une seule, avec une couleur par morceau */
export function fuse(L){const P=[],N=[],C=[],U=[],c=new T.Color();for(const[g0,col,m]of L){const g=g0.index?g0.toNonIndexed():g0.clone();if(m)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;c.set(col);
  for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(c.r,c.g,c.b);U.push(u?u.getX(i):0,u?u.getY(i):0)}}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("color",new T.Float32BufferAttribute(C,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));return g}
const _q=new T.Quaternion(),_e=new T.Euler();
export const mat=(x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)).clone(),new T.Vector3(sx,sy,sz));

/* vent : les plantes bougent, sans travail pour le processeur */
export const TEMPS={value:0};
function plante(m,o={}){m.onBeforeCompile=s=>{s.uniforms.uT=TEMPS;s.vertexShader="uniform float uT;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec4 ip=instanceMatrix[3];
 #else
 vec4 ip=vec4(0.);
 #endif
 float bal=${o.bal||"position.y*.012"};
 transformed.x+=sin(uT*1.3+ip.x*.35+ip.z*.2+position.y*.4)*bal;transformed.z+=cos(uT*1.05+ip.z*.4+position.x*.5)*bal*.7;`);
 s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_begin>","vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;");
 /* de loin, les feuilles restent bien pleines au lieu de disparaître par petits points */
 if(o.plein)s.fragmentShader=s.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\ndiffuseColor.a*=1.+.38*max(0.,log2(max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*512.));");
 /* un arbre collé à la caméra devient transparent, pour toujours voir le ballon */
 if(o.fond)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vec3(.30,.31,.22);\n#include <opaque_fragment>');
 if(o.fond)s.fragmentShader=s.fragmentShader.replace("#include <alphatest_fragment>","#include <alphatest_fragment>\nif(length(vViewPosition)<2.5+4.*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453))discard;")};
 m.customProgramCacheKey=()=>"pl"+(o.bal||"")+(o.fond?1:0)+(o.plein?"p":"");return m}

/* une houppe de feuillage : des cartes de feuilles posées sur des boules, éclairées comme un volume rond */
function houppe0(r,boules,n,taille){const P=[],N=[],C=[],U=[],I=[],cy=boules.reduce((s,b)=>s+b[1],0)/boules.length,v=new T.Vector3(),d=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),tot=boules.reduce((s,q)=>s+q[3]*q[3],0),ymin=Math.min(...boules.map(q=>q[1]-q[3])),ymax=Math.max(...boules.map(q=>q[1]+q[3]));
 for(const[bx,by,bz,br,ap=.8]of boules){const k=Math.round(n*br*br/tot);for(let i=0;i<k;i++){const y=1-2*(i+.5)/k,an=i*2.39996+r(),q=Math.sqrt(1-y*y);d.set(Math.cos(an)*q,y,Math.sin(an)*q);const f=.72+r()*.32;v.set(bx+d.x*br*f,by+d.y*br*ap*f,bz+d.z*br*f);
   a.set(r()-.5,r()-.5,r()-.5).cross(d).normalize();b.copy(d).cross(a).normalize();a.addScaledVector(d,(r()-.5)*.9);b.addScaledVector(d,(r()-.5)*.9);const s=taille*(.75+r()*.5)*.5,o=P.length/3;
   const nx=v.x*.75+d.x*br,ny=(v.y-cy)*.75+d.y*br+br*.35,nz=v.z*.75+d.z*br,nl=Math.hypot(nx,ny,nz),oc=(.5+.5*doux(ymin,ymax,v.y))*(.72+.28*f)*(.88+r()*.24);
   for(const[i1,i2]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(v.x+(a.x*i1+b.x*i2)*s,v.y+(a.y*i1+b.y*i2)*s,v.z+(a.z*i1+b.z*i2)*s);N.push(nx/nl,ny/nl,nz/nl);C.push(oc,oc,oc);U.push(i1*.5+.5,i2*.5+.5)}
   I.push(o,o+1,o+2,o,o+2,o+3)}}
 return geo(P,N,C,U,I)}
function geo(P,N,C,U,I){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("color",new T.Float32BufferAttribute(C,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));if(I)g.setIndex(I);return g}
function sapin0(r,h,R,et,br){const P=[],N=[],C=[],U=[],I=[];for(let e=0;e<et;e++){const f=e/(et-1),y=lerp(h*.14,h*.93,f),L=lerp(R,.42,f**.9),k=Math.max(4,Math.round(br*(1-f*.45)));for(let i=0;i<k;i++){const a=(i+r()*.5)/k*TAU+e*1.3,c=Math.cos(a),s=Math.sin(a),l=L*(.82+r()*.3),w=l*.52,o=P.length/3,dy=-l*.36,oc=lerp(.62,1.05,f)*(.88+r()*.24);
   for(const[u,t]of[[-1,0],[1,0],[1,1],[-1,1]]){P.push(c*l*t-s*w*u,y+dy*t+.12*l*(1-t),s*l*t+c*w*u);const n=new T.Vector3(c*.8,.75,s*.8).normalize();N.push(n.x,n.y,n.z);const q=oc*(.6+.4*t);C.push(q,q,q);U.push(u*.5+.5,t)}I.push(o,o+1,o+2,o,o+2,o+3)}}
 return geo(P,N,C,U,I)}
function tronc0(h,r0,r1,col,branches=[]){const L=[[new T.CylinderGeometry(r1,r0,h,8,3),col,mat(0,h/2,0)],[new T.CylinderGeometry(r0*.9,r0*1.7,.5,8,1),col,mat(0,.2,0)]];for(const[y,a,l,inc,ep]of branches)L.push([new T.CylinderGeometry(ep*.45,ep,l,6),col,new T.Matrix4().multiplyMatrices(mat(0,y,0,1,1,1,0,a,0),mat(Math.sin(inc)*l/2,Math.cos(inc)*l/2,0,1,1,1,0,0,-inc))]);return fuse(L)}
/* tronc vu de près : racines, bosses, léger penché, branches qui se divisent (l'image de l'écorce fait le tour deux fois) */
function troncFin(r,h,r0,r1,col,branches=[],racines=5){const P=[],N=[],C=[],U=[],I=[],c0=new T.Color(col),n=14,g=r()*50;
 const tige=(ax,m,R,nn,rac)=>{const o=P.length/3,v=new T.Vector3(),t=new T.Vector3(),u=new T.Vector3(1,0,.01),w=new T.Vector3();for(let j=0;j<=m;j++){const f=j/m,[x,y,z]=ax(f),[x2,y2,z2]=ax(f+.01);t.set(x2-x,y2-y,z2-z).normalize();w.crossVectors(t,u).normalize();v.crossVectors(w,t).normalize();for(let i=0;i<=nn;i++){const a=(i%nn)/nn*TAU,ca=Math.cos(a),sa=Math.sin(a),b=.88+.24*bruit(ca*1.6+g+3,sa*1.6+y*1.1+g),q=rac?1+rac*Math.exp(-y*3.4)*(.45+.9*Math.max(0,Math.cos(a*racines+g))**2):1,k=R(f)*b*q,nx=v.x*ca+w.x*sa,ny=v.y*ca+w.y*sa,nz=v.z*ca+w.z*sa;P.push(x+nx*k,y+ny*k,z+nz*k);N.push(nx,ny,nz);const l=(rac?.62+.38*doux(0,.7,y):1)*(.9+.2*bruit(ca*2+9,y*2+sa*2+g));C.push(c0.r*l,c0.g*l,c0.b*l);U.push(i/nn,y*.45);if(i<nn&&j<m){const k=o+j*(nn+1)+i;I.push(k,k+nn+1,k+1,k+1,k+nn+1,k+nn+2)}}}};
 const p1=(r()-.5)*.3,p2=(r()-.5)*.3,axe=f=>[p1*Math.sin(f*2.6)*f,-.12+f*(h+.12),p2*Math.sin(f*2.2+.5)*f];tige(axe,12,f=>lerp(r0,r1,f**.8),n,.85);
 for(const[y,a,l,inc,ep]of branches){const b=axe(y/h),pl=(r()-.5)*.5,bx=(f,q=0)=>{const e=inc-f*.28,L=l*f;return[b[0]+Math.cos(a+q)*Math.sin(e)*L,b[1]+Math.cos(e)*L,b[2]-Math.sin(a+q)*Math.sin(e)*L]};tige(f=>bx(f,pl*f),6,f=>lerp(ep*1.15,ep*.4,f),8,0);
  for(const s of[-1,1]){const d=bx(.5,pl*.5),q=a+s*.75,L=l*.55;tige(f=>[d[0]+Math.cos(q)*L*f*.7,d[1]+L*f*.75,d[2]-Math.sin(q)*L*f*.7],3,f=>lerp(ep*.55,ep*.18,f),6,0)}}
 const q=geo(P,N,C,U,I);q.computeVertexNormals();return q}
/* chaque espèce : tronc, feuillage près / loin, rayon et hauteur de la houppe (pour les collisions) */
function espece(k,r,fin=1){const tronc=fin>1?(h,a,b,c,L)=>troncFin(r,h,a,b,c,L):tronc0;const houppe=(r,B,n,t)=>houppe0(r,B,Math.round(n*fin),t/Math.pow(fin,.42)),sapin=(r,h,R,e,b)=>sapin0(r,h,R,Math.round(e*(1+(fin-1)*.35)),Math.round(b*(1+(fin-1)*.3)));
 if(k=="chene"||k=="erable"){const B=[[0,5.6,0,2.3],[1.7,4.7,.5,1.7],[-1.6,4.9,-.4,1.75],[.3,4.6,-1.7,1.6],[-.3,4.4,1.7,1.6],[.4,7,.2,1.6]];return{t:tronc(4.6,.3,.17,k=="erable"?"#5b4636":"#6a5540",[[2.7,.4,2.3,.8,.12],[2.9,2.5,2.2,.8,.12],[2.5,4.4,2.2,.85,.11]]),p:houppe(r,B,125,1.75),l:houppe(r,B,36,3),cr:2.9,cy:5.4,tr:.34}}
 if(k=="bouleau"){const B=[[0,6.6,0,1.25,1.2],[.6,5.2,.3,1.3,1.1],[-.55,5,-.4,1.3,1.1],[.1,4,.5,1.1,1],[0,7.9,0,.75,1.2]];return{t:fin>1?troncFin(r,7.4,.15,.05,"#ffffff",[[3.1,.5,1.5,.75,.04],[3.8,2.7,1.5,.7,.04],[4.6,4.6,1.4,.7,.035],[5.4,1.4,1.1,.6,.03]],4):fuse([[new T.CylinderGeometry(.06,.15,7.4,8,1),"#e9e6df",mat(0,3.7,0)],...Array.from({length:13},(_,i)=>[new T.CylinderGeometry(.152-i*.006,.154-i*.006,.05+.05*r(),8,1,false,r()*6,2.2),"#3b3733",mat(0,.4+i*.42+r()*.2,0)])]),p:houppe(r,B,95,1.3),l:houppe(r,B,26,2.3),cr:1.7,cy:5.5,tr:.18}}
 if(k=="parasol"){const B=[[0,7.3,0,2.4,.34],[1.9,7,.6,1.7,.36],[-1.8,7.1,-.6,1.8,.36],[.4,7,-1.9,1.7,.36],[-.5,6.9,1.9,1.7,.36]];return{t:tronc(6.6,.3,.18,"#7d5a43",[[4.9,.3,2.6,.95,.13],[5.1,2.4,2.5,.95,.13],[4.8,4.5,2.6,1,.13]]),p:houppe(r,B,120,1.5),l:houppe(r,B,32,2.6),cr:2.9,cy:7.1,tr:.3}}
 return{t:tronc(8.4,.24,.03,"#5a4433"),p:sapin(r,9.6,2.25,13,9),l:sapin(r,9.6,2.3,7,6),cr:1.7,cy:4.4,tr:.26}}

function brins(r,n,h,w,ec,bas,haut){const P=[],N=[],C=[],U=[],a=new T.Color(bas),b=new T.Color(haut);const pt=(x,y,z,f)=>{P.push(x,y,z);N.push(0,1,0);const q=a.clone().lerp(b,f);C.push(q.r,q.g,q.b);U.push(0,f)};
 for(let i=0;i<n;i++){const an=r()*TAU,q=Math.sqrt(r())*ec,x=Math.cos(an)*q,z=Math.sin(an)*q,k=r()*TAU,cx=Math.cos(k)*w,cz=Math.sin(k)*w,H=h*(.6+r()*.5),lx=(r()-.5)*H*.75,lz=(r()-.5)*H*.75;
  const m=[x+lx*.35,H*.55,z+lz*.35],t=[x+lx,H,z+lz];pt(x-cx,0,z-cz,0);pt(x+cx,0,z+cz,0);pt(m[0]+cx*.7,m[1],m[2]+cz*.7,.55);pt(x-cx,0,z-cz,0);pt(m[0]+cx*.7,m[1],m[2]+cz*.7,.55);pt(m[0]-cx*.7,m[1],m[2]-cz*.7,.55);pt(m[0]-cx*.7,m[1],m[2]-cz*.7,.55);pt(m[0]+cx*.7,m[1],m[2]+cz*.7,.55);pt(...t,1)}
 return geo(P,N,C,U)}

/* ---------- le ciel ---------- */
const BRUIT_GL=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}`;
function ciel(ren,th,sol,g){const c=k=>new T.Color(th[k]),m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:{haut:{value:c("haut")},bas:{value:c("bas")},halo:{value:c("halo")},nu:{value:c("nuage")},om:{value:c("ombreN")},sol:{value:sol},couv:{value:th.couv},g:{value:g%17}},
 vertexShader:"varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}",
 fragmentShader:`varying vec3 d;uniform vec3 haut,bas,halo,nu,om,sol;uniform float couv,g;${BRUIT_GL}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,sol),0.);vec3 c=mix(bas,haut,pow(y,.52));
  c=mix(c,halo,pow(s,5.)*.45*(1.-y*.6)+pow(s,40.)*.4);
  float a=0.;if(v.y>.015){vec2 p=v.xz/(v.y+.16)*1.15+g;float n=fb(p),q=fb(p*2.6+4.);float dn=n*.78+q*.24;a=smoothstep(1.-couv,1.-couv+.24,dn)*smoothstep(.015,.16,v.y);
   float n2=fb(p+sol.xz*.22)*.78+q*.24;vec3 cn=mix(om,nu*1.12,clamp(.62+(dn-n2)*4.5,0.,1.));cn=mix(cn,halo*1.25,pow(s,6.)*.55);c=mix(c,cn,a*.93);}
  c+=halo*smoothstep(.99955,.9998,dot(v,sol))*7.*(1.-a*.85)+halo*pow(s,350.)*.7;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});const o=new T.Mesh(new T.SphereGeometry(1,40,24),m);o.frustumCulled=false;o.renderOrder=-10;return o}

/* ciel calculé à l'avance (dossier ciels/) : nuages, soleil et montagnes. L'image est plus fine devant que derrière, d'où les uv calculés ici. */
export const CLARTE=1.13;
function cielImage(img,dir,halo){const nu=128,nv=56,P=[],U=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const x=i/nu*2-1,v=j/nv,az=Math.PI*(.6*x+.4*x*x*x),el=(-3+93*Math.pow(v,1.6))*Math.PI/180;P.push(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));U.push(i/nu,v);if(i<nu&&j<nv){const o=j*(nu+1)+i;I.push(o,o+1,o+nu+1,o+1,o+nu+2,o+nu+1)}}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(I);const t=new T.CanvasTexture(img);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;
 const m=new T.ShaderMaterial({side:T.DoubleSide,depthWrite:false,uniforms:{t:{value:t},k:{value:CLARTE},so:{value:dir},ha:{value:new T.Color(halo)}},vertexShader:"varying vec2 u;varying vec3 d;void main(){u=uv;d=position;gl_Position=(projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.)).xyww;}",
  fragmentShader:`uniform sampler2D t;uniform float k;uniform vec3 so,ha;varying vec2 u;varying vec3 d;void main(){vec3 c=texture2D(t,u).rgb;float l=min(c.r,min(c.g,c.b)),s=max(dot(normalize(d),so),0.);c*=k+.5*smoothstep(.86,1.,l);c+=ha*(smoothstep(.99935,.99975,s)*3.2+pow(s,1500.)*1.1+pow(s,160.)*.28);gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=-10;return o}

/* collines au loin */
function monts(th,g){const G=new T.Group();[[430,34,th.mont[2],.42],[540,66,th.mont[1],.56],[660,120,th.mont[0],.68]].forEach(([R,H,col,br],k)=>{const P=[],C=[],I=[],n=360,c1=new T.Color(col),f=new T.Color(th.brume),cb=c1.clone().lerp(f,Math.min(1,br+.4)),ch=c1.clone().lerp(f,br*.72);
  for(let i=0;i<=n;i++){const a=i/n*TAU,u=Math.cos(a)*3+g+k*9,v=Math.sin(a)*3+k*5,h=H*(.12+.95*fbm(u,v)**1.35*1.5)+(k?0:2.6*bruit(i*.9,k+g));P.push(Math.cos(a)*R,-12,Math.sin(a)*R,Math.cos(a)*R,h,Math.sin(a)*R);C.push(cb.r,cb.g,cb.b,ch.r,ch.g,ch.b);if(i<n){const o=i*2;I.push(o,o+1,o+2,o+1,o+3,o+2)}}
  const q=new T.BufferGeometry();q.setAttribute("position",new T.Float32BufferAttribute(P,3));q.setAttribute("color",new T.Float32BufferAttribute(C,3));q.setIndex(I);const m=new T.Mesh(q,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,depthWrite:false,toneMapped:false}));m.renderOrder=-5-k;m.frustumCulled=false;G.add(m)});return G}

/* ---------- l'eau : vrai reflet du décor, vaguelettes, ronds dans l'eau ---------- */
function normales(){const n=128,D=new Uint8Array(n*n*4),W=[[1,2,1,.3],[3,-1,.8,1.7],[-2,4,.6,2.9],[5,3,.42,.8],[-4,-6,.34,4.1],[7,-5,.25,5.2],[-9,4,.2,1.1],[6,11,.16,3.3],[13,-8,.1,2.2],[-11,-12,.1,.4]];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0,b=0;for(const[p,q,s,f]of W){const c=Math.cos((x*p+y*q)/n*TAU+f)*s;a+=c*p/8;b+=c*q/8}const i=(y*n+x)*4;D[i]=clamp(128+a*62,0,255);D[i+1]=clamp(128+b*62,0,255);D[i+2]=255;D[i+3]=255}
 const t=new T.DataTexture(D,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
function eau(M,th,sol,solC,qual){
 const rt=new T.WebGLRenderTarget(qual,qual,{type:T.HalfFloatType,samples:0}),cam=new T.PerspectiveCamera(),tm=new T.Matrix4(),RO=Array.from({length:10},()=>new T.Vector4(0,0,-99,0));
 const m=new T.ShaderMaterial({transparent:true,fog:true,uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{}]),
 vertexShader:`uniform mat4 tm;varying vec4 r;varying vec3 w;
 #include <fog_pars_vertex>
 void main(){w=position;r=tm*vec4(position,1.);vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`,
 fragmentShader:`uniform sampler2D refl,nor,fd;uniform float t,mer;uniform vec3 cF,cC,sol,solC;uniform vec4 zone;uniform vec4 ro[10];varying vec4 r;varying vec3 w;
 #include <fog_pars_fragment>
 void main(){vec2 p=w.xz;vec3 V=cameraPosition-w;float dist=length(V);V/=dist;
  float e=mix(1.,1.5,mer);vec2 n=(texture2D(nor,p*.045*e+vec2(t*.012,t*.008)).xy-.5)+(texture2D(nor,p*.13+vec2(-t*.021,t*.016)).xy-.5)*.7+(texture2D(nor,p*.41+vec2(t*.03,-t*.035)).xy-.5)*.4;
  n+=(texture2D(nor,p*1.15+vec2(-t*.05,t*.04)).xy-.5)*.34*exp(-dist*.05);n*=mix(.16,.42,mer)/(1.+dist*.012);
  for(int i=0;i<10;i++){float a=t-ro[i].z;if(a>0.&&a<5.){vec2 q=p-ro[i].xy;float l=length(q)+.001,R=a*1.5;n+=q/l*sin((l-R)*7.)*exp(-abs(l-R)*1.9)*ro[i].w*exp(-a*.9);}}
  vec3 N=normalize(vec3(n.x,1.,n.y));
  vec2 uv=(p-zone.xy)/zone.zw;float h=texture2D(fd,uv).r*4.-3.,prof=max(0.,-h);
  float F=.03+.97*pow(1.-max(dot(V,N),0.),4.);F=clamp(F*1.1,0.,.92);
  vec4 q=r;q.xy+=N.xz*q.w*.38;vec3 R=texture2DProj(refl,q).rgb;
  vec3 c=mix(cC,cF,1.-exp(-prof*1.5));
  {vec2 k=p*.9+n*2.;float a=texture2D(nor,k*.21+t*.011).x-texture2D(nor,k*.21-t*.013+.37).y,ca=pow(max(0.,1.-abs(a)*5.5),3.);c+=solC*vec3(.16,.22,.17)*ca*exp(-prof*1.7)*exp(-dist*.03);}
  c=mix(c,R,F);
  vec3 L=normalize(sol+V);float ec1=pow(max(dot(normalize(vec3(n.x*2.6,1.,n.y*2.6)),L),0.),900.);c+=solC*ec1*3.*exp(-dist*.012);c+=solC*pow(max(dot(N,L),0.),520.)*5.+solC*pow(max(dot(N,L),0.),70.)*.22;
  float ec=0.;if(mer>.5){float on=sin(prof*9.-t*1.5+texture2D(nor,p*.06).x*5.);ec=smoothstep(.45,1.,on)*smoothstep(.62,.06,prof)*(.45+.55*texture2D(nor,p*.33+t*.02).y);ec=max(ec,smoothstep(.09,.0,prof)*.7);}
  else ec=smoothstep(.05,0.,prof)*.22;
  c=mix(c,vec3(1.)*(.55+.45*solC),clamp(ec,0.,1.));
  float al=smoothstep(0.,mix(.55,.35,mer),prof)*.62+.36*F+.14;al=max(al,ec);if(h>.06)al=0.;
  gl_FragColor=vec4(c,clamp(al,0.,.985));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`});
 Object.assign(m.uniforms,{tm:{value:tm},refl:{value:rt.texture},nor:{value:normales()},fd:{value:M.texFond},t:TEMPS,mer:{value:M.plan.mer?1:0},cF:{value:new T.Color(th.eauF)},cC:{value:new T.Color(th.eauC)},sol:{value:sol},solC:{value:solC},zone:{value:new T.Vector4(M.x0,M.z0,M.x1-M.x0,M.z1-M.z0)},ro:{value:RO}});
 const L=M.plan.mer?[1500,1500]:[M.x1-M.x0-2,M.z1-M.z0-2],g=new T.PlaneGeometry(...L,1,1);g.rotateX(-Math.PI/2);if(!M.plan.mer)g.translate((M.x0+M.x1)/2,0,(M.z0+M.z1)/2);const o=new T.Mesh(g,m);o.renderOrder=2;o.frustumCulled=false;
 const pl=new T.Plane(),q=new T.Vector4(),cp=new T.Vector4(),v=new T.Vector3(),cible=new T.Vector3(),N=new T.Vector3(0,1,0);let ri=0;
 return{o,rt,rond(x,z,f=.3){RO[ri].set(x,z,TEMPS.value,f);ri=(ri+1)%10},
  /* rend la scène vue dans le miroir de l'eau */
  reflet(ren,sc,c){c.getWorldPosition(v);const dir=cible.set(0,0,-1).applyQuaternion(c.quaternion);cam.position.set(v.x,-v.y,v.z);cam.up.set(0,1,0).applyQuaternion(c.quaternion);cam.up.y*=-1;cam.lookAt(v.x+dir.x,-v.y-dir.y,v.z+dir.z);
   cam.near=c.near;cam.far=c.far;cam.projectionMatrix.copy(c.projectionMatrix);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
   tm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
   pl.set(N,.03).applyMatrix4(cam.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=cam.projectionMatrix.elements;q.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(q));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;
   const au=ren.shadowMap.autoUpdate,vis=o.visible;o.visible=false;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(rt);ren.clear();ren.render(sc,cam);ren.setRenderTarget(null);ren.shadowMap.autoUpdate=au;o.visible=vis}}}

/* couleur du sol en un point : la même formule sert au terrain et aux brins d'herbe, qui se fondent donc parfaitement dedans */
const SOL_GL=`uniform sampler2D uZ;uniform vec4 uB;uniform vec3 r1,r2,f1,f2,g1,g2,sa,te;uniform vec2 uD;uniform float uSea;${BRUIT_GL}
vec4 zones(vec2 p){vec2 uv=(p-uB.xy)/uB.zw;return uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.?vec4(1.,1.,1.,.8):texture2D(uZ,uv);}
float relie(vec2 p,vec4 z){float sb=smoothstep(.52,.48,z.b);return mix(vn(p*vec2(19.,15.))*.012+vn(p*6.)*.02*smoothstep(.5,.56,z.g),(sin((dot(p,uD)*.8+dot(p,vec2(-uD.y,uD.x))*.35+vn(p*.16)*2.4)*19.)*.5+.5)*.016+vn(p*31.)*.007,sb);}
vec3 solCol(vec2 p,float y,float px,float pres,vec4 z){vec3 s=(z.rgb-.5)*8.;
   float n1=vn(p*.16),n2=vn(p*.9),n3=vn(p*vec2(23.,17.)),n4=vn(p*vec2(61.,53.)),n5=vn(p*.045+7.),eg=(n3-.5)*.16*pres,aa=px*.7+.015,gr=(n3*.6+n4*.4-.5);
   /* rough : touffes, trèfle, herbes sèches */
   vec3 c=mix(r1,r2,smoothstep(.2,.85,n1*.45+n2*.3+n5*.3));c=mix(c,c*vec3(1.18,1.08,.78),smoothstep(.62,.9,vn(p*.42+3.))*.4);c=mix(c,c*vec3(.74,.98,.86),smoothstep(.6,.85,vn(p*.55+31.))*.55);c*=1.+gr*(.85*pres+.1);c=mix(c,te,smoothstep(.72,.35,z.a)*.4);
   /* fairway tondu en bandes, avec une bordure un peu plus haute */
   vec2 q=vec2(dot(p,vec2(uD.x,uD.y)),dot(p,vec2(-uD.y,uD.x)));float w=px*.5+.05,b=smoothstep(-w,w,abs(fract(q.x/7.)-.5)*7.-1.75);
   vec3 cf=mix(f1,f2,b)*(1.+gr*.42*pres)*(.9+.2*(n1*.5+n5*.5));cf*=1.+.10*(vn(p*3.1)-.5);vec3 co=mix(c,f2,.55);
   float bo=smoothstep(aa,-aa,s.y-1.3+eg*2.),fa=smoothstep(aa,-aa,s.y+eg);c=mix(c,co,bo);c=mix(c,cf,fa);
   /* green en damier très fin */
   float w2=px*.5+.04,b1=smoothstep(-w2,w2,abs(fract(q.x/2.4)-.5)*2.4-.6),b2=smoothstep(-w2,w2,abs(fract(q.y/2.4)-.5)*2.4-.6);
   vec3 cg=mix(g1,g2,.5*b1+.5*b2)*(1.+gr*.18*pres)*(.95+.1*n1);float ga=px*.7+.015;c=mix(c,f2*1.02,smoothstep(ga,-ga,s.x-1.+eg*.7));c=mix(c,cg,smoothstep(ga,-ga,s.x+eg*.3));
   /* sable ratissé */
   vec3 cs=sa*(.95+.07*n2+gr*.16*pres);cs*=mix(.74,1.,smoothstep(.0,-.55,s.z));
   c=mix(c,c*.72,smoothstep(.35,.0,s.z)*step(0.,s.z));c=mix(c,cs,smoothstep(ga,-ga,s.z+eg*.5));
   /* bord de l'eau */
   float hh=y+(n2-.5)*.14+(n3-.5)*.05;vec3 cp=mix(te,sa,uSea);cp*=.86+.2*n2+gr*.25*pres;c=mix(c,cp,smoothstep(mix(.2,.62,uSea),mix(.1,.42,uSea),hh));c*=mix(1.,.66,smoothstep(.12,.0,y));c*=mix(1.,.5,smoothstep(0.,-1.4,y));
   return c*mix(.46,1.,z.a);}\n`;

/* ---------- le trou complet ---------- */
export function construire(ren,trou,th,opt={}){
 const r=hasard(trou.graine*977),P=plan(trou,th),M={plan:P,trou},sc=new T.Scene(),leger=!!opt.leger;M.scene=sc;
 const[gx,gd]=trou.green;let xa=-1e9,xb=-1e9,dm=0;for(const[x,d]of trou.ch.concat([[gx,gd]])){xa=Math.max(xa,-x);xb=Math.max(xb,x);dm=Math.max(dm,d)}
 const nx=Math.ceil((xa+xb+88)/CASE),nz=Math.ceil((dm+76)/CASE);M.x0=-xa-44;M.x1=M.x0+nx*CASE;M.z1=32;M.z0=M.z1-nz*CASE;
 /* bords du terrain de jeu : au-delà, c'est hors limites */
 M.dehors=(x,z)=>x<M.x0+7||x>M.x1-7||z<M.z0+7||z>M.z1-7;
 /* grille fine au milieu, qui s'écarte de plus en plus loin */
 const bord=[1.2,2,3.2,5,8,13,20,32,50,75,110,150],axe=(a,n)=>{const L=[];let s=0;const g=bord.map(b=>s+=b);for(let i=g.length-1;i>=0;i--)L.push(a-g[i]);for(let i=0;i<=n;i++)L.push(a+i*CASE);g.forEach(b=>L.push(a+n*CASE+b));return L},X=axe(M.x0,nx),Z=axe(M.z0,nz),B=bord.length,W=X.length,D=Z.length;
 const hs=new Float32Array(W*D),pos=new Float32Array(W*D*3),nor=new Float32Array(W*D*3),idx=new Uint32Array((W-1)*(D-1)*6);
 for(let j=0,k=0;j<D;j++)for(let i=0;i<W;i++,k++){const h=hs[k]=P.H(X[i],Z[j]);pos[k*3]=X[i];pos[k*3+1]=h;pos[k*3+2]=Z[j]}
 for(let j=0,k=0;j<D;j++)for(let i=0;i<W;i++,k++){const a=Math.max(0,i-1),b=Math.min(W-1,i+1),c=Math.max(0,j-1),d=Math.min(D-1,j+1),u=-(hs[j*W+b]-hs[j*W+a])/(X[b]-X[a]),v=-(hs[d*W+i]-hs[c*W+i])/(Z[d]-Z[c]),l=Math.hypot(u,1,v);nor[k*3]=u/l;nor[k*3+1]=1/l;nor[k*3+2]=v/l}
 for(let j=0,q=0;j<D-1;j++)for(let i=0;i<W-1;i++){const a=j*W+i;idx[q++]=a;idx[q++]=a+W;idx[q++]=a+1;idx[q++]=a+1;idx[q++]=a+W;idx[q++]=a+W+1}
 M.haut=(x,z)=>{const u=clamp((x-M.x0)/CASE,0,nx-.001),v=clamp((z-M.z0)/CASE,0,nz-.001),i=u|0,j=v|0,a=u-i,b=v-j,k=(j+B)*W+i+B,h1=hs[k+1],h2=hs[k+W];return a+b<1?hs[k]+(h1-hs[k])*a+(h2-hs[k])*b:hs[k+W+1]+(h2-hs[k+W+1])*(1-a)+(h1-hs[k+W+1])*(1-b)};
 M.pente=(x,z,o)=>{const e=.55;o.x=(M.haut(x+e,z)-M.haut(x-e,z))/(2*e);o.z=(M.haut(x,z+e)-M.haut(x,z-e))/(2*e);return o};
 M.sol=(x,z)=>{const d=-z;if(M.haut(x,z)<-.02)return"eau";if(P.sG(x,d)<0)return"green";if(P.sB(x,d)<0)return"bunker";if(P.sT(x,d)<0)return"depart";return P.sF(x,d)<0?"fairway":M.haut(x,z)<.24?"plage":"rough"};

 /* arbres : on les place d'abord, pour dessiner leur ombre douce au sol */
 const arbres=[],pas=4.3;M.arbres=arbres;
 for(let z=M.z1+70;z>M.z0-85;z-=pas)for(let x=M.x0-75;x<M.x1+75;x+=pas){const ax=x+(r()-.5)*3.4,az=z+(r()-.5)*3.4,d=-az,tir=r(),sp=P.sP(ax,d),gr=P.sG(ax,d);if(sp<5.5||gr<9||P.sT(ax,d)<6||P.sL(ax,d)<2.2||P.sB(ax,d)<2.5)continue;if(az>0&&Math.abs(ax)<9&&az<22)continue;
  const h=P.H(ax,az);if(h<.5)continue;const den=trou.foret*(.25+1.25*doux(.3,.62,bruit(ax/19+trou.graine,d/19)))*doux(5,17,sp)*.62;if(tir>den)continue;
  const loin=ax<M.x0-4||ax>M.x1+4||az<M.z0-4||az>M.z1+4||sp>30;arbres.push({x:ax,z:az,y:h-.12,s:.72+r()*.62,a:r()*TAU,k:Math.floor(bruit(ax/13+5,d/13+trou.graine)*1.6*th.arbres.length+r()*1.2)%th.arbres.length,loin,c:th.teintes[Math.floor(r()*th.teintes.length)]})}

 /* carte des zones : distances au green, fairway et bunker + ombre des arbres */
 const px=.5,tw=Math.round((M.x1-M.x0)/px),td=Math.round((M.z1-M.z0)/px),Q=new Uint8Array(tw*td*4),F=new Uint8Array(tw*td*4),om=new Float32Array(tw*td);
 for(const a of arbres){const R=(a.s*3.4)/px,cx=(a.x-M.x0)/px,cz=(a.z-M.z0)/px;for(let j=Math.max(0,cz-R|0);j<Math.min(td,cz+R);j++)for(let i=Math.max(0,cx-R|0);i<Math.min(tw,cx+R);i++){const q=Math.hypot(i-cx,j-cz)/R;if(q<1)om[j*tw+i]=1-(1-om[j*tw+i])*(1-.62*(1-q*q))}}
 const enc=v=>clamp(v/8+.5)*255;for(let j=0,k=0;j<td;j++)for(let i=0;i<tw;i++,k++){const x=M.x0+(i+.5)*px,d=-(M.z0+(j+.5)*px);Q[k*4]=enc(P.sG(x,d));Q[k*4+1]=enc(Math.min(P.sF(x,d),P.sT(x,d)));Q[k*4+2]=enc(P.sB(x,d));Q[k*4+3]=(1-om[k])*255;F[k*4]=clamp((M.haut(x,-d)+3)/4)*255;F[k*4+3]=255}
 const dt=(a)=>{const t=new T.DataTexture(a,tw,td);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t};const texZ=dt(Q);M.texFond=dt(F);M.zones={Q,tw,td,px};

 /* lumière */
 const sol=new T.Vector3(...th.soleil).normalize(),solC=new T.Color(th.solC);const astre=new T.Vector3(...(th.astre||th.soleil)).normalize();M.soleil=astre;sc.fog=new T.Fog(th.brume,...th.brumeD);
 const di=new T.DirectionalLight(solC,th.solI);di.castShadow=true;const S=leger?1024:2048;di.shadow.mapSize.set(S,S);Object.assign(di.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:190});di.shadow.bias=-.0006;di.shadow.normalBias=.06;di.shadow.radius=2.5;sc.add(di,di.target);
 const hem=new T.HemisphereLight(th.cielH,th.cielB,th.cielI);sc.add(hem);{const f=new T.DirectionalLight(th.cielH,th.appoint??.9);f.position.set(-sol.x*.6,.75,.8);sc.add(f)}
 M.ombres=p=>{const g=60/S*8;const x=Math.round(p.x/g)*g,z=Math.round(p.z/g)*g;di.target.position.set(x,1,z);di.position.set(x,1,z).addScaledVector(sol,95)};
 if(opt.ciel){sc.add(cielImage(opt.ciel,new T.Vector3(...th.astre).normalize(),th.solC));sc.fog.color.multiplyScalar(CLARTE)}else sc.add(ciel(ren,th,sol,trou.graine),monts(th,trou.graine));

 /* sol */
 const gT=new T.BufferGeometry();gT.setAttribute("position",new T.BufferAttribute(pos,3));gT.setAttribute("normal",new T.BufferAttribute(nor,3));gT.setIndex(new T.BufferAttribute(idx,1));
 const col=c=>({value:new T.Color(c)}),mT=new T.MeshLambertMaterial({color:"#fff"}),dir=Math.atan2(gx,gd);
 const UN={uZ:{value:texZ},uB:{value:new T.Vector4(M.x0,M.z0,M.x1-M.x0,M.z1-M.z0)},r1:col(th.rough[0]),r2:col(th.rough[1]),f1:col(th.fairway[0]),f2:col(th.fairway[1]),g1:col(th.green[0]),g2:col(th.green[1]),sa:col(th.sable),te:col(th.terre),uD:{value:new T.Vector2(Math.cos(dir),Math.sin(dir))},uSea:{value:P.mer?1:0}};
 mT.onBeforeCompile=s=>{Object.assign(s.uniforms,UN);
  s.vertexShader="varying vec3 vW;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvW=position;");
  s.fragmentShader="varying vec3 vW;\n"+SOL_GL+s.fragmentShader.replace("#include <color_fragment>",`{float px=max(length(dFdx(vW.xz)),length(dFdy(vW.xz)))+.0005,pr=exp(-length(cameraPosition-vW)*.055);vec4 z=zones(vW.xz);diffuseColor.rgb=solCol(vW.xz,vW.y,px,pr,z);}`)
   .replace("#include <normal_fragment_maps>",`{float pr=exp(-length(cameraPosition-vW)*.11);vec4 z=zones(vW.xz);float a=relie(vW.xz,z),b=relie(vW.xz+vec2(.05,0.),z),c=relie(vW.xz+vec2(0.,.05),z);normal=normalize(normal+mat3(viewMatrix)*vec3(a-b,0.,a-c)*pr*6.);}`)};
 const ter=new T.Mesh(gT,mT);ter.receiveShadow=true;ter.frustumCulled=false;sc.add(ter);

 /* tapis d'herbe : des milliers de brins qui suivent la caméra et prennent la hauteur et la couleur du sol */
 {const hf=new Float32Array((nx+1)*(nz+1));for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)hf[j*(nx+1)+i]=hs[(j+B)*W+i+B];const tH=new T.DataTexture(hf,nx+1,nz+1,T.RedFormat,T.FloatType);tH.needsUpdate=true;M.texH=tH;
  const n=leger?6500:19000,cote=leger?14:19,P0=[],O0=[],N0=[],F0=[];for(let i=0;i<n;i++){const ox=r()*cote,oz=r()*cote;for(let b=0;b<5;b++){const a=r()*TAU,q=Math.sqrt(r())*.115,x=Math.cos(a)*q,z=Math.sin(a)*q,k=r()*TAU,cx=Math.cos(k)*.0052,cz=Math.sin(k)*.0052,H=.65+r()*.6,lx=(r()-.5)*.75,lz=(r()-.5)*.75,L=[[x-cx,0,z-cz,0],[x+cx,0,z+cz,0],[x+lx*.13+cx*.8,H*.55,z+lz*.13+cz*.8,.55],[x+lx*.13-cx*.8,H*.55,z+lz*.13-cz*.8,.55],[x+lx*.36,H,z+lz*.36,1]];for(const e of[0,1,2,0,2,3,3,2,4]){const v=L[e];P0.push(v[0],v[1],v[2]);O0.push(ox,oz);F0.push(v[3]);N0.push(0,1,0)}}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P0,3));g.setAttribute("normal",new T.Float32BufferAttribute(N0,3));g.setAttribute("aO",new T.Float32BufferAttribute(O0,2));g.setAttribute("aF",new T.Float32BufferAttribute(F0,1));
  const uC={value:new T.Vector2()},m=new T.MeshLambertMaterial({side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,UN,{uC,uH:{value:tH},uT:TEMPS});
   s.vertexShader=`attribute vec2 aO;attribute float aF;centroid varying vec3 vCo;uniform vec2 uC;uniform highp sampler2D uH;uniform float uT;\n${SOL_GL}
   float ht(vec2 p){vec2 q=clamp((p-uB.xy)/${CASE.toFixed(3)},vec2(0.),vec2(${nx-.01},${nz-.01}));ivec2 i=ivec2(q);vec2 f=q-vec2(i);float b=texelFetch(uH,i+ivec2(1,0),0).r,c=texelFetch(uH,i+ivec2(0,1),0).r;if(f.x+f.y<1.){float a=texelFetch(uH,i,0).r;return a+(b-a)*f.x+(c-a)*f.y;}float d=texelFetch(uH,i+ivec2(1,1),0).r;return d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}\n`+s.vertexShader.replace("#include <begin_vertex>",`
   vec2 w=aO+${cote.toFixed(1)}*floor((uC-aO)/${cote.toFixed(1)}+.5);vec4 z=zones(w);vec3 s=(z.rgb-.5)*8.;float y0=ht(w),v=vn(w*1.7),v2=vn(w*.6+9.);
   float h=mix(.055,.10+.13*v+.10*v2,smoothstep(.0,1.7,s.y));h=mix(.030,h,smoothstep(-.12,.08,s.y));h=mix(.013,h,smoothstep(-.05,.25,s.x));h*=smoothstep(-.02,.3,s.z)*smoothstep(${P.mer?".5,.72":".2,.38"},y0);
   float dc=distance(w,cameraPosition.xz);h*=1.-smoothstep(${(cote*.34).toFixed(2)},${(cote*.5).toFixed(2)},length(w-uC));float la=smoothstep(.0,.02,h);
   vec3 transformed=vec3(position.x*(1.+smoothstep(.05,.2,h)*.5),0.,position.z*(1.+smoothstep(.05,.2,h)*.5));transformed*=mix(1.,1.+dc*.05,aF<.9?1.:0.);
   transformed.y=position.y*h-.004;float ve=(sin(uT*1.7+w.x*.7+w.y*.4)+.5*sin(uT*3.1+w.x*1.9))*aF*aF*h*.22;transformed.xz=transformed.xz*la+w+vec2(ve,ve*.6);transformed.y+=y0;
   vec3 co=solCol(w,max(y0,.75),.02,.85,z);vCo=co*mix(.72,1.34,aF)*(.93+.14*fract(aO.x*7.3));vCo=mix(vCo,vCo*vec3(1.14,1.08,.85),aF*smoothstep(.09,.25,h)*step(.62,fract(aO.y*5.7)));`);
   s.fragmentShader="centroid varying vec3 vCo;\n"+s.fragmentShader.replace("#include <color_fragment>","diffuseColor.rgb=clamp(vCo,.015,1.);").replace("#include <normal_fragment_begin>","vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;")};
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;sc.add(o);M.tapis=o;const di=new T.Vector3();M.suivre=c=>{c.getWorldDirection(di);const l=Math.hypot(di.x,di.z)||1,k=cote*.36;uC.value.set(c.position.x+di.x/l*k,c.position.z+di.z/l*k)}}

 /* forêt */
 const O=new T.Object3D(),cc=new T.Color(),vifs={},tF={rond:tex(feuillage(r,true)),er:tex(feuillage(r,false)),sa:tex(imgSapin(r))},ecorce=tex(imgEcorce(r),1),blanche=tex(imgBouleau(r),1);
 const poser=(g,m,L,f,ombre,teinte)=>{if(!L.length)return null;const I=new T.InstancedMesh(g,m,L.length);L.forEach((a,i)=>{f(a);O.updateMatrix();I.setMatrixAt(i,O.matrix);if(teinte)I.setColorAt(i,cc.set(teinte(a)).multiplyScalar(.9+.2*((i*7919%97)/97)))});I.castShadow=!!ombre;I.receiveShadow=ombre==1;I.computeBoundingSphere();sc.add(I);return I};
 const mTr=new T.MeshLambertMaterial({vertexColors:true,map:leger?null:blanche}),mEc=new T.MeshStandardMaterial({vertexColors:true,map:ecorce,bumpMap:ecorce,bumpScale:3.2,roughness:.95}),mF={};ecorce.repeat.set(leger?3:2,2);
 const mf=k=>mF[k]||(mF[k]=plante(new T.MeshLambertMaterial({map:tF[k],vertexColors:true,alphaTest:.42,side:T.DoubleSide,alphaToCoverage:true}),{fond:1,plein:1,bal:"(.02+position.y*.009)"}));
 th.arbres.forEach((k,i)=>{if(th.arbres.indexOf(k)!=i)return;const e=espece(k,r,leger?1:1.75),L=arbres.filter(a=>th.arbres[a.k]==k),f=a=>{O.position.set(a.x,a.y,a.z);O.rotation.set(0,a.a,0);O.scale.set(a.s,a.s*(.92+.16*((a.a*10)%1)),a.s)},m=mf(k=="sapin"?"sa":k=="erable"?"er":"rond"),tc=a=>k=="sapin"?"#3f6a3a":k=="bouleau"?(th.oyats?"#7ea044":trou.graine>45&&trou.graine<90?"#e2bb3a":"#8fb84a"):a.c;
  for(const a of L){a.cr=e.cr*a.s;a.cy=a.y+e.cy*a.s;a.tr=e.tr*a.s;a.th=a.y+e.cy*a.s;a.pin=k=="sapin"}
  const pr=L.filter(a=>!a.loin),lo=L.filter(a=>a.loin);poser(e.t,k=='bouleau'?mTr:mEc,pr,f,1);poser(e.p,m,pr,f,2,tc);poser(e.l,m,lo,f,0,tc);poser(new T.CylinderGeometry(e.tr*.5,e.tr*1.1,e.cy,5,1,true).translate(0,e.cy/2,0),new T.MeshLambertMaterial({color:k=='bouleau'?'#d9d5cc':'#5f4a39'}),lo,f,0)});
 M.collisions=arbres.filter(a=>!a.loin);

 /* sous-bois : buissons, et feuilles mortes en automne */
 const zo=(x,z)=>{const i=clamp(Math.floor((x-M.x0)/px),0,tw-1),j=clamp(Math.floor((z-M.z0)/px),0,td-1);return Q[(j*tw+i)*4+3]/255};
 {const L=[];for(let i=0;i<6000&&L.length<(leger?110:300);i++){const x=lerp(M.x0-8,M.x1+8,r()),z=lerp(M.z0-8,M.z1+12,r()),d=-z,s=P.sP(x,d);if(s<4.2||P.sG(x,d)<6||P.sT(x,d)<4.5||P.sL(x,d)<1||P.sB(x,d)<1.6||r()>(zo(x,z)<.8?1:.10)*(th.oyats?.35:1)||z>0&&Math.abs(x)<8)continue;const h=P.H(x,z);if(h<.45)continue;L.push({x,z,y:h-.08,s:.55+r()*.75,a:r()*TAU,c:th.arbres.includes("erable")?["#8d9440","#b8772c","#a34a2a","#6f8a3c"][Math.floor(r()*4)]:["#6d9a45","#5d8b42","#86a84c","#7c9a3e"][Math.floor(r()*4)]})}
  const g=houppe0(r,[[0,.5,0,.72],[.62,.38,.2,.5],[-.55,.36,-.25,.54],[.05,.34,.6,.46]],leger?40:78,.62);poser(g,mf("rond"),L,a=>{O.position.set(a.x,a.y,a.z);O.rotation.set(0,a.a,0);O.scale.set(a.s*1.15,a.s,a.s*1.15)},2,a=>a.c);M.buissons=L}

 /* cailloux, herbes hautes, fleurs, roseaux, nénuphars */
 const semis=(n,ok)=>{const L=[];for(let i=0;i<n*6&&L.length<n;i++){const x=lerp(M.x0+4,M.x1-4,r()),z=lerp(M.z0+4,M.z1-3,r());if(ok(x,-z,M.haut(x,z)))L.push({x,z,y:M.haut(x,z),a:r()*TAU,s:.7+r()*.6,q:r()})}return L};
 const met=a=>{O.position.set(a.x,a.y-.02,a.z);O.rotation.set(0,a.a,0);O.scale.setScalar(a.s)};
 const mG=plante(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),{bal:"position.y*position.y*.22"}),nT=leger?8000:17000;
 /* l'herbe est rangée par carrés : on ne dessine que ceux qui sont près de la caméra */
 const cases=new Map(),C=16;M.herbes=[];for(const a of semis(nT,(x,d,h)=>{const s=P.sF(x,d);return h>.3&&s>1.4&&s<24&&P.sG(x,d)>1.8&&P.sB(x,d)>.35&&P.sT(x,d)>.7&&bruit(x/2.3,d/2.3)+doux(1.4,7,s)*.35>.5})){const k=Math.floor(a.x/C)+","+Math.floor(a.z/C);(cases.get(k)||cases.set(k,[]).get(k)).push(a)}
 const oy=th.oyats,gH=brins(r,oy?9:8,oy?.5:.3,oy?.012:.013,oy?.13:.17,th.rough[0],new T.Color(th.rough[1]).lerp(new T.Color(oy?"#d8cc8a":"#b9cf62"),.42));
 for(const L of cases.values()){const I=poser(gH,mG,L,a=>{met(a);const s=.65+.6*doux(1.5,6,P.sF(a.x,-a.z));O.scale.set(a.s,a.s*s,a.s)},0,a=>a.q<.5?"#ffffff":"#e6efc2");I.receiveShadow=true;M.herbes.push(I)}
 const mFl=plante(new T.MeshLambertMaterial({map:tex(imgFleur(r)),alphaTest:.5,side:T.DoubleSide}),{bal:".02"}),pf=new T.PlaneGeometry(.17,.17);pf.rotateX(-1.05);pf.translate(0,.3,0);{const n=pf.attributes.normal;for(let i=0;i<4;i++)n.setXYZ(i,0,1,0)}
 M.fleurs=semis(leger?600:2400,(x,d,h)=>h>.4&&P.sF(x,d)>2.4&&P.sG(x,d)>3&&P.sB(x,d)>.6&&bruit(x/6+9,d/6)>.62);
 poser(pf,mFl,M.fleurs,a=>{met(a);O.rotation.y=(a.a-Math.PI)*.35;O.scale.setScalar(a.s*.78)},0,a=>th.fleurs[Math.floor(bruit(a.x/7,a.z/7+4)*1.5*th.fleurs.length)%th.fleurs.length]);
 if(th.arbres.includes("erable")){const L=semis(leger?900:3200,(x,d,h)=>h>.3&&P.sB(x,d)>.1&&P.sG(x,d)>.6&&(zo(x,-d)<.72||bruit(x*3,d*3)>.86)),q=new T.PlaneGeometry(.15,.15);q.rotateX(-Math.PI/2);const im=toile(64,64,x=>{x.translate(32,32);x.fillStyle="#fff";x.beginPath();for(let k=0;k<10;k++){const a=k/10*TAU,m=k%2?13:30;x.lineTo(Math.cos(a)*m,Math.sin(a)*m)}x.fill();x.strokeStyle="#0003";x.lineWidth=2;x.beginPath();x.moveTo(-26,0);x.lineTo(28,0);x.stroke()});
  poser(q,new T.MeshLambertMaterial({map:tex(im),alphaTest:.5,side:T.DoubleSide}),L,a=>{const p=M.pente(a.x,a.z,{});O.position.set(a.x,a.y+.03+a.q*.03,a.z);O.rotation.set(Math.atan(p.z)*-1+(a.q-.5)*.5,a.a,Math.atan(p.x)+(a.s-1)*.5);O.scale.setScalar(a.s)},0,a=>th.teintes[Math.floor(a.q*th.teintes.length)%th.teintes.length])}
 const caillou=new T.IcosahedronGeometry(1,2);{const p=caillou.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.72+.5*bruit(x*1.4+5+z,y*1.4+9);p.setXYZ(i,x*k,y*k*.7,z*k)}caillou.computeVertexNormals()}
 poser(caillou,new T.MeshLambertMaterial({color:oy?"#a8937c":"#8f8d84"}),semis(oy?70:46,(x,d,h)=>h>-.35&&h<.35&&P.sF(x,d)>3&&P.sL(x,d)<3),a=>{met(a);const s=.12+a.q*a.q*.62;O.scale.set(s*1.2,s,s)},1,()=>"#ffffff");
 if(th.roseaux){const R=semis(Math.round(520*th.roseaux),(x,d,h)=>h>-.42&&h<.2&&P.sG(x,d)>7&&P.sP(x,d)>1&&bruit(x/5,d/5+trou.graine)>.5);const gR=fuse([[brins(r,9,1.5,.02,.2,"#4d6a26","#a3b957"),"#fff"]]);gR.setAttribute("color",brins(hasard(3),9,1.5,.02,.2,"#46622a","#a9bd5e").attributes.color);poser(gR,mG,R,a=>{met(a);O.position.y=a.y-.05},0);
  const mass=fuse([[new T.CylinderGeometry(.008,.01,1.5,5),"#7d8f45",mat(0,.75,0)],[new T.CapsuleGeometry(.032,.17,3,8),"#6a3f20",mat(0,1.45,0)],[new T.CylinderGeometry(.003,.006,.16,4),"#c9b46a",mat(0,1.63,0)]]);poser(mass,plante(new T.MeshLambertMaterial({vertexColors:true}),{bal:"position.y*position.y*.05"}),R.filter(a=>a.q<.42),a=>{met(a);O.position.x+=.12;O.position.y=a.y-.05},0);M.roseaux=R}
 if(th.nenuphars){const feu=new T.CircleGeometry(.3,18,.25,TAU-.5);feu.rotateX(-Math.PI/2);const L=semis(Math.round(210*th.nenuphars),(x,d,h)=>h<-.3&&h>-1.5&&bruit(x/4.5+2,d/4.5+trou.graine)>.58);const n=poser(feu,new T.MeshLambertMaterial({color:"#fff",side:T.DoubleSide}),L,a=>{O.position.set(a.x,.022+a.q*.012,a.z);O.rotation.set(0,a.a,0);O.scale.setScalar(a.s)},0,a=>a.q<.6?"#5f9a3a":"#79ab45");if(n)n.renderOrder=3;M.nenuphars=L;
  const pe=[];for(let k=0;k<3;k++)for(let i=0;i<8;i++){const a=(i+k*.5)/8*TAU,in_=.5+k*.35;pe.push([new T.SphereGeometry(1,7,5),k?"#ffd9ea":"#f7a9cb",new T.Matrix4().multiplyMatrices(mat(0,.03,0,1,1,1,0,a,0),mat(.085-k*.024,.035+k*.012,0,.075,.014,.032,0,0,in_))])}pe.push([new T.SphereGeometry(.025,8,6),"#ffcf3a",mat(0,.075,0)]);
  const f=poser(fuse(pe),new T.MeshLambertMaterial({vertexColors:true}),L.filter(a=>a.q<.2),a=>{O.position.set(a.x,.03,a.z);O.rotation.set(0,a.a,0);O.scale.setScalar(a.s*1.25)},0);if(f)f.renderOrder=3}

 /* poussières dorées dans la lumière (et feuilles qui tombent en automne) */
 {const n=leger?60:150,C=26,p=new Float32Array(n*3),k=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=r()*C;p[i*3+1]=r()*9;p[i*3+2]=r()*C;k[i]=r()}const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("k",new T.BufferAttribute(k,1));const au=th.arbres.includes("erable")?1:0;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:TEMPS,c1:{value:new T.Color(th.solC).multiplyScalar(1.5)},c2:{value:new T.Color(th.teintes[0])},c3:{value:new T.Color(th.teintes[2])},au:{value:au},px:{value:ren.getPixelRatio()}},
  vertexShader:`attribute float k;uniform float uT,au,px;varying float f;varying float q;void main(){f=k<.45*au?1.:0.;vec3 o=position;o.y=mod(o.y-uT*(f>.5?.8:.06)*(.6+k),9.);o.x+=uT*.35+sin(uT*(.6+k)+k*40.)*(f>.5?.7:.4);o.z+=cos(uT*(.5+k)+k*70.)*.5;vec3 c=cameraPosition;o.x=c.x+mod(o.x-c.x,26.)-13.;o.z=c.z+mod(o.z-c.z,26.)-13.;o.y+=c.y-3.;vec4 v=viewMatrix*vec4(o,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(f>.5?95.*(.55+.45*abs(sin(uT*3.+k*50.))):16.+16.*k)/max(1.,-v.z);q=smoothstep(1.5,3.5,-v.z)*smoothstep(15.,9.,-v.z)*(f>.5?1.:.35+.35*sin(uT*2.+k*90.));}`,
  fragmentShader:`uniform vec3 c1,c2,c3;varying float f;varying float q;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(f>.5){float a=atan(p.y,p.x);if(r>.62+.36*cos(a*5.))discard;gl_FragColor=vec4(mix(c2,c3,fract(f*7.3+q)),q);}else gl_FragColor=vec4(c1,smoothstep(1.,0.,r)*q*.8);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=4;sc.add(o);M.pous=o}

 /* trou, drapeau, départ et petits objets */
 M.coupe=new T.Vector3(gx,M.haut(gx,-gd),-gd);M.rayon=.27;M.drapeau=objets(M,trou,sc,sol,opt.num,{fuse,mat,tex,toile,TEMPS});

 M.eau=trou.eau.length||P.mer?eau(M,th,astre,solC,leger?384:768):null;if(M.eau)sc.add(M.eau.o);
 const v3=new T.Vector3();
 M.avant=(cam,t)=>{TEMPS.value=t;M.suivre(cam);for(const h of M.herbes){const b=h.boundingSphere;h.visible=v3.copy(b.center).sub(cam.position).length()-b.radius<(leger?26:40)}};
 M.rendreReflet=cam=>{if(!M.eau)return;const s=M.herbes.map(h=>h.visible);M.tapis.visible=M.pous.visible=false;M.herbes.forEach(h=>h.visible=false);M.eau.reflet(ren,sc,cam);M.herbes.forEach((h,i)=>h.visible=s[i]);M.tapis.visible=M.pous.visible=true};
 M.jeter=()=>{sc.traverse(o=>{if(o.geometry)o.geometry.dispose();const m=o.material;if(m){for(const k in m)if(m[k]&&m[k].isTexture)m[k].dispose();if(m.uniforms)for(const k in m.uniforms){const u=m.uniforms[k].value;if(u&&u.isTexture)u.dispose()}m.dispose()}if(o.isInstancedMesh)o.dispose();if(o.shadow&&o.shadow.map)o.shadow.map.dispose()});texZ.dispose();blanche.dispose();M.texH.dispose();ecorce.dispose();if(M.eau)M.eau.rt.dispose()};
 return M}
/* aussi utilisés par le jeu de karts (dossier kart/) */
export{ciel,monts,espece,plante,brins,imgFeuilles,imgSapin,tex,toile,geo};
