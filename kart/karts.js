/* Foot Kart : les karts et les pilotes, fabriqués avec des formes simples. Ils regardent vers +z (leur droite est donc vers −x). */
import * as T from "../golf/three.min.js";
import{fuse,mat,tex,toile}from"../golf/monde.js?v=5";
/* finesse des formes : 1 pour les adversaires, 1.7 pour ton kart */
let Q=1;const q_=n=>Math.round(n*Q);
/* peinture brillante : le ciel se reflète sur les parties colorées, les pneus restent mats */
export const REF={h:{value:new T.Color("#2673d8")},b:{value:new T.Color("#dcecf8")},s:{value:new T.Color("#5b6069")}};
export const reflets=th=>{REF.h.value.set(th.haut);REF.b.value.set(th.bas).lerp(new T.Color("#ffffff"),.25);REF.s.value.set(th.route)};
/* ce qu'on voit dans un reflet : le ciel avec ses nuages, la ligne sombre des arbres à l'horizon, et le sol en dessous */
export const CIEL_GL=`vec3 refletCiel(vec3 R,vec3 rH,vec3 rB,vec3 rS){vec2 q=R.xz/(abs(R.y)+.3)*1.4;float nu=smoothstep(.5,.82,.5+.5*sin(q.x*2.1+sin(q.y*1.7)*1.3)*sin(q.y*2.3+sin(q.x*1.9))+.22*sin(q.x*5.3+q.y*4.1));
 vec3 ciel=mix(rB,rH,smoothstep(0.,.6,R.y));ciel=mix(ciel,vec3(1.),nu*.7*smoothstep(.03,.3,R.y));float ar=smoothstep(.17+.05*sin(R.x*17.+R.z*13.)+.03*sin(R.x*41.-R.z*29.),.07,R.y);
 return R.y>0.?mix(ciel,mix(rS,rB,.2)*.55,ar*.85):mix(rS*.8,rS*.4,smoothstep(0.,-.4,R.y));}\n`;
