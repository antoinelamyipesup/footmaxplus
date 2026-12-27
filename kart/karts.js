/* Foot Kart : les karts et les pilotes, fabriqués avec des formes simples. Ils regardent vers +z (leur droite est donc vers −x). */
import * as T from "../golf/three.min.js";
import{fuse,mat,tex,toile}from"../golf/monde.js?v=2";
const TAU=Math.PI*2,VCM=()=>new T.MeshLambertMaterial({vertexColors:true});
const S=(x,y,z,a,b,c,col,rx=0,ry=0,rz=0)=>[new T.SphereGeometry(1,15,10),col,mat(x,y,z,a,b,c,rx,ry,rz)];
const B=(x,y,z,a,b,c,col,rx=0,ry=0,rz=0)=>[new T.BoxGeometry(1,1,1),col,mat(x,y,z,a,b,c,rx,ry,rz)];
const Cy=(x,y,z,r1,r2,h,col,rx=0,ry=0,rz=0,n=12)=>[new T.CylinderGeometry(r1,r2,h,n),col,mat(x,y,z,1,1,1,rx,ry,rz)];
const Co=(x,y,z,r,h,col,rx=0,ry=0,rz=0)=>[new T.ConeGeometry(r,h,14),col,mat(x,y,z,1,1,1,rx,ry,rz)];
const Ca=(x,y,z,r,l,col,rx=0,ry=0,rz=0)=>[new T.CapsuleGeometry(r,l,4,9),col,mat(x,y,z,1,1,1,rx,ry,rz)];
const To=(x,y,z,R,r,col,rx=0,ry=0,rz=0,arc=TAU)=>[new T.TorusGeometry(R,r,6,18,arc),col,mat(x,y,z,1,1,1,rx,ry,rz)];
/* un tube entre deux points */
const Tb=(a,b,r,col)=>{const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());return[new T.CapsuleGeometry(r,d.length(),2,7),col,new T.Matrix4().compose(u.add(v).multiplyScalar(.5),q,new T.Vector3(1,1,1))]};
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
 humain({peau="#e8b98f",coupe="court",cheveux="#3a2415"}={}){const L=[S(0,0,0,.33,.35,.33,peau),S(.33,-.02,0,.05,.08,.06,peau),S(-.33,-.02,0,.05,.08,.06,peau),S(0,-.04,.33,.04,.04,.04,peau),...yeux(.12,.04,.295,.045),To(0,-.12,.285,.075,.014,"#a4433a",.2,0,Math.PI,Math.PI),S(.125,.135,.3,.055,.014,.02,cheveux),S(-.125,.135,.3,.055,.014,.02,cheveux)];
  const cap=[new T.SphereGeometry(.365,22,14,0,TAU,0,1.65),cheveux,mat(0,.035,-.035,1,1.02,1,-.42)];
  if(coupe=="crete"){for(let i=0;i<7;i++){const a=-.55+i*.42;L.push(Co(0,Math.cos(a)*.42,-Math.sin(a)*.4+.02,.075,.26,cheveux,-a))}L.push([new T.SphereGeometry(.345,20,12,0,TAU,0,1.6),"#6b4a36",mat(0,.02,-.03,1,1,1,-.45)])}
  else L.push(cap);if(coupe=="afro")for(let i=0;i<26;i++){const y=1-1.25*(i+.5)/26,q=Math.sqrt(1-y*y),a=i*2.4,z=Math.sin(a)*q;if(z>.55&&y<.55)continue;L.push(S(Math.cos(a)*q*.4,y*.4+.06,z*.38-.05,.15,.15,.15,cheveux))}
  if(coupe=="long")for(let i=0;i<7;i++){const a=Math.PI*(1.0+i/6),x=Math.cos(a)*.29;L.push(Ca(x,-.2,Math.sin(a)*.24-.04,.09,.3,cheveux))}return L}};
export const PILOTES=[
 {id:"renard",nom:"Flamme",c:"#ff7a1e",m:"#ffffff",n:7},{id:"panda",nom:"Bambou",c:"#2fbf71",m:"#1d2333",n:4},{id:"lion",nom:"Crinière",c:"#e23b32",m:"#ffd400",n:9},{id:"grenouille",nom:"Nénuphar",c:"#7b3fc4",m:"#c8f06a",n:3},{id:"lapin",nom:"Zigzag",c:"#ff6b9d",m:"#ffffff",n:11},{id:"requin",nom:"Aileron",c:"#1f5fd0",m:"#7ff0ff",n:6},{id:"poussin",nom:"Piou-Piou",c:"#20b5c9",m:"#ffd400",n:2}];

