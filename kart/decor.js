/* Foot Kart : construction d'un circuit en 3D (route, terrain, tribunes, mer, neige, arbres…). */
import * as T from "../golf/three.min.js";
import{fuse,mat,hasard,bruit,doux,TEMPS,ciel,monts,espece,plante,brins,imgFeuilles,imgSapin,tex,toile,geo}from"../golf/monde.js?v=3";
import{piste,MARGE,TREMPLIN}from"./piste.js?v=5";
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;
const Lam=o=>new T.MeshLambertMaterial(o),VC=()=>Lam({vertexColors:true}),Bas=o=>new T.MeshBasicMaterial({toneMapped:false,...o});
const S=(x,y,z,a,b,c,col,rx=0,ry=0,rz=0,n=10)=>[new T.SphereGeometry(1,n,Math.round(n*.7)),col,mat(x,y,z,a,b,c,rx,ry,rz)];
const B=(x,y,z,a,b,c,col,rx=0,ry=0,rz=0)=>[new T.BoxGeometry(1,1,1),col,mat(x,y,z,a,b,c,rx,ry,rz)];
const Cy=(x,y,z,r1,r2,h,col,rx=0,ry=0,rz=0,n=10)=>[new T.CylinderGeometry(r1,r2,h,n),col,mat(x,y,z,1,1,1,rx,ry,rz)];
const Co=(x,y,z,r,h,col,rx=0,ry=0,rz=0,n=12)=>[new T.ConeGeometry(r,h,n),col,mat(x,y,z,1,1,1,rx,ry,rz)];
const POL="'Barlow Condensed','Arial Narrow',Arial,sans-serif";

/* ---------- petits personnages qui traversent la piste ou regardent la course (ils regardent vers +z) ---------- */
export const pingouin=()=>fuse([S(0,.62,0,.42,.6,.38,"#1d2333"),S(0,.55,.1,.34,.5,.32,"#ffffff"),S(0,1.28,.02,.3,.29,.29,"#1d2333"),S(.1,1.26,.17,.15,.17,.14,"#ffffff"),S(-.1,1.26,.17,.15,.17,.14,"#ffffff"),Co(0,1.21,.36,.08,.22,"#ff9d2e",1.57),S(.11,1.32,.285,.04,.05,.03,"#101010"),S(-.11,1.32,.285,.04,.05,.03,"#101010"),S(.44,.68,0,.08,.36,.18,"#1d2333",0,0,.35),S(-.44,.68,0,.08,.36,.18,"#1d2333",0,0,-.35),S(.16,.06,.14,.15,.06,.22,"#ff9d2e"),S(-.16,.06,.14,.15,.06,.22,"#ff9d2e"),[new T.TorusGeometry(.27,.08,8,18),"#e23b32",mat(0,1.03,.02,1,1,.9,1.57)],B(.16,.86,.3,.13,.34,.07,"#e23b32",-.15)]);
export const crabe=()=>fuse([S(0,.5,0,.75,.42,.52,"#e8502e"),S(0,.42,.12,.6,.3,.42,"#ff8b5c"),...[-1,1].flatMap(s=>[Cy(s*.22,.95,.25,.05,.05,.35,"#e8502e"),S(s*.22,1.15,.27,.13,.14,.13,"#ffffff"),S(s*.22,1.17,.37,.06,.07,.05,"#101010"),S(s*.95,.75,.3,.16,.16,.16,"#e8502e"),S(s*1.12,1.05,.4,.3,.26,.2,"#e8502e",0,0,s*.4),S(s*1.2,1.3,.4,.13,.22,.14,"#ff8b5c",0,0,-s*.4),...[0,1,2].map(i=>Cy(s*.8,.26,-.3+i*.25,.05,.03,.62,"#c23c1e",0,0,s*.9))])]);

/* ---------- textures dessinées ---------- */
function texRoute(col,r,genre){const t=tex(toile(1024,2048,(x,w,h)=>{x.fillStyle=new T.Color(col).getStyle();x.fillRect(0,0,w,h);
  if(genre=="planches"){const n=32,H=h/n;for(let i=0;i<n;i++){const l=.8+r()*.32,y=i*H;x.fillStyle=`rgb(${176*l|0},${124*l|0},${78*l|0})`;x.fillRect(0,y,w,H);for(let k=0;k<34;k++){x.fillStyle=`rgba(${r()<.6?"62,34,16":"235,190,140"},${.05+r()*.14})`;x.fillRect(r()*w,y+6+r()*(H-10),60+r()*420,.8+r()*1.8)}if(r()<.6){const a=r()*w,b=y+H/2;x.strokeStyle="#5a351c90";for(let q=2;q<13;q+=3){x.lineWidth=1.4;x.beginPath();x.ellipse(a,b,q*2.4,q,0,0,TAU);x.stroke()}}x.fillStyle="#ffffff24";x.fillRect(0,y+5,w,2);x.fillStyle="#3d2412";x.fillRect(0,y,w,5);for(const q of[46,w*.35,w*.65,w-50])for(const v of[.3,.72]){x.fillStyle="#2b2a2c";x.beginPath();x.arc(q,y+H*v,4.2,0,TAU);x.fill();x.fillStyle="#b9bcc4";x.beginPath();x.arc(q-1,y+H*v-1,1.5,0,TAU);x.fill()}}return}
  if(genre=="glace"){const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,"#97d2f2");g.addColorStop(.5,"#cdeefd");g.addColorStop(1,"#97d2f2");x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<70;i++){const a=r()*w,b=r()*h,q=60+r()*160,g2=x.createRadialGradient(a,b,0,a,b,q);g2.addColorStop(0,"#ffffff50");g2.addColorStop(1,"#fff0");x.fillStyle=g2;x.fillRect(a-q,b-q,q*2,q*2)}for(let i=0;i<120;i++){x.strokeStyle=r()<.5?"#ffffffc0":"#5fa9d880";x.lineWidth=.8+r()*2.4;let a=r()*w,b=r()*h;x.beginPath();x.moveTo(a,b);for(let k=0;k<6;k++)x.lineTo(a+=(r()-.5)*150,b+=(r()-.5)*170);x.stroke()}return}
  /* bitume : plaques réparées, traces de pneus, fissures bouchées au goudron */
  for(let i=0;i<9;i++){const l=r()<.5?255:0;x.fillStyle=`rgba(${l},${l},${l},.05)`;x.fillRect(r()*w*.8,r()*h*.9,120+r()*330,90+r()*280)}
  for(const[c,la,al]of[[.3,120,.17],[.42,90,.13],[.6,100,.13],[.72,120,.17]]){const g=x.createLinearGradient(c*w-la,0,c*w+la,0);g.addColorStop(0,"#0000");g.addColorStop(.5,`rgba(8,8,12,${al})`);g.addColorStop(1,"#0000");x.fillStyle=g;x.fillRect(c*w-la,0,la*2,h)}
  for(let i=0;i<9;i++){const y=r()*h*.7,a=(.2+r()*.6)*w,l=250+r()*500,c=(r()-.5)*170;for(const q of[0,92]){const g=x.createLinearGradient(0,y,0,y+l),n=.1+r()*.16;g.addColorStop(0,"rgba(10,10,14,0)");g.addColorStop(.35,`rgba(10,10,14,${n})`);g.addColorStop(.7,`rgba(10,10,14,${n})`);g.addColorStop(1,"rgba(10,10,14,0)");x.strokeStyle=g;x.lineWidth=15;x.beginPath();x.moveTo(a+q,y);x.quadraticCurveTo(a+q+c*.2,y+l*.5,a+q+c,y+l);x.stroke()}}
  x.strokeStyle="#14151b9c";for(let i=0;i<7;i++){x.lineWidth=2.5+r()*3;let a=r()*w,b=r()*h;x.beginPath();x.moveTo(a,b);for(let k=0;k<7;k++)x.lineTo(a+=(r()-.5)*70,b+=(r()-.3)*90);x.stroke()}
  x.fillStyle="#f6f6f2";x.fillRect(34,0,27,h);x.fillRect(w-61,0,27,h);x.fillStyle="#f6f6f2c8";for(const y of[0,.5])x.fillRect(w/2-10,y*h,20,h*.2);
  /* peinture usée */
  const cs=new T.Color(col).getStyle();x.fillStyle=cs;for(let i=0;i<900;i++){const q=r();x.globalAlpha=.25+r()*.5;x.fillRect(q<.4?34+r()*27:q<.8?w-61+r()*27:w/2-10+r()*20,r()*h,1+r()*4,1+r()*7)}x.globalAlpha=1}),true);t.anisotropy=ANI;return t}