const peinture=()=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.26});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{rH:REF.h,rB:REF.b,rS:REF.s});s.fragmentShader="uniform vec3 rH,rB,rS;\n"+CIEL_GL+s.fragmentShader.replace("#include <roughnessmap_fragment>","float brille=smoothstep(.03,.2,max(vColor.r,max(vColor.g,vColor.b)));float roughnessFactor=mix(.85,roughness,brille);").replace("#include <opaque_fragment>",`{vec3 V=normalize(vViewPosition),R=inverseTransformDirection(reflect(-V,normal),viewMatrix);float F=.07+.8*pow(1.-max(dot(V,normal),0.),4.);outgoingLight+=refletCiel(R,rH,rB,rS)*F*brille;}
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>"peint2";return m};
/* poils : un grain fin sur la tête des animaux */
const poils=k=>{const m=new T.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=s=>{s.vertexShader="varying vec3 vP;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvP=position;");s.fragmentShader="varying vec3 vP;\nfloat hp(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float np(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hp(i),hp(i+vec3(1,0,0)),f.x),mix(hp(i+vec3(0,1,0)),hp(i+vec3(1,1,0)),f.x),f.y),mix(mix(hp(i+vec3(0,0,1)),hp(i+vec3(1,0,1)),f.x),mix(hp(i+vec3(0,1,1)),hp(i+vec3(1,1,1)),f.x),f.y),f.z);}\n"+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>\n{float l=smoothstep(.03,.12,max(vColor.r,max(vColor.g,vColor.b)));diffuseColor.rgb*=1.+l*${k.toFixed(2)}*(np(vP*vec3(95.,26.,95.))*.65+np(vP*vec3(190.,60.,190.))*.35-.5);}`)};m.customProgramCacheKey=()=>"poils"+k;return m};
const TAU=Math.PI*2,VCM=()=>new T.MeshLambertMaterial({vertexColors:true});
const S=(x,y,z,a,b,c,col,rx=0,ry=0,rz=0)=>[new T.SphereGeometry(1,q_(15),q_(10)),col,mat(x,y,z,a,b,c,rx,ry,rz)];
const B=(x,y,z,a,b,c,col,rx=0,ry=0,rz=0)=>[new T.BoxGeometry(1,1,1),col,mat(x,y,z,a,b,c,rx,ry,rz)];
const Cy=(x,y,z,r1,r2,h,col,rx=0,ry=0,rz=0,n=12)=>[new T.CylinderGeometry(r1,r2,h,n>4?q_(n):n),col,mat(x,y,z,1,1,1,rx,ry,rz)];
const Co=(x,y,z,r,h,col,rx=0,ry=0,rz=0)=>[new T.ConeGeometry(r,h,14),col,mat(x,y,z,1,1,1,rx,ry,rz)];
const Ca=(x,y,z,r,l,col,rx=0,ry=0,rz=0)=>[new T.CapsuleGeometry(r,l,q_(4),q_(9)),col,mat(x,y,z,1,1,1,rx,ry,rz)];
const To=(x,y,z,R,r,col,rx=0,ry=0,rz=0,arc=TAU)=>[new T.TorusGeometry(R,r,q_(6),q_(18),arc),col,mat(x,y,z,1,1,1,rx,ry,rz)];
/* un tube entre deux points */
const Tb=(a,b,r,col)=>{const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());return[new T.CapsuleGeometry(r,d.length(),2,q_(7)),col,new T.Matrix4().compose(u.add(v).multiplyScalar(.5),q,new T.Vector3(1,1,1))]};
const yeux=(x,y,z,r,c="#141414")=>[-1,1].flatMap(s=>[S(s*x,y,z,r,r*1.2,r*.7,c),S(s*x+r*.3,y+r*.45,z+r*.55,r*.36,r*.36,r*.36,"#ffffff")]);
const gros=(x,y,z,r,c="#141414")=>[-1,1].flatMap(s=>[S(s*x,y,z,r,r*1.15,r*.7,"#ffffff"),S(s*x*.93,y,z+r*.48,r*.55,r*.7,r*.4,c),S(s*x*.93+r*.2,y+r*.3,z+r*.82,r*.2,r*.2,r*.12,"#ffffff")]);