const MAIN={renard:"#4a2a1c",panda:"#20222a",lion:"#f2b03d",grenouille:"#58b83c",lapin:"#cfd4e2",requin:"#5d86b5",poussin:"#ffd83d"};
function roue(r,l){const L=[[new T.CylinderGeometry(r,r,l,22),"#23262d",mat(0,0,0,1,1,1,0,0,Math.PI/2)],To(l*.32,0,0,r*.9,r*.13,"#2d3139",0,Math.PI/2),To(-l*.32,0,0,r*.9,r*.13,"#2d3139",0,Math.PI/2)];
 /* jantes en ballon de foot */
 for(const s of[-1,1]){L.push(S(s*l*.36,0,0,l*.24,r*.6,r*.6,"#ffffff"),[new T.CylinderGeometry(r*.2,r*.2,.02,5),"#1b1e24",mat(s*l*.605,0,0,1,1,1,0,0,Math.PI/2)]);for(let i=0;i<5;i++){const a=i/5*TAU;L.push([new T.CylinderGeometry(r*.13,r*.13,.02,5),"#1b1e24",mat(s*l*.5,Math.cos(a)*r*.46,Math.sin(a)*r*.46,1,1,1,0,0,Math.PI/2)])}}
 return fuse(L)}
let gAv,gAr;
/* un kart complet. o : {tete, look, c = couleur du kart, m = couleur du maillot, n = numéro} */
export function kart(o){
 const g=new T.Group(),corps=new T.Group(),c=o.c,m=o.m,no="#23262d",bl="#ffffff",cl=new T.Color(c).lerp(new T.Color("#ffffff"),.35).getStyle(),so=new T.Color(c).multiplyScalar(.6).getStyle();g.add(corps);
 const L=[B(0,.27,-.02,1.05,.12,1.75,no),S(0,.38,.78,.4,.2,.62,c),S(0,.44,.62,.16,.2,.6,bl),Ca(.58,.38,-.02,.17,.75,c,Math.PI/2),Ca(-.58,.38,-.02,.17,.75,c,Math.PI/2),Ca(.745,.4,-.02,.035,.66,bl,Math.PI/2),Ca(-.745,.4,-.02,.035,.66,bl,Math.PI/2),
  Ca(0,.27,1.33,.085,.95,bl,0,0,Math.PI/2),Ca(0,.27,-1.12,.09,1.15,no,0,0,Math.PI/2),S(0,.42,-.72,.5,.24,.42,c),S(0,.5,-.8,.3,.24,.3,so),
  B(0,.72,-.43,.56,.62,.12,no,-.18),B(0,.46,-.15,.56,.1,.56,no),Cy(.27,.5,-1.05,.09,.11,.42,"#c4ccd6",-1.25),Cy(-.27,.5,-1.05,.09,.11,.42,"#c4ccd6",-1.25),Cy(.27,.565,-1.25,.065,.065,.02,"#2b1a12",-1.25),Cy(-.27,.565,-1.25,.065,.065,.02,"#2b1a12",-1.25),
  To(0,.86,.36,.17,.028,no,-1.0),Tb([0,.45,.66],[0,.84,.38],.03,no)];
 /* le petit but de foot, qui sert d'aileron */
 const y0=.42,y1=1.12,z=-1.0,w=.66;L.push(Tb([-w,y0,z],[-w,y1,z],.042,bl),Tb([w,y0,z],[w,y1,z],.042,bl),Tb([-w,y1,z],[w,y1,z],.042,bl),Tb([-w,y1,z],[-w*.92,y1-.06,z-.3],.024,bl),Tb([w,y1,z],[w*.92,y1-.06,z-.3],.024,bl),Tb([-w*.92,y1-.06,z-.3],[w*.92,y1-.06,z-.3],.024,bl));
 for(let i=1;i<9;i++){const x=-w+i*w/4.5;L.push(Cy(x,y1-.02,z-.15,.008,.008,.3,"#f2f6fa",1.38,0,0,4))}for(let i=1;i<3;i++)L.push(Cy(0,y1-.02-.018*i,z-.1*i,.008,.008,w*1.9,"#f2f6fa",0,0,Math.PI/2,4));
 /* le pilote */
 const pe=o.main||MAIN[o.tete]||(o.look&&o.look.peau)||"#e8b98f";L.push(S(0,.86,-.17,.3,.36,.23,m),S(0,.6,-.08,.29,.16,.26,new T.Color(m).multiplyScalar(.75).getStyle()),S(.13,.5,.22,.1,.1,.32,o.court||bl),S(-.13,.5,.22,.1,.1,.32,o.court||bl));
 for(const s of[-1,1])L.push(S(s*.27,1.0,-.13,.12,.12,.12,m),Tb([s*.29,.98,-.1],[s*.31,.82,.1],.07,m),Tb([s*.31,.81,.1],[s*.17,.88,.34],.055,pe),S(s*.16,.9,.36,.078,.078,.078,pe));
 if(o.tete=="renard")L.push(S(.1,.75,-.62,.13,.13,.26,"#f07a26",.9),S(.13,.98,-.78,.09,.09,.13,"#fff4e6",.9));
 const me=new T.Mesh(fuse(L),new T.MeshStandardMaterial({vertexColors:true,roughness:.42}));me.castShadow=true;corps.add(me);
 const te=new T.Mesh(fuse(TETES[o.tete](o.look)),VCM());te.castShadow=true;te.position.set(0,1.48,-.12);te.scale.setScalar(1.12);corps.add(te);
 const pl=new T.Mesh(new T.PlaneGeometry(.62,.4),new T.MeshLambertMaterial({map:tex(toile(256,164,x=>{x.fillStyle="#fff";x.fillRect(0,0,256,164);x.lineWidth=16;x.strokeStyle=c;x.strokeRect(8,8,240,148);x.fillStyle="#12182a";x.font="800 142px 'Barlow Condensed','Arial Narrow',Arial,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(String(o.n),128,92)}))}));pl.rotation.y=Math.PI;pl.position.set(0,.82,-1.06);corps.add(pl);
 gAv||=roue(.29,.25);gAr||=roue(.35,.32);const mR=VCM(),R=[[-.66,.29,.82,gAv],[.66,.29,.82,gAv],[-.7,.35,-.76,gAr],[.7,.35,-.76,gAr]].map(([x,y,z,q])=>{const p=new T.Group(),w=new T.Mesh(q,mR);w.castShadow=true;p.position.set(x,y,z);p.add(w);g.add(p);return[p,w]});
 /* flammes du turbo, bulle du gardien */
 const mF=new T.MeshBasicMaterial({color:"#ffb52e",transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),fl=[-1,1].map(s=>{const f=new T.Mesh(new T.ConeGeometry(.15,1,12).translate(0,.5,0),mF);f.rotation.x=-1.62;f.position.set(s*.27,.56,-1.22);f.visible=false;corps.add(f);return f});
 const bu=new T.Mesh(new T.SphereGeometry(1.75,24,16),new T.MeshStandardMaterial({color:"#6fe3ff",transparent:true,opacity:.28,roughness:.05,depthWrite:false,emissive:"#1b6f9a"}));bu.position.y=.75;bu.visible=false;g.add(bu);
 g.userData={corps,tete:te,roues:R,flammes:fl,mF,bulle:bu,matiere:me.material};return g}

/* ---------- les objets de la course ---------- */
export function pochette(){const t=tex(toile(256,340,x=>{const g=x.createLinearGradient(0,0,256,340);g.addColorStop(0,"#17c97b");g.addColorStop(.5,"#0b6b3f");g.addColorStop(1,"#ffd400");x.fillStyle=g;x.fillRect(0,0,256,340);x.fillStyle="#ffffff55";x.beginPath();x.moveTo(0,250);x.lineTo(256,70);x.lineTo(256,120);x.lineTo(0,300);x.fill();x.fillStyle="#fff";x.fillRect(0,0,256,16);x.fillRect(0,324,256,16);x.font="120px Arial";x.textAlign="center";x.textBaseline="middle";x.fillText("⚽",128,140);x.font="800 82px 'Barlow Condensed','Arial Narrow',Arial,sans-serif";x.fillStyle="#ffd400";x.strokeStyle="#07301f";x.lineWidth=12;x.strokeText("MAX +",128,262);x.fillText("MAX +",128,262)}));return[new T.BoxGeometry(1.15,1.5,.24),new T.MeshStandardMaterial({map:t,roughness:.3,emissive:"#ffffff",emissiveMap:t,emissiveIntensity:.35})]}
export const piece=()=>[fuse([[new T.CylinderGeometry(.44,.44,.11,24),"#ffc21a",mat(0,0,0,1,1,1,Math.PI/2)],[new T.CylinderGeometry(.33,.33,.13,24),"#ffe36b",mat(0,0,0,1,1,1,Math.PI/2)],[new T.CylinderGeometry(.13,.13,.15,5),"#c98a00",mat(0,0,0,1,1,1,Math.PI/2)]]),new T.MeshStandardMaterial({vertexColors:true,roughness:.28,emissive:"#8a5a00",emissiveIntensity:.5})];
export const plot=()=>new T.Mesh(fuse([B(0,.06,0,1,.12,1,"#ff6a13"),[new T.CylinderGeometry(.1,.38,1.1,18),"#ff6a13",mat(0,.66,0)],[new T.CylinderGeometry(.205,.275,.24,18),"#ffffff",mat(0,.74,0)],[new T.CylinderGeometry(.12,.16,.13,18),"#ffffff",mat(0,1.05,0)]]),VCM());
export function carton(c){const o=new T.Mesh(new T.BoxGeometry(.7,1,.06),new T.MeshBasicMaterial({color:c,toneMapped:false}));o.visible=false;return o}