let ANI=8;
/* grain très fin, vu de près : il multiplie la couleur du sol. genre : bitume, herbe, sable ou neige */
const grain=(r,g)=>{const t=new T.CanvasTexture(toile(512,512,x=>{x.fillStyle="#808080";x.fillRect(0,0,512,512);const n=g=="herbe"?9000:g=="bitume"?15000:9000;for(let i=0;i<n;i++){const a=r()*512,b=r()*512;if(g=="herbe"){const l=60+r()*150|0;x.strokeStyle=`rgba(${l},${l},${l},.8)`;x.lineWidth=1.2+r()*1.4;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+(r()-.5)*8,b-9,a+(r()-.5)*20,b-14-r()*16);x.stroke()}else if(g=="bitume"){const l=r()<.5?58+r()*50|0:150+r()*95|0;x.fillStyle=`rgba(${l},${l},${l},.7)`;x.beginPath();x.ellipse(a,b,1+r()*3.2,1+r()*2.6,r()*3,0,TAU);x.fill()}else{const l=(g=="neige"?112:92)+r()*(g=="neige"?52:78)|0,q=1+r()*(g=="neige"?5:2);x.fillStyle=`rgba(${l},${l},${l},.6)`;x.beginPath();x.arc(a,b,q,0,TAU);x.fill()}}}));t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=ANI;return t};
const avecGrain=(m,t,u,v)=>{m.onBeforeCompile=s=>{s.uniforms.uGr={value:t};s.fragmentShader="uniform sampler2D uGr;\n"+s.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>\n{vec2 g=vMapUv*vec2(${u.toFixed(2)},${v.toFixed(2)});float q=texture2D(uGr,g).r*2.,q2=texture2D(uGr,g*.27+.37).r*2.;diffuseColor.rgb*=mix(1.,q,.62)*mix(1.,q2,.38);}`)};m.customProgramCacheKey=()=>"gr"+u+"_"+v;return m};
const texSol=(r,mer)=>tex(toile(512,512,(x,w)=>{x.fillStyle="#f1f1f1";x.fillRect(0,0,w,w);for(let i=0;i<19000;i++){const l=205+r()*50|0;x.strokeStyle=`rgba(${l},${l},${l},.75)`;x.lineWidth=mer?1.4:1;const a=r()*w,b=r()*w;x.beginPath();x.moveTo(a,b);x.lineTo(a+(r()-.5)*(mer?2:4),b-(mer?1:3+r()*5));x.stroke()}}),true);
const texPanneau=(a,b)=>{const t=tex(toile(4096,192,(x,w,h)=>{x.scale(2,2);w/=2;h/=2;x.fillStyle=a;x.fillRect(0,0,w,h);x.textAlign="center";x.textBaseline="middle";["FOOT MAX +","⚽","FOOT KART","🏁"].forEach((m,i)=>{const X=[300,700,1250,1750][i];x.font=`800 ${m.length>3?76:62}px ${POL}`;x.fillStyle=b;x.fillText(m,X,h/2+5)});x.fillStyle=b;x.fillRect(0,0,w,5);x.fillRect(0,h-5,w,5);x.fillStyle="#0000004d";for(let i=0;i<w;i+=128)x.fillRect(i,0,1.6,h)}),true);t.anisotropy=ANI;return t};
const texFleches=c=>tex(toile(128,128,x=>{x.fillStyle=c[0];x.fillRect(0,0,128,128);x.fillStyle=c[1];for(const y of[0,64]){x.beginPath();x.moveTo(8,y+56);x.lineTo(64,y+14);x.lineTo(120,y+56);x.lineTo(120,y+34);x.lineTo(64,y-8);x.lineTo(8,y+34);x.fill()}}),true);
export const rond=()=>tex(toile(32,32,x=>{x.fillStyle="#fff";x.beginPath();x.arc(16,16,15,0,TAU);x.fill()}));
const halo=()=>tex(toile(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"#fff");g.addColorStop(.25,"#ffffffb0");g.addColorStop(1,"#fff0");x.fillStyle=g;x.fillRect(0,0,64,64)}));

/* ---------- le circuit complet ---------- */
export function construireCircuit(ren,C,opt={}){
 ANI=Math.min(16,ren.capabilities.getMaxAnisotropy());const r=hasard(C.graine*977),P=piste(C),th=C.theme,sc=new T.Scene(),leger=!!opt.leger,M={P,C,scene:sc,anime:[]},hw=C.larg,bordD=hw+MARGE,add=o=>{sc.add(o);return o};
 const cache=[];/* rectangles sans arbres : [x, z, demi-largeur, demi-longueur] */
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<P.N;i++){x0=Math.min(x0,P.x[i]);x1=Math.max(x1,P.x[i]);z0=Math.min(z0,P.z[i]);z1=Math.max(z1,P.z[i])}
 M.cadre=[x0,z0,x1,z1];

 /* ---- le terrain ---- */
 const lac=(x,z)=>C.id=="neige"?Math.hypot((x-12)/85,(z-228)/46)+(bruit(x/16,z/16)-.5)*.25:9;
 const naturel=(x,z,d)=>{const n=bruit(x/42+C.graine,z/42)*.65+bruit(x/17,z/17+C.graine)*.35;
  if(C.id=="stade"){const h=1+n*9+Math.max(0,d-60)*.05;const k=Math.max(Math.abs(x+20)-66,Math.abs(z-46)-66);return lerp(-.06,h,doux(0,26,k))}
  if(C.id=="plage"){let h=2.2+(n-.4)*5.5;h=lerp(h,-5,doux(24,62,d));const by=Math.hypot((x+62)/52,(z-170)/38);return lerp(-3.4,h,doux(.75,1.25,by))}
  if(C.id=="champi")return 1.5+n*8+Math.max(0,d-50)*.06;
  if(C.id=="canyon")return 2+n*4+Math.max(0,d-45)*.05;
  if(C.id=="cosmos"){/* cratères */let h=2+n*6;const X=x/46,Z=z/46,a=Math.floor(X),b=Math.floor(Z);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const u=a+i+.2+.6*bruit((a+i)*7.3,(b+j)*3.1),v=b+j+.2+.6*bruit((b+j)*5.7,(a+i)*9.1),R=.2+.22*bruit((a+i)*2.7+9,(b+j)*4.3),q=Math.hypot(X-u,Z-v)/R;h+=q<1?-4*(1-q*q)+1.5*q*q:1.5*Math.max(0,1-(q-1)*2.4)}return h}
  let h=2+n*13+Math.max(0,d-50)*.07;const l=lac(x,z);return lerp(.55,h,doux(.9,1.35,l))};
 /* points de repère au milieu de chaque voie : x, z, hauteur, demi-largeur en plus de la normale */
 const EP=4,ech=[];{const q={};for(let i=0;i<P.N;i+=EP){const s=i*P.pas,pt=P.ponton(s)>.5?99:0;for(const c of P.bords(s).i>1.2?[-1,1]:[0]){const v=P.voie(s,c);P.pos(s,v.c,q);ech.push([q.x,q.z,q.y-pt,v.w-hw])}}}
 /* distance à la route et hauteur du sol */
 const relief=(x,z)=>{let b=1e18,sw=0,sy=0;let e=0;for(const p of ech){const q=(p[0]-x)**2+(p[1]-z)**2,w=1/(q*q+1);sw+=w;sy+=w*p[2];if(q<b){b=q;e=p[3]}}
  const d=Math.max(0,Math.sqrt(b)-e);let hr=sy/sw;const n=naturel(x,z,d);if(hr<-2)return[d,Math.min(n,-2.6)];return[d,lerp(hr-(d<bordD+1.5?.7:.12),n,doux(bordD+2,bordD+30,d))]};
 const pasT=leger?5:3.6,axe=(a,b)=>{const L=[],n=Math.ceil((b-a)/pasT),ext=[6,9,14,22,35,55,85,130];let s=0;const g=ext.map(e=>s+=e);for(let i=g.length-1;i>=0;i--)L.push(a-g[i]);for(let i=0;i<=n;i++)L.push(a+i*pasT);g.forEach(e=>L.push(a+n*pasT+e));return L};
 const X=axe(x0-48,x1+48),Z=axe(z0-48,z1+48),W=X.length,D=Z.length,pos=new Float32Array(W*D*3),dist=new Float32Array(W*D),col=new Float32Array(W*D*3),uv=new Float32Array(W*D*2),idx=[];
 const c1=new T.Color(th.sol[0]),c2=new T.Color(th.sol[1]),c3=new T.Color(th.sol[2]),cG=new T.Color("#9fd2f2"),cM=new T.Color("#a88f62"),cP=new T.Color("#3f7f86"),tc=new T.Color();
 const teinte=(x,z,h)=>{const n=bruit(x/13+3,z/13)*.6+bruit(x/4.3,z/4.3)*.4;tc.copy(c1).lerp(n<.5?c2:c3,Math.abs(n-.5)*1.7);if(C.id=="neige")tc.lerp(cG,doux(1.05,.9,lac(x,z))*.85);if(th.mer&&h!=null){tc.lerp(cM,doux(.75,.1,h)*.55);tc.lerp(cP,doux(-.1,-2,h)*.8)}return tc};
 for(let j=0,k=0;j<D;j++)for(let i=0;i<W;i++,k++){const[d,h]=relief(X[i],Z[j]);dist[k]=d;pos.set([X[i],h,Z[j]],k*3);const q=teinte(X[i],Z[j],h);col.set([q.r,q.g,q.b],k*3);uv.set([X[i]/5,Z[j]/5],k*2);if(i<W-1&&j<D-1)idx.push(k,k+W,k+1,k+1,k+W,k+W+1)}
 const gT=new T.BufferGeometry();gT.setAttribute("position",new T.BufferAttribute(pos,3));gT.setAttribute("color",new T.BufferAttribute(col,3));gT.setAttribute("uv",new T.BufferAttribute(uv,2));gT.setIndex(idx);gT.computeVertexNormals();
 const tS=texSol(r,!!th.mer),GS=C.sol||(C.id=="stade"?"herbe":C.id=="plage"?"sable":"neige"),gS=grain(r,GS),gB=(()=>{const t=grain(r,"bitume");t.repeat.set(10,16);return t})(),kG=GS=="herbe"?2.4:3.2,mSol=avecGrain(Lam({vertexColors:true,map:tS}),gS,kG,kG);const ter=add(new T.Mesh(gT,mSol));ter.receiveShadow=true;ter.frustumCulled=false;
 const cherche=(A,v)=>{let a=0,b=A.length-1;while(b-a>1){const m=a+b>>1;A[m]<=v?a=m:b=m}return a};
 M.haut=(x,z)=>{const i=clamp(cherche(X,x),0,W-2),j=clamp(cherche(Z,z),0,D-2),u=(x-X[i])/(X[i+1]-X[i]),v=(z-Z[j])/(Z[j+1]-Z[j]),h=(a,b)=>pos[(b*W+a)*3+1];return u+v<1?h(i,j)+(h(i+1,j)-h(i,j))*u+(h(i,j+1)-h(i,j))*v:h(i+1,j+1)+(h(i,j+1)-h(i+1,j+1))*(1-u)+(h(i+1,j)-h(i+1,j+1))*(1-v)};
 M.loin=(x,z)=>{let b=1e18,e=0;for(const p of ech){const q=(p[0]-x)**2+(p[1]-z)**2;if(q<b){b=q;e=p[3]}}return Math.max(0,Math.sqrt(b)-e)};

 /* ---- la route : des bandes qui suivent la piste. L = liste de [écart, hauteur en plus] ---- */
 const o3={};
 const bande=(L,s0,s1,m,{dy=0,lu=1,ls=1,c=null,ram=false}={})=>{const n=Math.max(2,Math.ceil((s1-s0)/(ram?.5:1.6))),Po=[],U=[],Co_=[],I=[],w=L.length;for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n;for(let j=0;j<w;j++){const h=L[j][1],d=typeof L[j][0]=="function"?L[j][0](s):L[j][0];P.pos(s,d,o3);const y=(ram?P.sol(s,d):o3.y)+h+dy;Po.push(o3.x,y,o3.z);if(lu=="sol"){U.push(o3.x/5,o3.z/5)}else U.push(lu=="haut"?(s-s0)/ls:j/(w-1)*lu,lu=="haut"?j/(w-1):(s-s0)/ls);if(c){const q=c(o3.x,o3.z,s,j);Co_.push(q.r,q.g,q.b)}if(i<n&&j<w-1){const a=i*w+j;I.push(a,a+1,a+w,a+1,a+w+1,a+w)}}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(Po,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));if(c)g.setAttribute("color",new T.Float32BufferAttribute(Co_,3));g.setIndex(I);g.computeVertexNormals();const o=add(new T.Mesh(g,m));o.receiveShadow=true;return o};
 M.bande=bande;const L_=P.L,morceaux=4,bois=new T.Color("#a9794c"),double=T.DoubleSide;
 /* bords variables : R_(k) = bord de la route + k mètres vers l'extérieur, I_(k) = bord intérieur d'une fourche */
 const ext=(sg,k)=>s=>sg*(P.bords(s).e+k),inte=(sg,k)=>s=>sg*Math.max(0,P.bords(s).i-k),EB=s=>P.bords(s).e+MARGE;
 for(let k=0;k<morceaux;k++){const a=L_*k/morceaux,b=L_*(k+1)/morceaux,usee=new T.Color(th.usee||(C.id=="stade"?"#8a7448":C.id=="plage"?"#c39a63":"#aebfdc")),cv=(bord)=>(x,z,s,j)=>P.ponton(s)>.4?bois:j==bord?teinte(x,z,null).lerp(usee,.35+.5*bruit(s/3.1,j*9)):teinte(x,z,null),mV=avecGrain(Lam({vertexColors:true,map:tS,side:double}),gS,kG,kG);
  bande([[ext(-1,MARGE+2.2),-2.2],[ext(-1,MARGE+.3),-.02],[ext(-1,2),0],[ext(-1,.6),0]],a,b,mV,{lu:"sol",c:cv(3)});bande([[ext(1,.6),0],[ext(1,2),0],[ext(1,MARGE+.3),-.02],[ext(1,MARGE+2.2),-2.2]],a,b,mV,{lu:"sol",c:cv(0)})}
 const zones=[];{const sp=C.ponton?["planches",...C.ponton]:C.glace?["glace",...C.glace]:null;if(sp){zones.push(["route",0,sp[1]],sp,["route",sp[2],1])}else{let a=0;for(const f of P.fourches){zones.push(["route",a,f.s0/L_],["route",f.s0/L_,f.s1/L_,1]);a=f.s1/L_}zones.push(["route",a,(a+1)/2],["route",(a+1)/2,1])}}
 const TR={},MR={};for(const[g,a,b,fo]of zones){const t=TR[g]||(TR[g]=texRoute(th.route,r,g)),q=n=>s=>{const{i,e}=P.bords(s);return i+(e-i)*n};for(const l of fo?[[[s=>-q(1)(s),0],[s=>-q(.5)(s),0],[s=>-q(0)(s),0]],[[q(0),0],[q(.5),0],[q(1),0]]]:[[[-hw,0],[-hw/2,0],[0,0],[hw/2,0],[hw,0]]])bande(l,a*L_,b*L_,MR[g]||=g=="glace"?new T.MeshStandardMaterial({map:t,roughness:.18}):avecGrain(new T.MeshStandardMaterial({map:t,roughness:g=="planches"?.7:.78,bumpMap:gB,bumpScale:g=="planches"?.6:1.6}),gB,g=="planches"?5:10,g=="planches"?5:16),{dy:.03,ls:24})}
 const tB=tex(toile(64,64,x=>{x.fillStyle=th.bord[0];x.fillRect(0,0,64,32);x.fillStyle=th.bord[1];x.fillRect(0,32,64,32)}),true),mB=avecGrain(Lam({map:tB}),gB,.6,3);
 for(let k=0;k<2;k++)for(const s of[-1,1]){const q=[[-.15,.035],[.3,.11],[.8,.0]].map(([d,h])=>[ext(s,d),h]);bande(s<0?q.reverse():q,L_*k/2,L_*(k+1)/2,mB,{ls:4,dy:.01})}
 const tP=texPanneau(...th.panneau);for(const s of[-1,1])for(let k=0;k<morceaux;k++){const q=[[ext(s,MARGE),-.15],[ext(s,MARGE),1.05]];bande(q,L_*k/morceaux,L_*(k+1)/morceaux,(th.nuit||th.lum?Bas:Lam)({map:s<0?tP:(M.tP2||(M.tP2=(()=>{const t=tP.clone();t.wrapS=T.RepeatWrapping;t.repeat.x=-1;t.needsUpdate=true;return t})())),side:double}),{lu:"haut",ls:25})}
 /* ligne de départ, turbos, tremplins */
 {const t=tex(toile(128,32,x=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?"#111":"#fff";x.fillRect(i*8,j*8,8,8)}}));bande([[-hw+.3,0],[0,0],[hw-.3,0]],0,3,Lam({map:t}),{dy:.05,ls:3})}
 const tF=texFleches(["#ff8a1e","#fff36b"]);M.turbos=(C.turbos||[]).map(([f,d])=>{const s=f*L_,q=P.frac(s+3,P.fourche(s)?d*.78:d*.65);bande([[q-2.1,0],[q+2.1,0]],s,s+6,Bas({map:tF}),{dy:.07,ls:3});return{s:s+3,d:q}});M.anime.push(t=>{tF.offset.y=-(t*1.6%1)});
 {const t=tex(toile(128,128,x=>{x.fillStyle="#1b2440";x.fillRect(0,0,128,128);x.fillStyle="#ffd400";for(let i=-1;i<5;i++){x.beginPath();x.moveTo(0,i*42+40);x.lineTo(64,i*42);x.lineTo(128,i*42+40);x.lineTo(128,i*42+60);x.lineTo(64,i*42+20);x.lineTo(0,i*42+60);x.fill()}}),true);
  for(const q of P.tremplins){const l=TREMPLIN.larg;bande([[q.d-l,.02],[q.d,.02],[q.d+l,.02]],q.s+.05,q.s+TREMPLIN.long-.05,Lam({map:t}),{dy:.05,ls:4,ram:true});for(const s of[-1,1])bande(s<0?[[q.d-l,-1.6],[q.d-l,.02]]:[[q.d+l,.02],[q.d+l,-1.6]],q.s+.05,q.s+TREMPLIN.long-.05,Lam({color:"#ffd400",side:double}),{dy:.05,ram:true});
   P.pos(q.s+TREMPLIN.long-.05,q.d,o3);const f=add(new T.Mesh(new T.PlaneGeometry(l*2,TREMPLIN.haut),Lam({color:"#ffd400",side:double})));f.position.set(o3.x,o3.y+TREMPLIN.haut/2+.05,o3.z);f.rotation.y=o3.a}}

 /* rail en métal au-dessus des panneaux */
 {const m=new T.MeshStandardMaterial({color:"#dfe5ec",roughness:.35,side:double});for(const s of[-1,1])for(let k=0;k<morceaux;k++){const q=[[-.08,1.03],[-.05,1.12],[.09,1.12],[.12,1.03]].map(([d,h])=>[ext(s,MARGE+d),h]);bande(s<0?q.reverse():q,L_*k/morceaux,L_*(k+1)/morceaux,m)}}

 /* ---- fourches : bordure, herbe et panneau du milieu, flèches à l'entrée ---- */
 for(const f of P.fourches){const mV=avecGrain(Lam({vertexColors:true,map:tS,side:double}),gS,kG,kG),vert=(x,z)=>teinte(x,z,null),{s0,s1}=f;let a=s0,b=s1;while(P.bords(a).i<3.5)a+=.5;while(P.bords(b).i<3.5)b-=.5;
  const mR=new T.MeshLambertMaterial({color:th.roche||"#777",side:double});
  for(const c of[-1,1]){const o=l=>c<0?l:l.slice().reverse(),x=l=>c<0?l.slice().reverse():l;
   bande(x([[inte(c,.8),0],[inte(c,.3),.11],[inte(c,-.15),.035]]),s0+8,s1-8,mB,{ls:4,dy:.01});bande(x([[inte(c,MARGE+2.4),-1.2],[inte(c,3.7),-.02],[inte(c,2),0],[inte(c,.6),0]]),s0+4,s1-4,mV,{lu:"sol",c:vert,dy:.005});
   bande([[inte(c,3.4),-.15],[inte(c,3.4),1.05]],a,b,(th.nuit||th.lum?Bas:Lam)({map:c>0?tP:M.tP2,side:double}),{lu:"haut",ls:25});bande([[inte(c,3.5),-5],[inte(c,3.5),.1]],a,b,mR)}
  const t=tex(toile(512,256,x=>{x.fillStyle=th.panneau[0];x.fillRect(0,0,512,256);x.lineWidth=14;x.strokeStyle=th.panneau[1];x.strokeRect(7,7,498,242);x.fillStyle=th.panneau[1];for(const c of[-1,1]){x.beginPath();[[36,0],[128,-92],[128,-40],[222,-40],[222,40],[128,40],[128,92]].forEach(([u,v],i)=>x[i?"lineTo":"moveTo"](c<0?u:512-u,128+v));x.fill()}})),p=add(new T.Mesh(fuse([[new T.PlaneGeometry(6.4,3.2),"#fff",mat(0,2.6,0)]]),Bas({map:t,side:double})));P.pos(a+.4,0,o3);p.position.set(o3.x,o3.y,o3.z);p.rotation.y=o3.a+Math.PI;M.anime.push(t=>p.scale.setScalar(1+Math.sin(t*5)*.03))}

 /* ---- tunnels : dedans, des anneaux de lumière qui avancent ; dehors, une colline de roche ---- */
 for(const u of P.tunnels){const n=18,H=9,geoArc=(pl,hp,y0)=>Array.from({length:n+1},(_,i)=>{const a=Math.PI*i/n;return[s=>{const v=P.voie(s,u.cote),x0=u.cote&&v.i>1.2?v.i-3.4:-v.e-MARGE,x1=v.e+MARGE,m=(x0+x1)/2,R=(x1-x0)/2+pl,q=m-Math.cos(a)*R;return u.cote<0?-q:q},Math.sin(a)**.8*(H+hp)+y0]}),co=th.tunnel;
  const mI=new T.ShaderMaterial({side:double,uniforms:{t:TEMPS,a:{value:new T.Color(co[0])},b:{value:new T.Color(co[1])},c:{value:new T.Color(co[2])}},vertexShader:"varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 u;uniform float t;uniform vec3 a,b,c;void main(){float s=u.y,w=s*.75+sin(u.x*6.283+s*.35)*.55,q=fract(w-t*.35),k=mod(floor(w-t*.35),3.);vec3 n=k<1.?a:k<2.?b:c;float l=smoothstep(.0,.05,q)*smoothstep(.2,.13,q),g=exp(-abs(q-.09)*7.);vec3 f=mix(vec3(.03,.01,.08),n*.32,.45+.3*sin(u.x*40.+s*2.));gl_FragColor=vec4(f+n*(l*1.1+g*.55),1.);\n#include <colorspace_fragment>\n}"});
  const f0=bande(geoArc(0,0,-.3),u.s0,u.s1,mI,{lu:1,ls:8});f0.receiveShadow=false;
  const ro=new T.Color(th.roche),r2=ro.clone().multiplyScalar(.62),cR=new T.Color(),sh=bande(geoArc(1.7,1.7,-.6),u.s0,u.s1,Lam({vertexColors:true,side:double}),{c:(x,z,s,j)=>cR.copy(ro).lerp(r2,bruit(s/3.7,j*.9)*.9+.1*(j%2))});sh.castShadow=true;
  /* les deux entrées : un anneau qui brille */
  for(const[s,k]of[[u.s0,0],[u.s1,1]]){const A=geoArc(0,0,-.3),Bx=geoArc(1.75,1.75,-.6),Po=[],I=[];for(let i=0;i<=n;i++){for(const[d,h]of[A[i],Bx[i]]){P.pos(s,d(s),o3);Po.push(o3.x,o3.y+h,o3.z)}if(i<n){const o=i*2;I.push(o,o+1,o+2,o+1,o+3,o+2)}}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(Po,3));g.setIndex(I);const m=add(new T.Mesh(g,Bas({color:co[k],side:double})));M.anime.push(t=>m.material.color.set(co[Math.floor(t*2.2+k)%3]))}}
 /* pas de décor posé sur un tunnel */
 const sousT=s=>P.tunnels.some(u=>s>u.s0-4&&s<u.s1+4);{const q={};for(const u of P.tunnels)for(let s=u.s0;s<=u.s1;s+=5){P.pos(s,P.voie(s,u.cote).c,q);cache.push([q.x,q.z,15,15])}}

 /* ---- le but géant du départ ---- */
 {const g=new T.Group(),w=hw+2.2,h=7.4;P.pos(1.5,0,o3);g.position.set(o3.x,o3.y,o3.z);g.rotation.y=o3.a;const bl="#ffffff",L=[Cy(-w,h/2,0,.22,.22,h,bl),Cy(w,h/2,0,.22,.22,h,bl),Cy(0,h,0,.22,.22,w*2+.4,bl,0,0,Math.PI/2)];
  for(let i=0;i<=16;i++){const x=-w+i*w/8;L.push(Cy(x,h-1.1,1.3,.025,.025,3.4,"#dfe7ee",-.86,0,0,4))}for(let i=1;i<6;i++)L.push(Cy(0,h-i*.44,i*.52,.025,.025,w*2,"#dfe7ee",0,0,Math.PI/2,4));
  const a=new T.Mesh(fuse(L),VC());a.castShadow=true;g.add(a);const t=tex(toile(1024,160,x=>{x.fillStyle="#0b6b3f";x.fillRect(0,0,1024,160);x.fillStyle="#ffd400";x.fillRect(0,0,1024,10);x.fillRect(0,150,1024,10);x.font=`800 128px ${POL}`;x.textAlign="center";x.textBaseline="middle";x.fillText("⚽ FOOT MAX + ⚽",512,86)}));
  const b=new T.Mesh(new T.PlaneGeometry(13,2.03),Bas({map:t}));b.rotation.y=Math.PI;b.position.set(0,h-.95,-.3);g.add(b);const b2=b.clone();b2.rotation.y=0;b2.position.z=.3;g.add(b2);add(g)}

 /* ---- pour poser beaucoup d'objets pareils ---- */
 const O=new T.Object3D(),cc=new T.Color(),poser=(g,m,L,f,ombre,te)=>{if(!L.length)return null;const I=new T.InstancedMesh(g,m,L.length);L.forEach((a,i)=>{O.rotation.set(0,0,0);O.scale.setScalar(1);f(a,i);O.updateMatrix();I.setMatrixAt(i,O.matrix);if(te)I.setColorAt(i,cc.set(te(a,i)))});I.computeBoundingSphere();I.castShadow=!!ombre;return add(I)};
 const debout=a=>{O.position.set(a.x,a.y,a.z);O.rotation.set(0,a.a||0,0);O.scale.setScalar(a.s||1)};
 const libre=(x,z,m=0)=>!cache.some(([a,b,u,v])=>Math.abs(x-a)<u+m&&Math.abs(z-b)<v+m);
 const semis=(n,ok,mg=55)=>{const L=[];for(let i=0;i<n*12&&L.length<n;i++){const x=lerp(x0-mg,x1+mg,r()),z=lerp(z0-mg,z1+mg,r()),d=M.loin(x,z);if(!libre(x,z,2))continue;const h=M.haut(x,z);if(ok(x,z,d,h))L.push({x,z,d,y:h,a:r()*TAU,s:.8+r()*.5,q:r()})}return L};
 const suit=(pasS,f)=>{for(let s=pasS/2;s<L_;s+=pasS)f(s)};

 /* ---- piles de pneus à l'extérieur des virages ---- */
 {const L=[[],[]],c=th.bord;let j=0;for(let s=0;s<L_;s+=1.02){const i=P.m(Math.round(s/P.pas)),k=(P.k[P.m(i-9)]+P.k[i]+P.k[P.m(i+9)])/3;if(Math.abs(k)<(C.psy?.017:.026)||P.ponton(s)>0||sousT(s))continue;P.pos(s,-Math.sign(k)*(EB(s)-.52),o3);L[(j++>>2)&1].push({x:o3.x,z:o3.z,y:o3.y,a:s*2.1})}
  const pn=q=>fuse([0,1,2,3].flatMap(i=>[[new T.TorusGeometry(.33,.16,6,12),i%2?q:"#24262c",mat(0,.15+i*.29,0,1,1,.95,1.57)],[new T.CylinderGeometry(.2,.2,.05,10),"#121317",mat(0,.15+i*.29,0)]]));L.forEach((l,i)=>poser(pn(i?c[1]:c[0]),VC(),l,debout,1))}
 /* ---- touffes d'herbe au bord de la route, rangées par morceaux : on ne dessine que ceux qui sont près ---- */
 M.touffes=[];if(C.id!="neige"&&C.id!="cosmos"){const pl=GS=="sable",nb=pl?(leger?300:1100):(leger?2200:C.psy?4600:7200),R=new Map();for(let i=0;i<nb;i++){const s=r()*L_,c=r()<.5?-1:1,u=r(),E_=EB(s),d=c*(pl?E_+1.5+u*9:u<.62?E_-MARGE+1.2+r()*(MARGE-1.6):E_+.5+r()*7);if(P.ponton(s)>0||sousT(s))continue;P.pos(s,d,o3);const y=Math.abs(d)<E_?o3.y:M.haut(o3.x,o3.z);if(pl&&y<1)continue;if(!pl&&bruit(o3.x/2.6,o3.z/2.6)<.42)continue;const k=Math.floor(s/22);(R.get(k)||R.set(k,[]).get(k)).push({x:o3.x,z:o3.z,y:y-.03,a:r()*TAU,s:.7+r()*.65,q:r()})}
  const mG=plante(Lam({vertexColors:true,side:double}),{bal:"position.y*position.y*.3"}),g1=C.id=="canyon"?brins(r,10,.8,.014,.2,"#a03a6a","#ffc06a"):C.id=="champi"?brins(r,9,.42,.017,.2,"#1f8a8a","#8affc0"):pl?brins(r,10,.8,.014,.2,"#a08a4c","#e6d79a"):brins(r,9,.34,.015,.2,"#4f8a2c","#a5d655"),g2=pl?null:fuse([[brins(r,5,.3,.012,.12,"#4f8a2c","#8cc248"),"#6fae3d"],...[0,1,2].map(i=>[new T.CircleGeometry(.055,7),i%2?"#ffffff":"#ffd94a",mat(Math.cos(i*2.1)*.12,.27+i*.03,Math.sin(i*2.1)*.12,1,1,1,-1.2,0,0)])]);
  for(const l of R.values())for(const[g,q]of[[g1,l.filter(a=>pl||a.q<.9)],[g2,pl?[]:l.filter(a=>a.q>=.9)]]){const I=g&&poser(g,mG,q,debout,0);if(I){I.receiveShadow=true;M.touffes.push(I)}}}

 /* ---- supporters : ils sautent grâce à la carte graphique ---- */
 const corps=fuse([[new T.CylinderGeometry(.2,.26,.62,6),"#ffffff",mat(0,.4,0)],[new T.CylinderGeometry(.05,.05,.5,4),"#ffffff",mat(.27,.72,0,1,1,1,0,0,-.35)],[new T.CylinderGeometry(.05,.05,.5,4),"#ffffff",mat(-.27,.72,0,1,1,1,0,0,.35)]]),tetes=fuse([[new T.SphereGeometry(.17,7,5),"#ffffff",mat(0,.9,0)]]);
 const saute=m=>{m.onBeforeCompile=s=>{s.uniforms.uT=TEMPS;s.vertexShader="uniform float uT;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvec4 ip=instanceMatrix[3];transformed.y+=abs(sin(uT*(3.6+fract(ip.x*.37)*2.)+ip.x*1.7+ip.z*2.3))*.32*step(.3,fract(ip.x*.71+ip.z*.53));")};m.customProgramCacheKey=()=>"saute";return m};
 const PEAU=["#f3cfae","#e8b98f","#b97a50","#7a4a2c"],MAI=["#e23b32","#1f5fd0","#ffd400","#ffffff","#0b8f4f","#ff8a1e","#7b3fc4","#20242e"];
 const foule=L=>{if(!L.length)return;poser(corps,saute(VC()),L,debout,0,()=>MAI[r()*8|0]);poser(tetes,saute(VC()),L,debout,0,()=>PEAU[r()*4|0])};
 /* une tribune de longueur l, regarde vers +z tournée de a */
 const gens=[],tribune=(x,z,a,l,rg,y,toit=true)=>{const c=Math.cos(a),s=Math.sin(a),L=[];for(let i=0;i<rg;i++){L.push(B(0,(.9+i*.62)/2,-i*1.05,l,.9+i*.62,1.05,i%2?"#c9d0d8":"#e3e8ed"));for(let u=-l/2+.6;u<l/2-.4;u+=leger?1.5:1.02)if(r()<.8){const X=u+(r()-.5)*.3,Z=-i*1.05;gens.push({x:x+X*c+Z*s,z:z-X*s+Z*c,y:y+.9+i*.62,a:a+(r()-.5)*.5,s:.95+r()*.25})}}
  const f=-rg*1.05,H=rg*.62+4.6;L.push(B(0,H/2-.8,f-.1,l,H-1.4,.35,"#0b6b3f"));if(toit){L.push(B(0,H,f+rg*.5,l+1,.22,rg*1.1+1,"#f4f6f8",.1));for(let u=-l/2;u<=l/2+.1;u+=l/4)L.push(Cy(u,H/2,f+.2,.14,.14,H,"#9aa5b1"))}
  const m=new T.Mesh(fuse(L),VC());m.position.set(x,y,z);m.rotation.y=a;m.castShadow=m.receiveShadow=true;add(m)};

 /* ---- le ballon géant et la montgolfière ---- */
 M.ballonGeant=opt.ballon;
 const bx=(x,z,R)=>{const b=opt.ballon();b.scale.setScalar(R);b.position.set(x,M.haut(x,z)+R*.93,z);b.rotation.set(r()*3,r()*3,0);add(b);cache.push([x,z,R,R])};
 const montgolfiere=(x,y,z,R,c)=>{const g=new T.Group(),b=opt.ballon();b.scale.setScalar(R);g.add(b);g.add(new T.Mesh(fuse([Co(0,-R*1.12,0,R*.62,R*.8,c,Math.PI,0,0,20),B(0,-R*1.95,0,R*.42,R*.3,R*.42,"#8a5a34"),...[-1,1].flatMap(u=>[-1,1].map(v=>Cy(u*R*.17,-R*1.65,v*R*.17,.05,.05,R*.5,"#6a4a30",0,0,0,4)))]),VC()));g.position.set(x,y,z);add(g);M.anime.push(t=>{g.position.y=y+Math.sin(t*.35+x)*2.4;g.rotation.y=t*.06})};

 /* le sol est plus sombre au pied des arbres */
 const ombrer=(L,R)=>{const A=gT.attributes.color;for(const a of L){const i0=cherche(X,a.x-R),i1=cherche(X,a.x+R)+1,j0=cherche(Z,a.z-R),j1=cherche(Z,a.z+R)+1;for(let j=j0;j<=j1&&j<D;j++)for(let i=i0;i<=i1&&i<W;i++){const q=Math.hypot(X[i]-a.x,Z[j]-a.z)/R;if(q<1){const k=j*W+i,f=1-.34*(1-q*q);A.setXYZ(k,A.getX(k)*f,A.getY(k)*f,A.getZ(k)*f)}}}A.needsUpdate=true};
 /* ---- arbres ---- */
 const foret=(esp,L,teintes,tx,pinS)=>{ombrer(L,5.5);const e=espece(esp,r),m=plante(Lam({map:tx,vertexColors:true,alphaTest:.42,side:double}),{fond:1,bal:"(.02+position.y*.009)"}),tC=a=>teintes[(a.q*97|0)%teintes.length],pres=L.filter(a=>a.d<24&&!leger),loin=L.filter(a=>!(a.d<24&&!leger));
  poser(e.t,VC(),L,debout,1);const p=poser(e.p,m,pres,debout,1,tC),l=poser(e.l,m,loin,debout,0,tC)};

 if(C.id=="stade"){
  cache.push([-20,58,58,44],[0,-26,66,16]);
  /* la pelouse */
  const t=tex(toile(1024,640,x=>{for(let i=0;i<14;i++){x.fillStyle=i%2?"#4da53a":"#5cb846";x.fillRect(i*74,0,74,640)}x.strokeStyle="#fff";x.lineWidth=6;x.strokeRect(30,30,964,580);x.beginPath();x.moveTo(512,30);x.lineTo(512,610);x.stroke();x.beginPath();x.arc(512,320,88,0,TAU);x.stroke();for(const s of[0,1]){x.strokeRect(s?844:30,150,150,340);x.strokeRect(s?938:30,235,56,170)}})),pe=add(new T.Mesh(new T.PlaneGeometry(84,52.5),Lam({map:t})));t.anisotropy=8;pe.rotation.x=-Math.PI/2;pe.position.set(-20,.08,58);pe.receiveShadow=true;
  for(const s of[-1,1]){const L=[Cy(0,1.22,-3.66,.08,.08,2.44,"#fff"),Cy(0,1.22,3.66,.08,.08,2.44,"#fff"),Cy(0,2.44,0,.08,.08,7.4,"#fff",Math.PI/2)];for(let i=0;i<=12;i++)L.push(Cy(s*.9,1.22,-3.66+i*.61,.015,.015,3,"#e8eef3",0,0,s*.64,3));for(let i=1;i<5;i++)L.push(Cy(s*i*.42,2.44-i*.55,0,.015,.015,7.3,"#e8eef3",Math.PI/2,0,0,3));const m=add(new T.Mesh(fuse(L),VC()));m.position.set(-20+s*39.4,.08,58)}
  tribune(0,-16.5,0,112,10,0);tribune(-20,90,Math.PI,80,7,0);tribune(-70,58,Math.PI/2,46,6,0);tribune(30,58,-Math.PI/2,46,6,0);
  for(const[x,z]of[[-70,24],[30,24],[-70,92],[30,92]]){const a=Math.atan2(-20-x,58-z),L=[Cy(0,12,0,.25,.5,24,"#8d98a5"),B(0,25,.2,6,3.6,.4,"#59636f")];const m=add(new T.Mesh(fuse(L),VC()));m.position.set(x,0,z);m.rotation.y=a;m.castShadow=true;const p=[];for(let i=0;i<5;i++)for(let j=0;j<3;j++)p.push([new T.CircleGeometry(.48,12),"#fffbe0",mat(-2.4+i*1.2,23.85+j*1.15,.43)]);const l=new T.Mesh(fuse(p),Bas({vertexColors:true}));l.position.copy(m.position);l.rotation.y=a;add(l)}
  bx(96,112,3.4);bx(28,150,3);bx(-78,70,2.6);bx(132,140,4.2);bx(-140,110,3.6);
  montgolfiere(60,48,130,8,"#e23b32");montgolfiere(-120,62,190,8,"#ffd400");montgolfiere(150,56,-30,7,"#1f5fd0");
  const L=semis(leger?230:420,(x,z,d,h)=>d>bordD+4.5&&bruit(x/22,z/22+7)>.36+(d>40?.05:0));foret("chene",L.filter(a=>a.q<.75),["#7fb04a","#6a9d42","#93bf55","#a7c95c"],tex(imgFeuilles(r,true)));foret("bouleau",L.filter(a=>a.q>=.75),["#a8cf62","#c3d968"],tex(imgFeuilles(r,true)))}

 if(C.id=="plage"){
  /* palmiers */
  const pal=()=>{const L=[];let x=0,y=0;for(let i=0;i<9;i++){const a=.05+i*.045;L.push([new T.CylinderGeometry(.17-i*.008,.2-i*.008,.92,8),i%2?"#a57a4e":"#8f6840",mat(x+Math.sin(a)*.42,y+.42,0,1,1,1,0,0,-a)]);x+=Math.sin(a)*.85;y+=Math.cos(a)*.85}for(let i=0;i<4;i++)L.push(S(x+Math.cos(i*1.57)*.22,y-.12,Math.sin(i*1.57)*.22,.17,.19,.17,"#6b4526",0,0,0,8));return[L,x,y]};
  const[tr,px,py]=pal(),Pf=[],Nf=[],Cf=[],Uf=[],If=[];for(let k=0;k<11;k++){const a=k/11*TAU+(k%2)*.2,c=Math.cos(a),s=Math.sin(a),l=2.9+(k%3)*.35,up=k%2?.75:.35;for(let i=0;i<=7;i++){const t=i/7,q=t*l,w=.62*Math.sin(Math.PI*Math.min(1,t*.92+.1))**.8,yy=py+up*Math.sin(t*2.2)*1.1-t*t*(1.9+(k%2)*-.5);for(const u of[-1,0,1]){Pf.push(px+c*q-s*w*u,yy-(u?.16*Math.abs(u):0),s*q+c*w*u);Nf.push(c*.3-s*u*.3,.9,s*.3+c*u*.3);const m=.62+.38*t+(u?0:.12);Cf.push(.36*m,.62*m,.22*m);Uf.push(0,0)}if(i<7)for(const u of[0,1]){const o=k*24+i*3+u;If.push(o,o+1,o+3,o+1,o+4,o+3)}}}
  const L=semis(leger?90:170,(x,z,d,h)=>d>bordD+3.5&&h>1&&d<60&&bruit(x/18,z/18)>.35);L.forEach(a=>a.s*=1.05);poser(fuse(tr),VC(),L,debout,1);poser(geo(Pf,Nf,Cf,Uf,If),plante(Lam({vertexColors:true,side:double}),{bal:"position.y*.012"}),L,debout,1);
  /* parasols et serviettes */
  const pa=[];for(let i=0;i<8;i++)pa.push([new T.ConeGeometry(1.5,.62,1,1,true,i/8*TAU,TAU/8),i%2?"#ffffff":"#999999",mat(0,2.3,0)]);const G=semis(46,(x,z,d,h)=>d>bordD+4&&d<40&&h>.5&&h<3.4);poser(fuse([...pa,Cy(0,1.15,0,.05,.05,2.3,"#ffffff")]),Lam({vertexColors:true,side:double}),G,a=>{debout(a);O.rotation.z=.12},1,()=>MAI[r()*8|0]);poser(new T.BoxGeometry(.95,.05,2),Lam({}),G,a=>{debout(a);O.position.x+=1.9;O.position.y=M.haut(O.position.x,a.z)+.06},0,()=>MAI[r()*8|0]);
  /* pilotis du ponton */
  const pil=[];for(let s=C.ponton[0]*L_;s<C.ponton[1]*L_;s+=7)for(const d of[-bordD+.6,0,bordD-.6]){P.pos(s,d,o3);pil.push({x:o3.x,z:o3.z,y:o3.y-3.1})}poser(new T.CylinderGeometry(.35,.35,6,8),Lam({color:"#7a5433"}),pil,debout,0);
  /* le phare, sur son îlot */
  {const x=-40,z=112,y=M.haut(x,z);cache.push([x,z,8,8]);const q=[];for(let i=0;i<7;i++)q.push([new T.CylinderGeometry(2.3-i*.17,2.47-i*.17,3,20),i%2?"#ffffff":"#e23b32",mat(0,1.5+i*3,0)]);q.push(Cy(0,21.3,0,2.1,2.1,.4,"#38424f",0,0,0,20),Co(0,25.3,0,1.8,1.9,"#e23b32",0,0,0,20));const m=add(new T.Mesh(fuse(q),VC()));m.position.set(x,y-.3,z);m.castShadow=true;const l=add(new T.Mesh(new T.CylinderGeometry(1.2,1.2,2.8,16),Bas({color:"#fff2b0"})));l.position.set(x,y+22.6,z)}
  /* bateaux à voile */
  const v=(a)=>{const g=new T.Group(),t=new T.Mesh(geo([0,1.2,0,0,8,0,3.4,1.6,0,0,1.6,-.02,0,7,-.02,-2,1.6,-.02],[0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1],[1,1,1,1,1,1,1,1,1,1,.55,.2,1,.55,.2,1,.55,.2],Array(12).fill(0),[0,1,2,3,4,5]),Lam({vertexColors:true,side:double}));g.add(t,new T.Mesh(fuse([S(0,.3,0,3,.75,1,"#ffffff"),B(0,.75,0,4.6,.15,1.3,"#b98046"),Cy(0,4.4,0,.07,.09,7.6,"#7a5433")]),VC()));g.scale.setScalar(1.6);add(g);M.anime.push(t=>{const q=a+t*.012;g.position.set((x0+x1)/2+Math.cos(q)*(205+a*4),Math.sin(t*.9+a)*.2,(z0+z1)/2+Math.sin(q)*(200+a*4));g.rotation.set(Math.sin(t*.7+a)*.05,-q+Math.PI/2,0)})};for(let i=0;i<7;i++)v(i*.9);
  tribune(0,-16.5,0,54,6,1.4);cache.push([0,-20,32,10]);bx(112,-8,3);bx(76,150,3.4);bx(-60,84,2.6);montgolfiere(40,46,110,8,"#ff7a3c");montgolfiere(-150,52,60,8,"#0c7f8f");
  M.mer=true}

 if(C.id=="neige"){
  const L=semis(leger?230:430,(x,z,d,h)=>d>bordD+4&&lac(x,z)>1.15&&bruit(x/22+3,z/22)>.33);foret("sapin",L,["#c9dcf0","#b4cce8","#dfeaf8","#9fbddd"],tex(imgSapin(r)));
  /* lampions le long de la piste */
  const co=["#ffd45a","#ff6b8a","#7ff0ff","#9dff8a"],La=[];suit(9,s=>{for(const d of[-1,1]){P.pos(s,d*(bordD+.1),o3);La.push({x:o3.x,z:o3.z,y:o3.y+1.45,c:co[La.length/2&3]})}});poser(new T.SphereGeometry(.26,10,8),Bas({}),La,debout,0,a=>a.c);
  {const g=new T.BufferGeometry(),p=[],c=[];for(const a of La){p.push(a.x,a.y,a.z);cc.set(a.c);c.push(cc.r,cc.g,cc.b)}g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));const q=add(new T.Points(g,new T.PointsMaterial({size:3.6,map:halo(),vertexColors:true,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending})));q.frustumCulled=false}
  /* igloos, bonshommes de neige, pingouins spectateurs */
  const G=semis(14,(x,z,d,h)=>d>bordD+7&&d<34);const ig=[[new T.SphereGeometry(2.6,20,10,0,TAU,0,Math.PI/2),"#f6faff"],[new T.CylinderGeometry(1.15,1.15,2,16,1,false,0,TAU),"#e3eefc",mat(0,.35,2.4,1,1,1,1.57)],[new T.CircleGeometry(.85,16),"#ffd98a",mat(0,.62,3.42)]];poser(fuse(ig),VC(),G,debout,1);
  const vers=a=>{const i=P.proche(a.x,a.z,null);return Math.atan2(P.x[i]-a.x,P.z[i]-a.z)};
  const N=semis(26,(x,z,d,h)=>d>bordD+2.5&&d<bordD+9);poser(fuse([S(0,.7,0,.85,.8,.85,"#ffffff"),S(0,1.75,0,.6,.57,.6,"#ffffff"),S(0,2.55,0,.42,.42,.42,"#ffffff"),Co(0,2.55,.55,.08,.45,"#ff8a1e",1.57),S(.15,2.68,.37,.05,.05,.04,"#111"),S(-.15,2.68,.37,.05,.05,.04,"#111"),[new T.TorusGeometry(.4,.12,8,18),"#e23b32",mat(0,2.2,0,1,1,.9,1.57)],Cy(0,2.95,0,.5,.5,.08,"#1d2333"),Cy(0,3.25,0,.33,.35,.6,"#1d2333")]),VC(),N,a=>{debout(a);O.rotation.y=vers(a)},1);
  const Q=semis(60,(x,z,d,h)=>d>bordD+1.6&&d<bordD+6);poser(pingouin(),saute(VC()),Q,a=>{debout(a);O.rotation.y=vers(a)},1);
  tribune(0,-16.5,0,54,6,1.4);cache.push([0,-20,32,10]);bx(76,30,3);bx(-20,140,3.4);montgolfiere(70,58,150,8,"#36a8ff");
  /* étoiles et aurore boréale */
  {const p=[],q=hasard(4);for(let i=0;i<700;i++){const a=q()*TAU,h=.06+q()*.94,R=620,k=Math.sqrt(1-h*h);p.push(Math.cos(a)*k*R,h*R,Math.sin(a)*k*R)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));const e=add(new T.Points(g,new T.PointsMaterial({size:2.1,sizeAttenuation:false,color:"#ffffff",fog:false,transparent:true,opacity:.85,depthWrite:false})));e.renderOrder=-9;e.frustumCulled=false;M.anime.push((t,c)=>e.position.copy(c.position))}
  const mA=new T.ShaderMaterial({transparent:true,depthWrite:false,side:double,blending:T.AdditiveBlending,uniforms:{t:TEMPS},vertexShader:"varying vec2 u;uniform float t;void main(){u=uv;vec3 p=position;p.y+=sin(uv.x*14.+t*.25)*14.;p.xz*=1.+.06*sin(uv.x*23.+t*.2);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",fragmentShader:"varying vec2 u;uniform float t;void main(){float r=.55+.45*sin(u.x*90.+t*.7+sin(u.x*31.-t*.3)*3.),l=smoothstep(0.,.12,u.y)*pow(1.-u.y,1.7),b=smoothstep(0.,.15,u.x)*smoothstep(1.,.85,u.x);vec3 c=mix(vec3(.12,1.,.55),vec3(.55,.25,1.),smoothstep(.1,.85,u.y));gl_FragColor=vec4(c*r*l*b*1.15,1.);}"});
  for(const[R,a,h,l]of[[430,.4,60,2.4],[520,2.6,80,2.1],[470,4.6,70,1.9]]){const m=add(new T.Mesh(new T.CylinderGeometry(R,R,150,90,1,true,a,l),mA));m.position.y=h+75;m.renderOrder=-8;m.frustumCulled=false}}

 /* ==================== circuits psychédéliques ==================== */
 if(C.psy){
  /* matière qui brille : elle respire et ses couleurs tournent doucement */
  const lueur=(o={})=>{const m=Bas({vertexColors:true,...o});m.onBeforeCompile=s=>{s.uniforms.uT=TEMPS;s.vertexShader="uniform float uT;varying float vL;varying vec3 vNo;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvec4 ip=instanceMatrix[3];vL=uT*1.3+ip.x*.13+ip.z*.09;vNo=normalize(mat3(instanceMatrix)*normal);");s.fragmentShader="varying float vL;varying vec3 vNo;\nvec3 tr(vec3 c,float a){vec3 k=vec3(.57735);float s=sin(a),q=cos(a);return c*q+cross(k,c)*s+k*dot(k,c)*(1.-q);}\n"+s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb=max(vec3(0.),tr(diffuseColor.rgb,sin(vL*.45)*.55))*(.8+.2*sin(vL))*(.62+.38*clamp(vNo.y*.6+vNo.x*.3+.45,0.,1.));")};m.customProgramCacheKey=()=>"lueur";return m};
  /* halos de lumière posés sur des points */
  const halos=(L,ta,op=.5)=>{const g=new T.BufferGeometry(),p=[],c=[];for(const a of L){p.push(a.x,a.y,a.z);cc.set(a.c);c.push(cc.r,cc.g,cc.b)}g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));const q=add(new T.Points(g,new T.PointsMaterial({size:ta,map:halo(),vertexColors:true,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending})));q.frustumCulled=false};
  /* le ciel ondule */
  {const[a,b,c,f]=th.plasma,V=q=>({value:new T.Color(q)}),m=new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:{t:TEMPS,a:V(a),b:V(b),c:V(c),f:{value:f}},vertexShader:"varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}",fragmentShader:"varying vec3 d;uniform float t,f;uniform vec3 a,b,c;void main(){vec3 v=normalize(d);vec2 p=v.xz/(max(v.y,0.)+.32)*2.2;float s=t*.12;for(int i=1;i<4;i++){float k=float(i);p+=vec2(sin(p.y*1.6*k+s*k+k),cos(p.x*1.4*k-s*1.3+k*2.))*.55/k;}float x=.5+.5*sin(p.x*2.+s),y=.5+.5*sin(p.y*2.3-s*1.4),l=pow(.5+.5*sin((p.x+p.y)*3.4+s*2.),3.);vec3 q=mix(mix(a,b,x),c,y*.6);gl_FragColor=vec4(q*(.25+l)*f*smoothstep(-.02,.22,v.y),1.);\n#include <colorspace_fragment>\n}"}),o=add(new T.Mesh(new T.SphereGeometry(1,32,20),m));o.frustumCulled=false;o.renderOrder=-7.5}
  /* bornes lumineuses au bord de la route */
  {const La=[];suit(11,s=>{if(sousT(s))return;for(const d of[-1,1]){P.pos(s,d*(EB(s)+.1),o3);La.push({x:o3.x,z:o3.z,y:o3.y+1.4,c:th.tunnel[(La.length>>1)%3]})}});poser(new T.SphereGeometry(.24,10,8),Bas({}),La,debout,0,a=>a.c);halos(La,3.4,.45)}
  tribune(0,-17.5,0,60,6,2);cache.push([0,-21,34,11]);
  if(th.etoiles){const p=[],q=hasard(4);for(let i=0;i<900;i++){const a=q()*TAU,h=.03+q()*.96,R=620,k=Math.sqrt(1-h*h);p.push(Math.cos(a)*k*R,h*R,Math.sin(a)*k*R)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));const e=add(new T.Points(g,new T.PointsMaterial({size:2.4,sizeAttenuation:false,color:"#ffffff",fog:false,transparent:true,opacity:.9,depthWrite:false})));e.renderOrder=-9;e.frustumCulled=false;M.anime.push((t,c)=>e.position.copy(c.position))}
  const n_=q=>leger?Math.round(q*.55):q;

  if(C.id=="champi"){
   /* champignons géants : le pied, le chapeau à pois, les lamelles dessous */
   const pied=fuse([[new T.CylinderGeometry(.34,.62,4.2,12,4),"#efe0ff",mat(0,2.1,0)],[new T.TorusGeometry(.48,.1,6,16),"#ffffff",mat(0,3.1,0,1,1,1,1.57)]]),
    chap=gr=>{const nb=gr?11:6,L=[[new T.SphereGeometry(2.3,gr?22:12,gr?8:5,0,TAU,0,Math.PI/2),"#ffffff",mat(0,3.9,0,1,.72,1)],[new T.CylinderGeometry(2.3,.42,.55,gr?22:12,1,true),"#8d8d9c",mat(0,3.65,0)]];for(let i=0;i<nb;i++){const a=i*2.4,h=.18+(i/nb)*.78,k=Math.sqrt(1-h*h);L.push([new T.SphereGeometry(gr?.16+.2*(i%3)/2:.34,gr?7:5,gr?5:3),"#fffef0",mat(Math.cos(a)*k*2.28,3.9+h*2.28*.72,Math.sin(a)*k*2.28,1,.55,1)])}return fuse(L)},
    G=semis(n_(150),(x,z,d,h)=>d>bordD+4.5&&d<75),Pt=semis(n_(260),(x,z,d,h)=>d>bordD+1.4&&d<bordD+14),CO=["#ff3f9e","#ff7a2e","#38b8ff","#b45cff","#2fe0a0","#ffd23f"],ca=a=>CO[a.q*97%6|0];
   G.forEach(a=>{a.s=a.d>bordD+12?1.6+a.q*2.6:.9+a.q*.8});Pt.forEach(a=>a.s=.16+a.q*.24);ombrer(G,7);
   for(const L of[G,Pt]){const o=L==G;poser(pied,VC(),L,debout,o);poser(chap(o),lueur(),L,debout,o,ca)}halos(Pt.map(a=>({x:a.x,y:a.y+.9,z:a.z,c:ca(a)})),3.2,.4);halos(G.map(a=>({x:a.x,y:a.y+3.6*a.s,z:a.z,c:ca(a)})),15,.2);
   /* arbres aux feuilles de toutes les couleurs, fougères en spirale */
   const L=semis(n_(170),(x,z,d,h)=>d>bordD+4.5&&bruit(x/22,z/22+7)>.42);foret("chene",L,["#ff6bd0","#8f6bff","#3fd8e0","#ffb04a","#ff5f8a"],tex(imgFeuilles(r,true)));
   const sp=[];for(let i=0;i<34;i++){const t=i/33,a=t*9.5,R=t<.45?0:(1-t)*1.5;sp.push([new T.SphereGeometry(.18*(1-t*.55),5,3),i%2?"#ffffff":"#c8ffe8",mat(t<.45?Math.sin(t*4)*.3:Math.cos(a)*R+.25,t<.45?t*7:3.6+Math.sin(a)*R,0)])}const F=semis(n_(130),(x,z,d)=>d>bordD+1.6&&d<bordD+22);poser(fuse(sp),lueur(),F,debout,0,a=>["#5affc8","#ff7ae0","#ffe45c"][a.q*50%3|0]);
   montgolfiere(80,58,140,9,"#ff3fb4");montgolfiere(-120,66,220,9,"#36e0ff");bx(100,130,4);bx(-90,70,5)}

  if(C.id=="cosmos"){
   /* planètes géantes dans le ciel, avec leurs anneaux */
   const pla=(az,el,R,a,b,c,an)=>{const D=560,g=new T.Group(),m=new T.ShaderMaterial({fog:false,uniforms:{t:TEMPS,a:{value:new T.Color(a)},b:{value:new T.Color(b)},c:{value:new T.Color(c)}},vertexShader:"varying vec3 n,p;void main(){p=position;n=normalize(normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 n,p;uniform float t;uniform vec3 a,b,c;void main(){vec3 q=normalize(p);float w=q.y*9.+sin(atan(q.z,q.x)*3.+q.y*7.+t*.15)*.6;float s=.5+.5*sin(w*1.7),r=.5+.5*sin(w*4.1+1.);vec3 k=mix(mix(a,b,s),c,r*.35);float l=clamp(dot(n,normalize(vec3(-.5,.6,-.35)))*.8+.45,.1,1.);gl_FragColor=vec4(k*l,1.);\n#include <colorspace_fragment>\n}"});
    g.add(new T.Mesh(new T.SphereGeometry(R,40,26),m));if(an){const q=new T.Mesh(new T.RingGeometry(R*1.35,R*2.1,80,1),Bas({color:an,side:double,transparent:true,opacity:.55,fog:false}));q.rotation.set(1.25,.35,0);g.add(q);const q2=new T.Mesh(new T.RingGeometry(R*2.16,R*2.34,80,1),q.material);q2.rotation.copy(q.rotation);g.add(q2)}
    g.renderOrder=-7;g.traverse(o=>{o.frustumCulled=false});add(g);M.anime.push((t,cm)=>g.position.set(cm.position.x+Math.cos(az)*Math.cos(el)*D,cm.position.y+Math.sin(el)*D,cm.position.z+Math.sin(az)*Math.cos(el)*D))};
   pla(.25,.34,74,"#ff8a4a","#ffd48a","#c0406a","#ffe0a0");pla(1.9,.5,44,"#2fc8e0","#c0fff0","#3a5ae0");pla(3.3,.3,58,"#c04ae0","#ff9ae0","#5a2ab0","#9adfff");pla(4.8,.42,34,"#7ae05a","#f0ffa0","#2a9a6a");
   /* cristaux */
   const cr=[];for(const[x,z,h,R,i,j]of[[0,0,4.6,.75,0,0],[.9,.3,2.9,.5,.3,-.3],[-.8,.4,3.3,.55,-.2,.3],[.2,-.9,2.4,.45,-.35,-.1],[-.4,-.7,1.8,.4,-.3,.25]])cr.push([new T.CylinderGeometry(R*.8,R,h,6),"#d8d8e4",mat(x+j*-h*.4,h/2,z+i*h*.4,1,1,1,i,0,j)],[new T.ConeGeometry(R*.8,R*1.5,6),"#ffffff",mat(x-Math.sin(j)*(h+R*.7),Math.cos(j)*Math.cos(i)*(h+R*.72),z+Math.sin(i)*(h+R*.7),1,1,1,i,0,j)]);
   const G=semis(n_(260),(x,z,d)=>d>bordD+2.6&&d<90),CO=["#00e8ff","#ff4fc0","#9a6bff","#5affb0","#ffe45c"],ca=a=>CO[a.q*97%5|0];G.forEach(a=>{a.s=a.d>bordD+14?1.2+a.q*3:.35+a.q*.6});poser(fuse(cr),lueur(),G,debout,1,ca);halos(G.map(a=>({x:a.x,y:a.y+2*a.s,z:a.z,c:ca(a)})),9,.3);
   /* rochers qui flottent en tournant */
   const g=new T.IcosahedronGeometry(1,2),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),k=.75+.5*bruit(x*2.1+5,y*2.1+z*1.7);q.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();const A=semis(n_(80),(x,z,d)=>d>bordD+6,90);A.forEach(a=>{a.y+=9+a.q*34;a.s=.8+r()*3.2});const I=poser(g,Lam({color:"#a58fe0"}),A,debout,0);M.anime.push(t=>{A.forEach((a,i)=>{O.position.set(a.x,a.y+Math.sin(t*.5+i)*1.4,a.z);O.rotation.set(t*.2+i,t*.14+i*2,0);O.scale.setScalar(a.s);O.updateMatrix();I.setMatrixAt(i,O.matrix)});I.instanceMatrix.needsUpdate=true});
   bx(150,70,5);bx(-60,90,6)}

  if(C.id=="canyon"){
   /* montagnes à étages rayées */
   const RA=["#ff8f4a","#ffd07a","#e0507a","#ff6f5a","#a8408a","#ffb060"],me=[];for(let i=0,y=0;i<9;i++){const h=1.5+(i%3)*.7,R=6.4-i*.42-(i%2)*.35;me.push([new T.CylinderGeometry(R-.12,R,h,13,1),RA[i%6],mat(0,y+h/2,0,1,1,.86,0,i*.4,0)]);y+=h}
   const G=semis(n_(70),(x,z,d)=>d>bordD+13);G.forEach(a=>{a.s=a.d>50?1.3+a.q*1.5:.55+a.q*.6;a.y-=.8});G.forEach(a=>{const k=a.s*7;cache.push([a.x,a.z,k,k])});poser(fuse(me),VC(),G,a=>{debout(a);O.scale.set(a.s,a.s*(.8+a.q*.7),a.s)},1);
   /* cactus fluo */
   const ca=fuse([[new T.CapsuleGeometry(.42,2.9,5,10),"#ffffff",mat(0,1.7,0)],...[-1,1].flatMap(s=>[[new T.CapsuleGeometry(.24,.7,4,8),"#e8e8e8",mat(s*.72,1.5+s*.3,0,1,1,1,0,0,1.57)],[new T.CapsuleGeometry(.24,1,4,8),"#ffffff",mat(s*1.12,2.1+s*.3,0)]]),[new T.SphereGeometry(.24,8,6),"#ffe45c",mat(0,3.7,0)]]),K=semis(n_(190),(x,z,d)=>d>bordD+1.8&&d<60),CO=["#38ffb0","#ff5fc8","#ffd23f","#4ac8ff"];K.forEach(a=>a.s=.7+a.q*1.1);poser(ca,lueur(),K,debout,1,a=>CO[a.q*97%4|0]);
   /* boules disco géantes, avec leurs rayons */
   const t=tex(toile(512,256,x=>{const q=hasard(8);for(let i=0;i<32;i++)for(let j=0;j<16;j++){x.fillStyle=q()<.2?["#ff8ad8","#8ae8ff","#fff08a","#c8a0ff"][q()*4|0]:`hsl(${230+q()*60},${q()*35}%,${45+q()*50}%)`;x.fillRect(i*16+1,j*16+1,14,14)}})),gB_=new T.SphereGeometry(1,40,24),mB_=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:"#ffffff",emissiveIntensity:.55,roughness:.2});
   const boule=(s,d,R,ht)=>{P.pos(s,d,o3);const y=o3.y+ht,b=add(new T.Mesh(gB_,mB_));b.scale.setScalar(R);b.position.set(o3.x,y,o3.z);const L=[];for(let i=0;i<14;i++){const a=i*2.4,e=Math.sin(i*1.7)*.9;L.push([new T.ConeGeometry(.055,3.4,5,1,true),["#ff5fc8","#5fd8ff","#ffe45c"][i%3],mat(Math.cos(a)*Math.cos(e)*2.4,Math.sin(e)*2.4,Math.sin(a)*Math.cos(e)*2.4,1,1,1,0,-a,Math.PI/2+e)])}const q=add(new T.Mesh(fuse(L),Bas({vertexColors:true,transparent:true,opacity:.3,depthWrite:false,side:double,blending:T.AdditiveBlending})));q.scale.setScalar(R*1.5);q.position.copy(b.position);M.anime.push(t=>{b.rotation.y=t*.7;q.rotation.set(t*.2,-t*.4,0)});return[o3.x,y,o3.z]};
   /* arches rayées au-dessus de la route, une boule accrochée dessous */
   for(const f of[.155,.27,.575,.66,.9]){const s=f*L_,w=EB(s)+1.5,L=[];for(let i=0;i<6;i++)L.push([new T.TorusGeometry(w,1.5,8,7,Math.PI/6),RA[i],mat(0,0,0,1,.95,1,0,0,i*Math.PI/6)]);P.pos(s,0,o3);const m=add(new T.Mesh(fuse(L),VC()));m.position.set(o3.x,o3.y-.8,o3.z);m.rotation.y=o3.a;m.castShadow=true;boule(s,0,1.7,w*.95-4.4)}
   for(const[s,d,R]of[[.08,34,7],[.3,-40,9],[.48,42,8],[.69,-38,8],[.8,42,10]])boule(s*L_,d,R,R+9);
   montgolfiere(120,60,90,9,"#ff3f8e");montgolfiere(-60,64,160,9,"#ffd400");bx(150,60,5)}
 }
 foule(gens);
 /* drapeaux qui flottent le long de la ligne droite */
 {const L=[];for(let s=-52;s<=60;s+=8){P.pos(s,EB(s)+.9,o3);if(P.ponton(s)>0||sousT((s+L_)%L_))continue;L.push({x:o3.x,z:o3.z,y:M.haut(o3.x,o3.z),a:o3.a-Math.PI/2,c:[th.bord[0],th.panneau[0],"#ffd400"][L.length%3]})}
  poser(new T.CylinderGeometry(.035,.05,5.4,8).translate(0,2.7,0),new T.MeshStandardMaterial({color:"#e8edf2",roughness:.35}),L,debout,1);const g=new T.PlaneGeometry(1.7,1.05,12,4).translate(.88,4.8,0),m=Lam({side:double});m.onBeforeCompile=s=>{s.uniforms.uT=TEMPS;s.vertexShader="uniform float uT;varying float vO;\n"+s.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position;{float f=instanceMatrix[3].x*.7+instanceMatrix[3].z;float o=sin(position.x*4.2-uT*6.5+f);transformed.z+=o*.16*position.x;transformed.y-=.08*position.x*position.x;vO=cos(position.x*4.2-uT*6.5+f)*min(1.,position.x);}");s.fragmentShader="varying float vO;\n"+s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb*=1.+.28*vO;")};m.customProgramCacheKey=()=>"drap";poser(g,m,L,debout,0,a=>a.c)}
 /* personnes au bord de la piste, par petits groupes */
 if(C.id!="neige"){const L=[];suit(26,s=>{if(P.ponton(s)>0||sousT(s)||P.fourche(s)||r()<.35)return;const c=r()<.5?-1:1,n=4+r()*6|0;for(let i=0;i<n;i++){P.pos(s+i*.85,c*(bordD+1.5+r()*1.5),o3);L.push({x:o3.x,z:o3.z,y:M.haut(o3.x,o3.z)+.1,a:o3.a+c*Math.PI/2,s:1.25})}});foule(L)}

 /* ---- la mer ---- */
 if(M.mer){const n=128,F=new Uint8Array(n*n*4),bz=[x0-90,z0-90,x1-x0+180,z1-z0+180];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const h=M.haut(bz[0]+(i+.5)/n*bz[2],bz[1]+(j+.5)/n*bz[3]);F.set([clamp(h/8+.5)*255,0,0,255],(j*n+i)*4)}const f=new T.DataTexture(F,n,n);f.minFilter=f.magFilter=T.LinearFilter;f.needsUpdate=true;
  const so=new T.Vector3(...th.soleil).normalize(),m=new T.ShaderMaterial({transparent:true,fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),t:TEMPS,fd:{value:f},b:{value:new T.Vector4(...bz)},sol:{value:so},cS:{value:new T.Color(th.solC)},c0:{value:new T.Color("#0b5f86")},c1:{value:new T.Color("#35c3bd")},ci:{value:new T.Color(th.bas)}},
   vertexShader:"varying vec3 w;\n#include <fog_pars_vertex>\nvoid main(){w=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}",
   fragmentShader:`varying vec3 w;uniform sampler2D fd;uniform float t;uniform vec4 b;uniform vec3 sol,cS,c0,c1,ci;
   #include <fog_pars_fragment>
   float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
   float on(vec2 p){return vn(p*.22+t*.35)+.5*vn(p*.61-t*.5)+.25*vn(p*1.5+t*.8);}
   void main(){vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 p=w.xz;float e=.35,a=on(p);vec3 N=normalize(vec3((a-on(p+vec2(e,0.)))*.55,1.,(a-on(p+vec2(0.,e)))*.55));
    vec2 q=(p-b.xy)/b.zw;float h=q.x<0.||q.y<0.||q.x>1.||q.y>1.?-4.:(texture2D(fd,q).r-.5)*8.,pr=max(0.,-h);float F=pow(1.-max(dot(V,N),0.),4.);
    vec3 c=mix(c1,c0,1.-exp(-pr*.65));c=mix(c,ci,F*.65);vec3 L=normalize(sol+V);c+=cS*(pow(max(dot(N,L),0.),180.)*1.6+pow(max(dot(N,L),0.),30.)*.12);
    float ec=smoothstep(.55,1.,sin(pr*5.-t*1.4+vn(p*.25)*5.))*smoothstep(1.3,.1,pr);ec=max(ec,smoothstep(.28,.0,pr));c=mix(c,vec3(1.),ec*.75);
    gl_FragColor=vec4(c,mix(.72,1.,smoothstep(0.,1.6,pr)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`}),e=add(new T.Mesh(new T.PlaneGeometry(1500,1500),m));e.rotation.x=-Math.PI/2;e.position.set((x0+x1)/2,0,(z0+z1)/2);e.renderOrder=2;e.frustumCulled=false}

 /* ---- lumière et ciel ---- */
 const sol=new T.Vector3(...th.soleil).normalize();sc.fog=new T.Fog(th.brume,...th.brumeD);const di=add(new T.DirectionalLight(new T.Color(th.solC),th.solI)),SM=leger?1024:2048,E=30;di.castShadow=true;di.shadow.mapSize.set(SM,SM);Object.assign(di.shadow.camera,{left:-E,right:E,top:E,bottom:-E,near:1,far:200});di.shadow.bias=-.0007;di.shadow.normalBias=.08;sc.add(di.target);
 add(new T.HemisphereLight(th.cielH,th.cielB,th.cielI));const g=2*E/SM*8;M.ombres=(x,y,z)=>{x=Math.round(x/g)*g;z=Math.round(z/g)*g;di.target.position.set(x,y,z);di.position.set(x,y,z).addScaledVector(sol,100)};
 const mo=monts(th,C.graine);add(ciel(ren,th,sol,C.graine));add(mo);if(M.mer)mo.scale.y=.45;M.anime.push((t,c)=>{mo.position.set(c.position.x,0,c.position.z)});
 const vT=new T.Vector3();M.avant=(t,cam)=>{TEMPS.value=t;for(const h of M.touffes){const b=h.boundingSphere;h.visible=vT.copy(b.center).sub(cam.position).length()-b.radius<(leger?32:62)}for(const f of M.anime)f(t,cam)};
 M.jeter=()=>sc.traverse(o=>{if(o.geometry)o.geometry.dispose();const m=o.material;if(m){for(const k in m)if(m[k]&&m[k].isTexture)m[k].dispose();if(m.uniforms)for(const k in m.uniforms){const u=m.uniforms[k].value;if(u&&u.isTexture)u.dispose()}m.dispose()}});
 return M}