/* ---------- les têtes : le centre de la tête est à 0, rayon environ 0,36 ---------- */
const TETES={
 renard(){const o="#f07a26",w="#fff4e6";return[S(0,0,0,.36,.33,.34,o),S(0,-.1,.17,.25,.18,.24,w),S(0,-.07,.4,.09,.08,.1,w),S(0,-.03,.49,.045,.04,.04,"#1c1512"),S(.24,-.06,.1,.14,.16,.18,w),S(-.24,-.06,.1,.14,.16,.18,w),Co(.21,.36,-.02,.13,.34,o,0,0,-.2),Co(-.21,.36,-.02,.13,.34,o,0,0,.2),Co(.21,.34,.03,.075,.24,"#4a2a1c",0,0,-.2),Co(-.21,.34,.03,.075,.24,"#4a2a1c",0,0,.2),...yeux(.14,.06,.3,.05)]},
 panda(){const n="#20222a",w="#ffffff";return[S(0,0,0,.39,.35,.35,w),S(.28,.29,-.03,.13,.13,.1,n),S(-.28,.29,-.03,.13,.13,.1,n),S(.15,.03,.28,.1,.125,.07,n,0,.3,.45),S(-.15,.03,.28,.1,.125,.07,n,0,-.3,-.45),S(.14,.05,.345,.04,.045,.03,w),S(-.14,.05,.345,.04,.045,.03,w),S(.14,.05,.37,.022,.026,.015,n),S(-.14,.05,.37,.022,.026,.015,n),S(0,-.1,.32,.13,.09,.09,w),S(0,-.06,.41,.045,.032,.03,n)]},
 lion(){const j="#f2b03d",c="#a4521b",L=[S(0,0,-.06,.44,.44,.3,c)];for(let i=0;i<13;i++){const a=i/13*TAU;L.push(S(Math.cos(a)*.41,Math.sin(a)*.41,-.04,.13,.13,.15,i%2?c:"#c0692a"))}return[...L,S(0,0,.04,.33,.31,.31,j),S(.26,.27,.06,.09,.09,.06,j),S(-.26,.27,.06,.09,.09,.06,j),S(.075,-.11,.31,.1,.08,.09,"#ffe9c2"),S(-.075,-.11,.31,.1,.08,.09,"#ffe9c2"),S(0,-.04,.38,.055,.04,.04,"#5a2a16"),...yeux(.13,.07,.31,.046)]},
 grenouille(){const v="#58b83c",c="#dff2a8";return[S(0,-.03,0,.4,.29,.35,v),S(0,-.12,.08,.35,.17,.3,c),S(.2,.24,.08,.14,.14,.13,v),S(-.2,.24,.08,.14,.14,.13,v),...gros(.2,.26,.17,.105),To(0,-.04,.27,.17,.014,"#2c6b1e",.25,0,Math.PI,Math.PI)]},
 lapin(){const g="#cfd4e2",r="#ffb3c4";return[S(0,0,0,.34,.33,.33,g),S(.13,.58,-.05,.075,.33,.05,g,0,0,-.12),S(-.13,.58,-.05,.075,.33,.05,g,0,0,.12),S(.13,.58,-.015,.045,.26,.03,r,0,0,-.12),S(-.13,.58,-.015,.045,.26,.03,r,0,0,.12),S(.07,-.11,.28,.09,.075,.08,"#ffffff"),S(-.07,-.11,.28,.09,.075,.08,"#ffffff"),S(0,-.05,.35,.035,.028,.03,"#ff7f9b"),B(0,-.2,.33,.07,.08,.02,"#ffffff"),...yeux(.14,.06,.29,.05)]},
 requin(){const b="#5d86b5",w="#eef5fb",L=[S(0,.02,0,.35,.33,.36,b),S(0,-.1,.09,.31,.2,.33,w),S(0,.06,.3,.2,.13,.24,b),[new T.ConeGeometry(.17,.36,4),"#4c719c",mat(0,.42,-.1,.35,1,1,-.35)],...yeux(.24,.08,.22,.045)];for(let i=0;i<6;i++)L.push([new T.ConeGeometry(.032,.075,5),"#ffffff",mat(-.15+i*.06,-.08,.385-Math.abs(i-2.5)*.012,1,1,1,Math.PI)]);return L},
 poussin(){const j="#ffd83d",o="#ff8a1e";return[S(0,0,0,.36,.35,.35,j),Co(0,-.03,.42,.09,.2,o,1.57),S(0,.38,-.02,.045,.12,.045,j,.2,0,.3),S(.02,.37,-.06,.04,.11,.04,j,-.4,0,-.4),S(.24,-.08,.23,.07,.045,.04,"#ffb07a"),S(-.24,-.08,.23,.07,.045,.04,"#ffb07a"),...yeux(.15,.07,.3,.052)]},
 humain({peau="#e8b98f",coupe="court",cheveux="#3a2415"}={}){/* sous le casque, seuls le visage et les cheveux longs dépassent */if(coupe!="long")coupe="court";const L=[S(0,0,0,.33,.35,.33,peau),S(.33,-.02,0,.05,.08,.06,peau),S(-.33,-.02,0,.05,.08,.06,peau),S(0,-.04,.33,.04,.04,.04,peau),...yeux(.12,.04,.295,.045),To(0,-.12,.285,.075,.014,"#a4433a",.2,0,Math.PI,Math.PI),S(.125,.135,.3,.055,.014,.02,cheveux),S(-.125,.135,.3,.055,.014,.02,cheveux)];
  const cap=[new T.SphereGeometry(.355,22,14,0,TAU,0,1.65),cheveux,mat(0,.035,-.035,1,1.02,1,-.42)];
  if(coupe=="crete"){for(let i=0;i<7;i++){const a=-.55+i*.42;L.push(Co(0,Math.cos(a)*.42,-Math.sin(a)*.4+.02,.075,.26,cheveux,-a))}L.push([new T.SphereGeometry(.345,20,12,0,TAU,0,1.6),"#6b4a36",mat(0,.02,-.03,1,1,1,-.45)])}
  else L.push(cap);if(coupe=="afro")for(let i=0;i<26;i++){const y=1-1.25*(i+.5)/26,q=Math.sqrt(1-y*y),a=i*2.4,z=Math.sin(a)*q;if(z>.55&&y<.55)continue;L.push(S(Math.cos(a)*q*.4,y*.4+.06,z*.38-.05,.15,.15,.15,cheveux))}
  if(coupe=="long")for(let i=0;i<7;i++){const a=Math.PI*(1.0+i/6),x=Math.cos(a)*.29;L.push(Ca(x,-.2,Math.sin(a)*.24-.04,.09,.3,cheveux))}return L}};
/* casque de course du pilote : coque ouverte devant, visière relevée, bandes */
function casque(c,b){const Sp=(R,a,l,t,u,col,m=mat(0,.03,-.01))=>[new T.SphereGeometry(R,30,16,a,l,t,u),col,m],h=Math.PI/2;return fuse([Sp(.435,0,TAU,0,1.12,c),Sp(.435,h+.86,TAU-1.72,1.1,1.25,c),Sp(.41,0,TAU,0,1.12,"#1a1c22"),Sp(.41,h+.86,TAU-1.72,1.1,1.25,"#1a1c22"),Sp(.443,h+.75,.45,.0,1.1,b),Sp(.443,h-1.2,.45,.0,1.1,b),Sp(.443,-h-.17,.34,.0,2.3,b),To(0,-.235,.06,.36,.055,c,Math.PI/2),To(0,-.27,.02,.33,.04,"#1a1c22",Math.PI/2),
 [new T.SphereGeometry(.462,28,8,h-1.02,2.04,1.0,.52),"#2a3550",mat(0,.075,.02,1,1,1,-.3)],Cy(.435,.05,.02,.05,.05,.04,"#c4ccd6",0,0,Math.PI/2),Cy(-.435,.05,.02,.05,.05,.04,"#c4ccd6",0,0,Math.PI/2)])}
/* vraie fourrure : la tête est dessinée 5 fois, un peu plus grosse à chaque fois, en ne gardant que les bouts de poils */
const FOUR=["renard","lion","lapin","poussin","panda"];
function fourrure(g){const n=5,m=new T.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=s=>{s.vertexShader="attribute float aH;varying float vH;varying vec3 vP;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvP=position;vH=aH;transformed+=normal*aH*.04+vec3(0.,-aH*aH*.014,-aH*aH*.012);");s.fragmentShader="varying float vH;varying vec3 vP;\nfloat hf(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n"+s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n{if(max(vColor.r,max(vColor.g,vColor.b))<.03)discard;vec3 q=vP*88.;vec3 c=floor(q),f=fract(q)-.5;float a=hf(c);if(a<vH*.9+.05||length(f)>.62-.42*vH)discard;diffuseColor.rgb*=(.62+.5*vH)*(.86+.28*a);}")};m.customProgramCacheKey=()=>"four";
 const q=g.clone();q.setAttribute("aH",new T.InstancedBufferAttribute(new Float32Array(Array.from({length:n},(_,i)=>(i+1)/n)),1));const I=new T.InstancedMesh(q,m,n),M=new T.Matrix4();for(let i=0;i<n;i++)I.setMatrixAt(i,M);I.frustumCulled=false;return I}
export const PILOTES=[
 {id:"renard",nom:"Flamme",c:"#ff7a1e",m:"#ffffff",n:7},{id:"panda",nom:"Bambou",c:"#2fbf71",m:"#1d2333",n:4},{id:"lion",nom:"Crinière",c:"#e23b32",m:"#ffd400",n:9},{id:"grenouille",nom:"Nénuphar",c:"#7b3fc4",m:"#c8f06a",n:3},{id:"lapin",nom:"Zigzag",c:"#ff6b9d",m:"#ffffff",n:11},{id:"requin",nom:"Aileron",c:"#1f5fd0",m:"#7ff0ff",n:6},{id:"poussin",nom:"Piou-Piou",c:"#20b5c9",m:"#ffd400",n:2}];

const MAIN={renard:"#4a2a1c",panda:"#20222a",lion:"#f2b03d",grenouille:"#58b83c",lapin:"#cfd4e2",requin:"#5d86b5",poussin:"#ffd83d"};
function roue(r,l){const L=[[new T.CylinderGeometry(r,r,l,22),"#23262d",mat(0,0,0,1,1,1,0,0,Math.PI/2)],To(l*.32,0,0,r*.9,r*.13,"#2d3139",0,Math.PI/2),To(-l*.32,0,0,r*.9,r*.13,"#2d3139",0,Math.PI/2)];
 /* jantes en ballon de foot */
 for(const s of[-1,1]){L.push(S(s*l*.36,0,0,l*.24,r*.6,r*.6,"#ffffff"),[new T.CylinderGeometry(r*.2,r*.2,.02,5),"#1b1e24",mat(s*l*.605,0,0,1,1,1,0,0,Math.PI/2)]);for(let i=0;i<5;i++){const a=i/5*TAU;L.push([new T.CylinderGeometry(r*.13,r*.13,.02,5),"#1b1e24",mat(s*l*.5,Math.cos(a)*r*.46,Math.sin(a)*r*.46,1,1,1,0,0,Math.PI/2)])}}
 /* crampons du pneu, disque de frein */
 for(let i=0;i<22;i++){const a=i/22*TAU;for(const u of[-1,1])L.push([new T.BoxGeometry(l*.44,.022,r*.13),"#17191e",mat(u*l*.24,Math.cos(a+u*.07)*r*1.005,Math.sin(a+u*.07)*r*1.005,1,1,1,a+u*.07+0,u*.35,0)])}
 for(const s of[-1,1])L.push(To(s*l*.46,0,0,r*.63,r*.045,"#c4ccd6",0,Math.PI/2));
 return fuse(L)}
let gAv,gAr,gOm,mOm,gFl;
/* un kart complet. o : {tete, look, c = couleur du kart, m = couleur du maillot, n = numéro} */
export function kart(o){
 Q=o.fin||1;const g=new T.Group(),corps=new T.Group(),c=o.c,m=o.m,no="#23262d",bl="#ffffff",cl=new T.Color(c).lerp(new T.Color("#ffffff"),.35).getStyle(),so=new T.Color(c).multiplyScalar(.6).getStyle();g.add(corps);
 const L=[B(0,.27,-.02,1.05,.12,1.75,no),S(0,.38,.78,.4,.2,.62,c),S(0,.44,.62,.16,.2,.6,bl),Ca(.58,.38,-.02,.17,.75,c,Math.PI/2),Ca(-.58,.38,-.02,.17,.75,c,Math.PI/2),Ca(.745,.4,-.02,.035,.66,bl,Math.PI/2),Ca(-.745,.4,-.02,.035,.66,bl,Math.PI/2),
  Ca(0,.27,1.33,.085,.95,bl,0,0,Math.PI/2),Ca(0,.27,-1.12,.09,1.15,no,0,0,Math.PI/2),S(0,.42,-.72,.5,.24,.42,c),S(0,.5,-.8,.3,.24,.3,so),
  B(0,.72,-.43,.56,.62,.12,no,-.18),B(0,.46,-.15,.56,.1,.56,no),Cy(.27,.5,-1.05,.09,.11,.42,"#c4ccd6",-1.25),Cy(-.27,.5,-1.05,.09,.11,.42,"#c4ccd6",-1.25),Cy(.27,.565,-1.25,.065,.065,.02,"#2b1a12",-1.25),Cy(-.27,.565,-1.25,.065,.065,.02,"#2b1a12",-1.25),
  To(0,.86,.36,.17,.028,no,-1.0),Tb([0,.45,.66],[0,.84,.38],.03,no)];
 /* aileron avant, phares, rétros, moteur, bras de suspension, bande de course */
 const ch="#c4ccd6",fo="#3a3f49";L.push(B(0,.2,1.36,1.5,.035,.3,c,.12),B(.76,.27,1.36,.03,.17,.34,bl),B(-.76,.27,1.36,.03,.17,.34,bl),B(0,.245,1.3,1.44,.02,.1,no,.2));
 for(const s of[-1,1]){L.push(S(s*.25,.47,1.17,.085,.075,.06,no),S(s*.25,.475,1.2,.066,.058,.05,"#fffbe0"),Tb([s*.5,.62,.42],[s*.66,.78,.4],.016,no),B(s*.7,.8,.4,.16,.1,.045,c),B(s*.7,.8,.372,.135,.078,.01,"#bcd6ea"));
  for(const[y,z]of[[.25,.95],[.33,.72]])L.push(Tb([s*.3,y+.05,z],[s*.6,.29,.82],.02,fo));for(const z of[-.6,-.9])L.push(Tb([s*.4,.36,z],[s*.62,.35,-.76],.024,fo));L.push(Tb([s*.38,.42,.55],[s*.6,.3,.8],.028,"#e23b32"));
  L.push(B(s*.585,.555,-.02,.2,.012,.62,bl),B(s*.585,.562,-.02,.07,.012,.7,so));for(let i=0;i<4;i++)L.push(B(s*.17,.67-i*.045,-.82,.22,.018,.26,ch))}
 L.push(S(0,.505,.9,.075,.1,.42,so),B(0,.6,-.82,.2,.26,.24,fo),Cy(0,.76,-.82,.075,.09,.1,"#e23b32"),B(0,1.06,-.5,.32,.17,.1,no,-.18),Cy(.52,1.05,-.86,.008,.012,1.25,fo,-.08,0,0,5),B(0,.335,.2,.5,.02,.7,"#4a4f5a"));
 /* le petit but de foot, qui sert d'aileron */
 const y0=.42,y1=1.12,z=-1.0,w=.66;L.push(Tb([-w,y0,z],[-w,y1,z],.042,bl),Tb([w,y0,z],[w,y1,z],.042,bl),Tb([-w,y1,z],[w,y1,z],.042,bl),Tb([-w,y1,z],[-w*.92,y1-.06,z-.3],.024,bl),Tb([w,y1,z],[w*.92,y1-.06,z-.3],.024,bl),Tb([-w*.92,y1-.06,z-.3],[w*.92,y1-.06,z-.3],.024,bl));
 for(let i=1;i<9;i++){const x=-w+i*w/4.5;L.push(Cy(x,y1-.02,z-.15,.008,.008,.3,"#f2f6fa",1.38,0,0,4))}for(let i=1;i<3;i++)L.push(Cy(0,y1-.02-.018*i,z-.1*i,.008,.008,w*1.9,"#f2f6fa",0,0,Math.PI/2,4));
 /* le pilote : harnais, col, gants */
 for(const s of[-1,1])L.push(Tb([s*.13,1.12,.0],[s*.1,.72,.09],.026,"#23262d"));L.push(B(0,.8,.095,.1,.08,.03,ch),To(0,1.17,-.16,.12,.035,o.court||bl,1.45));
 const pe=o.main||MAIN[o.tete]||(o.look&&o.look.peau)||"#e8b98f";L.push(S(0,.86,-.17,.3,.36,.23,m),S(0,.6,-.08,.29,.16,.26,new T.Color(m).multiplyScalar(.75).getStyle()),S(.13,.5,.22,.1,.1,.32,o.court||bl),S(-.13,.5,.22,.1,.1,.32,o.court||bl));
 for(const s of[-1,1])L.push(S(s*.27,1.0,-.13,.12,.12,.12,m),Tb([s*.29,.98,-.1],[s*.31,.82,.1],.07,m),Tb([s*.31,.81,.1],[s*.17,.88,.34],.055,pe),S(s*.16,.9,.36,.082,.082,.082,"#f4f6f8"),To(s*.19,.875,.28,.052,.02,c,1.1));
 if(o.tete=="renard")L.push(S(.1,.75,-.62,.13,.13,.26,"#f07a26",.9),S(.13,.98,-.78,.09,.09,.13,"#fff4e6",.9));
 const me=new T.Mesh(fuse(L),peinture());me.castShadow=true;corps.add(me);
 const te=new T.Mesh(fuse(TETES[o.tete](o.look)),poils(o.tete=="humain"?.16:["renard","lion","lapin","poussin","panda"].includes(o.tete)?.5:.14));te.castShadow=true;te.position.set(0,1.45,-.12);te.scale.setScalar(1.02);corps.add(te);
 if(o.tete=="humain"){const q=new T.Mesh(casque(c,new T.Color(c).getHSL({}).l>.8?"#e23b32":"#ffffff"),peinture());q.material.side=T.DoubleSide;q.castShadow=true;te.add(q)}else if(FOUR.includes(o.tete)&&!o.leger)te.add(fourrure(te.geometry));
 /* plaque arrière et autocollants des côtés, dans une seule image */
 {const t=tex(toile(512,512,x=>{x.fillStyle="#fff";x.fillRect(0,0,512,328);x.lineWidth=32;x.strokeStyle=c;x.strokeRect(16,16,480,296);x.fillStyle="#12182a";x.textAlign="center";x.textBaseline="middle";x.font="800 284px 'Barlow Condensed','Arial Narrow',Arial,sans-serif";x.fillText(String(o.n),256,184);x.fillStyle="#fff";x.fillRect(0,344,512,168);x.fillStyle="#0b6b3f";x.font="800 80px 'Barlow Condensed','Arial Narrow',Arial,sans-serif";x.fillText("FOOT MAX +",210,434);x.fillStyle="#e23b32";x.fillRect(418,344,94,168);x.fillStyle="#fff";x.fillText(String(o.n),465,434)}));
  const pg=(w,h,v0,v1,m)=>{const q=new T.PlaneGeometry(w,h),u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,v0+(v1-v0)*u.getY(i));return[q,"#ffffff",m]},g2=fuse([pg(.62,.4,184/512,1,mat(0,.82,-1.06,1,1,1,0,Math.PI,0)),pg(.46,.135,0,168/512,mat(.797,.4,-.1,1,1,1,0,Math.PI/2,0)),pg(.46,.135,0,168/512,mat(-.797,.4,-.1,1,1,1,0,-Math.PI/2,0))]);
  corps.add(new T.Mesh(g2,new T.MeshLambertMaterial({map:t})))}
 {const q=Q;Q=1.3;gAv||=roue(.29,.25);gAr||=roue(.35,.32);Q=q}const mR=peinture(),R=[[-.66,.29,.82,gAv],[.66,.29,.82,gAv],[-.7,.35,-.76,gAr],[.7,.35,-.76,gAr]].map(([x,y,z,q])=>{const p=new T.Group(),w=new T.Mesh(q,mR);w.castShadow=true;p.position.set(x,y,z);p.add(w);g.add(p);return[p,w]});
 Q=1;
 /* ombre douce collée au sol */
 const om=new T.Mesh(gOm||=new T.PlaneGeometry(2.5,3.6).rotateX(-Math.PI/2),mOm||=new T.MeshBasicMaterial({map:tex(toile(64,64,x=>{const g=x.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,"#000000b8");g.addColorStop(.6,"#00000070");g.addColorStop(1,"#0000");x.fillStyle=g;x.fillRect(0,0,64,64)})),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));om.position.y=.05;om.renderOrder=1;g.add(om);
 /* flammes du turbo, bulle du gardien */
 const mF=new T.MeshBasicMaterial({color:"#ffb52e",vertexColors:true,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),fl=[-1,1].map(s=>{const f=new T.Mesh(gFl||=(()=>{const g=new T.ConeGeometry(.15,1,14,8,true).translate(0,.5,0),p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const q=1-p.getY(i),b=q**1.6;p.setX(i,p.getX(i)*(1+.35*Math.sin(q*3.1)));p.setZ(i,p.getZ(i)*(1+.35*Math.sin(q*3.1)));C.push(b*1.2,b*(.55+.65*q),b*(.3+.9*q*q))}g.setAttribute("color",new T.Float32BufferAttribute(C,3));return g})(),mF);f.rotation.x=-1.62;f.position.set(s*.27,.56,-1.22);f.visible=false;corps.add(f);return f});
 const bu=new T.Mesh(new T.SphereGeometry(1.75,24,16),new T.MeshStandardMaterial({color:"#6fe3ff",transparent:true,opacity:.28,roughness:.05,depthWrite:false,emissive:"#1b6f9a"}));bu.position.y=.75;bu.visible=false;g.add(bu);
 g.userData={ombre:om,corps,tete:te,roues:R,flammes:fl,mF,bulle:bu,matiere:me.material};return g}

/* ---------- les objets de la course ---------- */
export function pochette(){const t=tex(toile(256,340,x=>{const g=x.createLinearGradient(0,0,256,340);g.addColorStop(0,"#17c97b");g.addColorStop(.5,"#0b6b3f");g.addColorStop(1,"#ffd400");x.fillStyle=g;x.fillRect(0,0,256,340);x.fillStyle="#ffffff55";x.beginPath();x.moveTo(0,250);x.lineTo(256,70);x.lineTo(256,120);x.lineTo(0,300);x.fill();x.fillStyle="#fff";x.fillRect(0,0,256,16);x.fillRect(0,324,256,16);x.font="120px Arial";x.textAlign="center";x.textBaseline="middle";x.fillText("⚽",128,140);x.font="800 82px 'Barlow Condensed','Arial Narrow',Arial,sans-serif";x.fillStyle="#ffd400";x.strokeStyle="#07301f";x.lineWidth=12;x.strokeText("MAX +",128,262);x.fillText("MAX +",128,262)}));return[new T.BoxGeometry(1.15,1.5,.24),new T.MeshStandardMaterial({map:t,roughness:.3,emissive:"#ffffff",emissiveMap:t,emissiveIntensity:.35})]}
export const piece=()=>[fuse([[new T.CylinderGeometry(.44,.44,.11,24),"#ffc21a",mat(0,0,0,1,1,1,Math.PI/2)],[new T.CylinderGeometry(.33,.33,.13,24),"#ffe36b",mat(0,0,0,1,1,1,Math.PI/2)],[new T.CylinderGeometry(.13,.13,.15,5),"#c98a00",mat(0,0,0,1,1,1,Math.PI/2)]]),new T.MeshStandardMaterial({vertexColors:true,roughness:.28,emissive:"#8a5a00",emissiveIntensity:.5})];
export function carton(c){const o=new T.Mesh(new T.BoxGeometry(.7,1,.06),new T.MeshBasicMaterial({color:c,toneMapped:false}));o.visible=false;return o}
