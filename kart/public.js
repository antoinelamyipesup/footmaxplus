/* Foot Kart : le public. De vraies silhouettes de personnes (tête, cheveux, visage, bras, jambes, habits de toutes les couleurs)
   qui applaudissent, lèvent les bras et sautent. De près on dessine le modèle détaillé, de loin un modèle simple. */
import * as T from "../golf/three.min.js";
import{fuse,mat,TEMPS}from"../golf/monde.js?v=5";
/* couleurs repères : chaque partie du corps a un numéro, la vraie couleur est choisie pour chaque personne */
const HAUT="#ff0000",BAS="#00ff00",PEAU="#0000ff",CHEV="#ffff00",CHAU="#ff00ff",ACC="#00ffff",NOIR="#000000",BLANC="#ffffff",PART=[HAUT,BAS,PEAU,CHEV,CHAU,ACC,NOIR,BLANC];
const S=(x,y,z,a,b,c,col,n=8,m=6)=>[new T.SphereGeometry(1,n,m),col,mat(x,y,z,a,b,c)];
const B=(x,y,z,a,b,c,col,rx=0,ry=0,rz=0)=>[new T.BoxGeometry(1,1,1),col,mat(x,y,z,a,b,c,rx,ry,rz)];
const Cy=(x,y,z,r1,r2,h,col,rx=0,ry=0,rz=0,n=7,sz=1)=>[new T.CylinderGeometry(r1,r2,h,n),col,mat(x,y,z,1,1,sz,rx,ry,rz)];
const EP=[.222,1.42];/* l'épaule : les bras tournent autour */
/* fabrique une personne. o : fin (modèle détaillé), femme, coiffe (0 court, 1 long, 2 queue de cheval, 3 chauve et barbu, 4 casquette), long (manches longues), short, jupe, veste, echarpe, lunettes, drapeau */
function personne(o){const f=o.fin,L=[],ep=o.femme?.172:.19,jb=o.short||o.jupe?PEAU:BAS,T_=[];/* T_ = tête, A = bras */
 if(f){for(const c of[-1,1])L.push(B(c*.102,.04,.05,.09,.08,.26,CHAU,0,c*.16,0),Cy(c*.1,.3,-.005,.052,.038,.44,jb,.03,0,0,6),Cy(c*.096,.7,.004,o.jupe?.062:o.femme?.086:.082,.055,.46,o.jupe?PEAU:BAS,-.03,0,c*.02,6));
  L.push(S(0,.94,0,o.femme?.178:.163,.115,.118,BAS,7,4));if(o.jupe)L.push(Cy(0,.77,0,.15,.23,.4,BAS,0,0,0,10,.86));
  L.push(Cy(0,1.07,0,.152,o.femme?.15:.158,.27,HAUT,0,0,0,8,.66),Cy(0,1.32,.004,ep,.15,.25,HAUT,0,0,0,8,.69),S(0,1.445,0,ep+.012,.052,.112,HAUT,8,3));if(o.femme)L.push(S(0,1.3,.062,.13,.075,.07,HAUT,6,4));
  for(const c of[-1,1])L.push(S(c*(ep+.028),1.412,0,.062,.068,.066,HAUT,5,3));
  if(o.veste)L.push(B(0,1.2,.103,.075,.5,.016,ACC),B(-.055,1.4,.098,.05,.1,.02,HAUT,0,0,.5),B(.055,1.4,.098,.05,.1,.02,HAUT,0,0,-.5));
  if(o.echarpe)L.push(Cy(0,1.475,0,.078,.088,.065,ACC,0,0,0,8),B(.055,1.33,.108,.055,.26,.018,ACC,0,0,.06));
  L.push(Cy(0,1.5,0,.043,.05,.1,PEAU,0,0,0,7));
  T_.push(S(0,1.635,.005,.1,.125,.11,PEAU,9,7),S(-.036,1.652,.099,.012,.008,.008,NOIR,5,3),S(.036,1.652,.099,.012,.008,.008,NOIR,5,3),B(-.036,1.674,.1,.034,.007,.01,CHEV,0,0,.08),B(.036,1.674,.1,.034,.007,.01,CHEV,0,0,-.08),S(0,1.622,.108,.013,.024,.02,PEAU,5,3),B(0,1.582,.1,.04,.008,.012,"#8a3a3a"),S(-.1,1.635,0,.016,.028,.02,PEAU,4,2),S(.1,1.635,0,.016,.028,.02,PEAU,4,2));
  const co=o.coiffe||0,calotte=(c,th=1.75,rx=-.42)=>[new T.SphereGeometry(.109,9,4,0,6.2832,0,th),c,mat(0,1.648,-.009,1.02,1.16,1.1,rx)];
  if(co==4)T_.push([new T.SphereGeometry(.112,9,4,0,6.2832,0,1.45),ACC,mat(0,1.665,-.002,1,1.02,1.06)],B(0,1.677,.128,.15,.016,.1,ACC,.12),[new T.SphereGeometry(.108,8,3,0,6.2832,1.2,1),CHEV,mat(0,1.64,-.012,1,1.1,1.05,-.5)]);
  else if(co==3)T_.push(calotte(CHEV,.9,-1.25),S(0,1.572,.055,.088,.062,.072,CHEV,8,5));
  else T_.push(calotte(CHEV));
  if(co==1)T_.push(S(0,1.5,-.072,.102,.19,.062,CHEV,6,4),S(-.088,1.56,-.012,.034,.13,.06,CHEV,4,3),S(.088,1.56,-.012,.034,.13,.06,CHEV,4,3));
  if(co==2)T_.push(S(0,1.6,-.125,.04,.1,.045,CHEV,6,5));
  if(o.lunettes)T_.push(B(0,1.652,.101,.118,.024,.012,NOIR))}
 else{for(const c of[-1,1])L.push(Cy(c*.095,.46,0,.085,.06,.92,o.jupe?PEAU:BAS,0,0,0,3));if(o.jupe)L.push(Cy(0,.78,0,.14,.21,.38,BAS,0,0,0,5,.8));L.push(Cy(0,1.2,0,ep,.15,.5,HAUT,0,0,0,5,.64));
  T_.push([new T.SphereGeometry(.108,6,4),PEAU,mat(0,1.62,0,1,1.25,1.08)],[new T.SphereGeometry(.118,6,2,0,6.2832,0,1.5),o.coiffe==4?ACC:CHEV,mat(0,1.64,-.014,1,1.15,1.1,-.4)]);if(o.coiffe==1)T_.push(B(0,1.5,-.085,.17,.24,.06,CHEV))}
 const A=[];for(const c of[-1,1]){const x=ep+.036,l=f?[Cy(c*(x+.008),1.27,0,.05,.042,.32,HAUT,0,0,c*.08,6),Cy(c*(x+.024),.985,.03,.042,.031,.3,o.long?HAUT:PEAU,-.2,0,c*.02,6),S(c*(x+.028),.835,.062,.034,.05,.027,PEAU,5,3)]:[Cy(c*(x+.012),1.13,.01,.05,.036,.62,o.long?HAUT:PEAU,-.06,0,c*.07,3)];
  if(c>0&&o.drapeau)l.push(Cy(x+.028,.4,.062,.013,.013,.92,BLANC,0,0,0,4),B(x+.028-.23,.1,.062,.44,.3,.012,ACC));for(const q of l)A.push([...q,c])}
 for(const q of T_)q[3]=2;const tout=[...L,...T_,...A];
 /* on range : position, normale, numéro de partie (pt), et br = bras gauche −1, bras droit 1, tête 2 */
 const g=fuse(tout.map(q=>[q[0],q[1],q[2]])),col=g.attributes.color,N=col.count,pt=new Float32Array(N),br=new Float32Array(N);let i=0;
 for(const q of tout){const k=(q[0].index?q[0].index.count:q[0].attributes.position.count);let b=PART.indexOf(q[1]);if(b<0)b=8;for(let j=0;j<k;j++,i++){pt[i]=b;br[i]=q[3]||0}}
 /* une couleur fixe (la bouche) reste dans « color » ; les autres parties la laissent blanche */
 for(let j=0;j<N;j++)if(pt[j]<8)col.setXYZ(j,1,1,1);
 g.deleteAttribute("uv");g.setAttribute("pt",new T.BufferAttribute(pt,1));g.setAttribute("br",new T.BufferAttribute(br,1));return g}
/* la matière : choisit les couleurs de chaque personne, fait bouger les bras et le corps, et tourne la tête vers les karts (uK) */
export const REGARD={value:new T.Vector2(1e5,1e5)};
function matiere(){const m=new T.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=s=>{s.uniforms.uT=TEMPS;s.uniforms.uK=REGARD;
 s.vertexShader=`attribute float pt,br;attribute vec3 cHaut,cBas,cPeau,cChev,cAcc;attribute vec2 an;uniform float uT;uniform vec2 uK;varying vec3 vPers;mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}mat3 rZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}\n`+s.vertexShader
  .replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
   /* an.x = décalage de chacun, an.y = envie de bouger (0 calme, 1 supporter déchaîné, 2 = agite un drapeau sans arrêt) */
   float ph=an.x*6.2832,tp=uT*.11+an.x*7.,cyc=fract(tp),mode=floor(fract(an.x*3.7+floor(tp)*.37)*4.),act=smoothstep(0.,.12,cyc)*smoothstep(1.,.85,cyc)*step(.5,an.y+fract(an.x*5.3+floor(tp)*.61)*.8-.35);
   if(an.y>1.5){mode=3.;act=1.;}
   float saut=0.,ax=0.,az=0.,ay=0.,cote=sign(br),h1=fract(an.x*13.7),h2=fract(an.x*29.3);
   if(mode<1.){ax=-2.75+.25*sin(uT*9.+ph);az=.25+.2*sin(uT*9.+ph);saut=abs(sin(uT*5.+ph))*.16;}
   else if(mode<2.){ax=-1.15;ay=-.36-.2*sin(uT*15.+ph);}
   else if(mode<3.){ax=cote>0.?-2.9:-.1;az=cote>0.?.5*sin(uT*7.+ph):.0;}
   else{ax=cote>0.?-2.5+.3*sin(uT*5.+ph):-.15;az=cote>0.?.6*sin(uT*5.+ph):0.;}
   /* au repos : les bras pendent un peu en avant et écartés, jamais deux personnes pareilles */
   ax=mix(-.04-.28*h1+.03*sin(uT*1.1+ph),ax,act);az=mix(.03+.1*h2,az,act);ay*=act;saut*=act;mat3 RB=rZ(-az*cote)*rY(ay*cote)*rX(ax);
   /* la tête suit les karts */
   vec3 pw=(modelMatrix*instanceMatrix*vec4(0.,1.6,0.,1.)).xyz;vec2 fz=normalize((modelMatrix*instanceMatrix*vec4(0.,0.,1.,0.)).xz),dk=uK-pw.xz;float rel=atan(dk.x,dk.y)-atan(fz.x,fz.y);rel=mod(rel+3.14159,6.28318)-3.14159;
   float yaw=clamp(rel,-1.15,1.15)*smoothstep(110.,45.,length(dk))+(h2-.5)*.5*smoothstep(45.,110.,length(dk));mat3 RT=rY(yaw);
   if(abs(br)==1.)objectNormal=RB*objectNormal;else if(br>1.5)objectNormal=RT*objectNormal;`)
  .replace("#include <begin_vertex>",`#include <begin_vertex>
   if(abs(br)==1.){vec3 pv=vec3(${EP[0]}*cote,${EP[1]},0.);transformed=pv+RB*(transformed-pv);}else if(br>1.5){vec3 pv=vec3(0.,1.5,0.);transformed=pv+RT*(transformed-pv);}
   transformed.y+=saut;transformed.x+=sin(uT*1.3+ph)*.014*transformed.y;
   vPers=pt<.5?cHaut:pt<1.5?cBas:pt<2.5?cPeau:pt<3.5?cChev:pt<4.5?vec3(.07,.07,.09):pt<5.5?cAcc:pt<6.5?vec3(.03):vec3(1.);vPers*=.74+.26*smoothstep(0.,1.5,position.y);`);
 s.fragmentShader="varying vec3 vPers;\n"+s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb*=vPers;")};m.customProgramCacheKey=()=>"public";return m}
const PEAUX=["#f6d3b4","#eec39f","#dba77c","#b97a50","#8d5a36","#5f3a22"],CHEVX=["#1c1512","#2e1f16","#4a2f1c","#6b4423","#a86f32","#d9b45c","#8c8c8c","#b03a1e","#e6e0d2"],
 HAUTS=["#f2f2f0","#20242e","#c8ccd2","#2c4a7a","#7a2f2f","#3f6b4a","#e0b23a","#d8632e","#8a5fb0","#5a9fd0","#e06a8f","#3a3f47"],BASX=["#2f4468","#1f2a44","#20242e","#4a4f58","#8a7a60","#6f5a48","#3f6b8f","#d9d2c0"];
/* X = outils de decor.js ; rend peuple(liste, options) et la mise à jour selon la caméra */
export function creerPublic({add,r,th,leger}){const M_=matiere(),G={},geo=(k,o)=>G[k]||=personne(o),groupes=[],equipe=[th.bord[0],th.panneau[1],th.panneau[0],"#ffd400"];
 const modeles=[["h",{}],["f",{femme:1,coiffe:1,long:1}],["hc",{coiffe:4,short:1}],["fj",{femme:1,coiffe:2,jupe:1,echarpe:1}],["hv",{coiffe:3,long:1,veste:1,lunettes:1}],["hd",{drapeau:1,long:1,echarpe:1}]];
 const maille=(g0,L)=>{const g=new T.BufferGeometry();for(const n of["position","normal","color","pt","br"])g.setAttribute(n,g0.attributes[n]);const n=L.length,A={cHaut:[],cBas:[],cPeau:[],cChev:[],cAcc:[]},an=new Float32Array(n*2),c=new T.Color();
  L.forEach((p,i)=>{for(const k in A){c.set(p[k]);A[k].push(c.r,c.g,c.b)}an[i*2]=p.ph;an[i*2+1]=p.en});for(const k in A)g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(A[k]),3));g.setAttribute("an",new T.InstancedBufferAttribute(an,2));
  const I=new T.InstancedMesh(g,M_,n),O=new T.Object3D();L.forEach((p,i)=>{O.position.set(p.x,p.y,p.z);O.rotation.set(0,p.a||0,0);O.scale.set(p.s*p.gr,p.s,p.s*p.gr);O.updateMatrix();I.setMatrixAt(i,O.matrix)});I.frustumCulled=false;return add(I)};
 /* habille une personne : officiel = commissaire en orange */
 const habille=(p,o)=>{const q=r();p.ph=r();p.gr=.92+r()*.2;p.s=r()<.1?.74:.93+r()*.12;p.cPeau=PEAUX[r()*r()*6|0];p.cChev=CHEVX[r()*9|0];p.cAcc=equipe[r()*4|0];
  if(o.officiel){p.cHaut=p.cBas="#f26a1b";p.cAcc=o.drapeau||"#ffd400";p.en=2;p.k=5;p.s=1;return p}
  p.cHaut=q<(o.supporters??.45)?equipe[r()*3|0]:HAUTS[r()*12|0];p.cBas=BASX[r()*8|0];p.en=o.calme?r()*.5:r();p.k=q<.07&&!o.calme?5:(r()*5|0);if(p.k==5){p.cAcc=equipe[r()*2|0];p.en=2}return p};
 /* un groupe : on y met le modèle détaillé et le modèle simple, un seul des deux est dessiné */
 const peuple=(L,o={})=>{if(!L.length)return;L.forEach(p=>habille(p,o));let x=0,y=0,z=0;for(const p of L){x+=p.x;y+=p.y;z+=p.z}x/=L.length;y/=L.length;z/=L.length;let R=0;for(const p of L)R=Math.max(R,Math.hypot(p.x-x,p.z-z));
  const pres=leger||o.pres<0?[]:modeles.map(([k,m],i)=>{const l=L.filter(p=>p.k==i);return l.length?maille(geo(k,{...m,fin:1}),l):null}).filter(Boolean),loin=[];
  for(const[i,k,m]of[[0,"h0",{long:1}],[1,"f0",{femme:1,coiffe:1,long:1}],[2,"c0",{coiffe:4}]]){const l=L.filter(p=>(p.k==1||p.k==3?1:p.k==2?2:0)==i);if(l.length)loin.push(maille(geo(k,m),l))}
  groupes.push({x,y,z,R,pres,loin,o})};
 const v=new T.Vector3(),mat=new T.Matrix4(),PL=new Float32Array(16);
 /* les 4 côtés du champ de la caméra : un groupe entièrement dehors n'est pas dessiné */
 const champ=cam=>{const e=mat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements;for(let i=0;i<4;i++){const k=i>>1,sg=i&1?-1:1,a=e[3]+sg*e[k],b=e[7]+sg*e[4+k],c=e[11]+sg*e[8+k],d=e[15]+sg*e[12+k],n=Math.hypot(a,b,c)||1;PL[i*4]=a/n;PL[i*4+1]=b/n;PL[i*4+2]=c/n;PL[i*4+3]=d/n}},
  dedans=(x,y,z,R)=>{for(let i=0;i<16;i+=4)if(PL[i]*x+PL[i+1]*y+PL[i+2]*z+PL[i+3]<-R)return false;return true};
 /* on ne dessine que les groupes devant la caméra : le détaillé de près, le simple plus loin */
 return{peuple,vue(cam){champ(cam);for(const g of groupes){const d=v.set(g.x,g.y,g.z).sub(cam.position).length()-g.R,vu=d<(leger?150:330)&&dedans(g.x,g.y+1.2,g.z,g.R+3.5),p=d<(g.o.pres||30)&&g.pres.length>0;for(const m of g.pres)m.visible=vu&&p;for(const m of g.loin)m.visible=vu&&!p}},nombre:()=>groupes.reduce((a,g)=>a+g.loin.reduce((b,m)=>b+m.count,0),0)}}

/* ---- la vie autour de la piste : commissaires, caméras de télé, flashs des photos, feux de départ, écran géant, hélicoptère, oiseaux ---- */
const POL="'Barlow Condensed','Arial Narrow',Arial,sans-serif";
export function vie(X){const{M,P,C,th,r,add,poser,debout,sousT,EB,gens,PUB,leger}=X,L_=P.L,o3={},VC=()=>new T.MeshLambertMaterial({vertexColors:true}),Bas=o=>new T.MeshBasicMaterial({toneMapped:false,...o});
 const libre=s=>!sousT(s)&&!P.fourche(s)&&!(P.ponton(s)>0);
 /* commissaires de piste : en orange, sur un petit poste, ils agitent un drapeau */
 {const Lc=[],Lp=[];let j=0;for(let s=70;s<L_-40;s+=118+r()*50){if(!libre(s)||!libre(s+6))continue;const c=j++%2?-1:1;P.pos(s,c*(EB(s)+1.5),o3);const y=M.haut(o3.x,o3.z);Lp.push({x:o3.x,z:o3.z,y,a:o3.a+c*Math.PI/2});Lc.push({x:o3.x,z:o3.z,y:y+.34,a:o3.a+c*Math.PI/2-c*.5})}
  poser(fuse([B(0,.17,0,1.7,.34,1.5,"#8c9199"),B(0,.8,.7,1.7,.12,.06,"#f26a1b"),B(0,.52,.7,1.7,.12,.06,"#f4f4f0"),B(-.82,.6,.7,.06,.9,.06,"#d0d4da"),B(.82,.6,.7,.06,.9,.06,"#d0d4da"),B(.6,.62,-.5,.34,.5,.34,"#c8322a")]),VC(),Lp,debout,1);PUB.peuple(Lc,{officiel:true,pres:1e9,drapeau:"#ffd400"})}
 /* caméras de télévision sur trépied, avec leur cadreur */
 {const Lt=[],Lg=[];for(const f of[.035,.3,.55,.78]){const s=f*L_;if(!libre(s))continue;const c=Lt.length%2?1:-1;P.pos(s,c*(EB(s)+1.3),o3);const y=M.haut(o3.x,o3.z),a=o3.a+c*Math.PI/2-c*.6;Lt.push({x:o3.x,z:o3.z,y,a});Lg.push({x:o3.x-Math.sin(a)*.55+Math.cos(a)*.25,z:o3.z-Math.cos(a)*.55-Math.sin(a)*.25,y,a})}
  const pied=(a)=>Cy(Math.sin(a)*.3,.62,Math.cos(a)*.3,.022,.022,1.36,"#2a2d33",-Math.cos(a)*.45,0,Math.sin(a)*.45,5);
  poser(fuse([pied(0),pied(2.1),pied(4.2),Cy(0,1.28,0,.05,.05,.12,"#1c1e22",0,0,0,6),B(0,1.5,.02,.26,.3,.6,"#30343b"),Cy(0,1.5,.42,.11,.085,.26,"#16181c",Math.PI/2,0,0,10),Cy(0,1.5,.56,.12,.12,.04,"#3d6f9a",Math.PI/2,0,0,10),B(0,1.72,-.1,.1,.12,.3,"#1c1e22"),B(.17,1.52,.05,.04,.2,.36,"#e2332b")]),VC(),Lt,debout,1);PUB.peuple(Lg,{calme:1,pres:1e9,supporters:0})}
 /* flashs des appareils photo dans les tribunes */
 if(gens.length>40){const n=Math.min(260,gens.length/5|0),p=new Float32Array(n*3),ph=new Float32Array(n);for(let i=0;i<n;i++){const g=gens[r()*gens.length|0];p.set([g.x,g.y+1.5,g.z],i*3);ph[i]=r()}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("ph",new T.BufferAttribute(ph,1));
  const m=new T.ShaderMaterial({uniforms:{uT:TEMPS},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:"attribute float ph;uniform float uT;varying float vA;void main(){float f=fract(uT*(.16+ph*.1)+ph*17.);vA=smoothstep(0.,.008,f)*smoothstep(.035,.012,f);vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(26.,(vA>0.?340.:0.)/-mv.z);}",fragmentShader:"varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,.92,smoothstep(.5,.0,d)*vA);}"});
  const o=add(new T.Points(g,m));o.frustumCulled=false}
 /* feux de départ et écran géant, accrochés au grand but de la ligne de départ */
 {const g=new T.Group(),h=7.4;P.pos(1.5,0,o3);g.position.set(o3.x,o3.y,o3.z);g.rotation.y=o3.a;add(g);
  const bo=new T.Mesh(fuse([B(0,5.02,-.42,5.4,.62,.3,"#15171b"),B(-2.4,5.4,-.42,.08,.3,.08,"#15171b"),B(2.4,5.4,-.42,.08,.3,.08,"#15171b"),B(0,h+1.75,-.2,11.6,3.1,.3,"#15171b"),B(-4.5,h+.2,-.2,.3,.6,.3,"#2a2d33"),B(4.5,h+.2,-.2,.3,.6,.3,"#2a2d33")]),VC());g.add(bo);
  const lampes=[];for(let i=0;i<5;i++){const m=Bas({color:"#2a0d0d"}),d=new T.Mesh(new T.CircleGeometry(.21,18),m);d.position.set((i-2)*1,5.02,-.58);d.rotation.y=Math.PI;g.add(d);lampes.push(m)}
  /* n = 3, 2, 1 : les feux rouges s'allument ; 0 = tout vert ; −1 = éteint */
  let tv=0;M.feux=n=>{lampes.forEach((m,i)=>m.color.set(n<0?"#2a0d0d":n==0?"#35ff6a":i<(4-n)*2-1?"#ff2a1a":"#2a0d0d"));tv=n==0?3:0};M.anime.push(()=>{if(tv>0&&(tv-=1/60)<=0)M.feux(-1)});
  const E=document.createElement("canvas");E.width=768;E.height=192;const e=E.getContext("2d"),t=new T.CanvasTexture(E);t.colorSpace=T.SRGBColorSpace;
  const pl=new T.Mesh(new T.PlaneGeometry(11.2,2.8),Bas({map:t}));pl.position.set(0,h+1.75,-.37);pl.rotation.y=Math.PI;g.add(pl);
  /* écran : un titre et une ligne (le classement en direct) */
  let avant="";M.ecran=(titre,ligne)=>{const k=titre+"|"+ligne;if(k==avant)return;avant=k;e.fillStyle="#05070b";e.fillRect(0,0,768,192);e.textAlign="center";e.textBaseline="middle";e.fillStyle="#ffd400";e.font=`800 92px ${POL}`;e.fillText(titre,384,62,740);e.fillStyle="#f4f6f8";e.font=`700 58px ${POL}`;e.fillText(ligne,384,148,740);
   e.fillStyle="#05070b";for(let y=0;y<192;y+=4)e.fillRect(0,y,768,1);for(let x=0;x<768;x+=4)e.fillRect(x,0,1,192);t.needsUpdate=true};M.ecran("FOOT KART",C.nom.toUpperCase())}
 /* hélicoptère de la télé : il suit la course de haut */
 if(!leger){const g=new T.Group(),bl="#eef1f4",ro="#d8322a",corps=new T.Mesh(fuse([S(0,0,0,1.05,1.05,2.1,bl,12,8),S(0,.12,1.05,.86,.8,1.1,"#18222e",10,7),Cy(0,.25,-3.1,.16,.34,3.6,bl,Math.PI/2,0,0,8),B(0,.9,-4.7,.08,1.3,.7,ro,.3),B(0,.25,-4.6,1.5,.07,.45,ro),Cy(0,1.15,0,.1,.1,.5,"#30343b"),B(0,-.2,0,2.14,.3,1.6,ro),Cy(-.85,-1.25,.1,.05,.05,3,"#30343b",Math.PI/2),Cy(.85,-1.25,.1,.05,.05,3,"#30343b",Math.PI/2),Cy(-.85,-.95,.7,.04,.04,.6,"#30343b"),Cy(.85,-.95,.7,.04,.04,.6,"#30343b"),Cy(-.85,-.95,-.5,.04,.04,.6,"#30343b"),Cy(.85,-.95,-.5,.04,.04,.6,"#30343b"),S(0,-.75,1.5,.3,.3,.3,"#16181c",8,6)]),VC());g.add(corps);
  const rot=new T.Mesh(fuse([B(0,0,0,10.5,.05,.34,"#22252b"),B(0,0,0,.34,.05,10.5,"#22252b")]),VC());rot.position.y=1.42;g.add(rot);const disque=new T.Mesh(new T.CircleGeometry(5.3,24),new T.MeshBasicMaterial({color:"#20242a",transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false}));disque.rotation.x=-Math.PI/2;disque.position.y=1.44;g.add(disque);
  const rq=new T.Mesh(fuse([B(0,0,0,.05,1.5,.14,"#22252b"),B(0,0,0,.05,.14,1.5,"#22252b")]),VC());rq.position.set(.14,.9,-4.75);g.add(rq);const feu=new T.Mesh(new T.SphereGeometry(.16,8,6),Bas({color:"#ff2a1a"}));feu.position.set(0,-1.02,-.6);g.add(feu);
  g.scale.setScalar(1.15);g.position.set(P.x[0],60,P.z[0]);add(g);M.helico=g;let init=false;const v=new T.Vector3();
  /* M.cible = le kart suivi (donné par le jeu) */
  M.anime.push((t,cam)=>{const k=M.cible;rot.rotation.y=t*31;rq.rotation.x=t*40;feu.visible=Math.sin(t*6)>0;if(!k)return;const a=k.ma??k.a??0;v.set(k.x+Math.sin(a)*62-Math.cos(a)*24+Math.sin(t*.31)*9,k.y+31+Math.sin(t*.47)*2.5,k.z+Math.cos(a)*62+Math.sin(a)*24+Math.cos(t*.27)*9);
   if(!init){g.position.copy(v);init=true}const av=g.position.clone();g.position.lerp(v,.012);const dx=g.position.x-av.x,dz=g.position.z-av.z,vi=Math.hypot(dx,dz);if(vi>.01){let da=Math.atan2(dx,dz)-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*.04}g.rotation.x=Math.min(.3,vi*.35);g.rotation.z=Math.sin(t*.9)*.04})}
 /* oiseaux : une petite bande qui tourne au-dessus du circuit */
 if(C.id!="neige"&&C.id!="ville"){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<P.N;i+=8){x0=Math.min(x0,P.x[i]);x1=Math.max(x1,P.x[i]);z0=Math.min(z0,P.z[i]);z1=Math.max(z1,P.z[i])}
  const n=11,p=[],ai=[],ph=[];for(let i=0;i<n;i++){const bx=(r()-.5)*16,by=(r()-.5)*5,bz=(r()-.5)*16,f=r()*6.3;for(const c of[-1,1]){p.push(bx,by,bz+.28,bx,by,bz-.28,bx+c*1.05,by,bz-.1);ai.push(0,0,1);ph.push(f,f,f)}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("ai",new T.Float32BufferAttribute(ai,1));g.setAttribute("ph",new T.Float32BufferAttribute(ph,1));
  const m=new T.ShaderMaterial({uniforms:{uT:TEMPS},side:T.DoubleSide,vertexShader:"attribute float ai,ph;uniform float uT;void main(){vec3 q=position;q.y+=ai*sin(uT*8.+ph)*.55;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(.09,.09,.11,1.);}"});
  const o=add(new T.Mesh(g,m));o.frustumCulled=false;const cx=(x0+x1)/2,cz=(z0+z1)/2,R=Math.min(x1-x0,z1-z0)*.3+30;M.anime.push(t=>{const a=t*.11;o.position.set(cx+Math.cos(a)*R,44+Math.sin(t*.2)*6,cz+Math.sin(a)*R*.8);o.rotation.y=-a})}
 /* cases de la grille de départ, peintes sur la route */
 {const p=[],I=[],hw=C.larg,quad=(s0,s1,d0,d1)=>{const k=p.length/3;for(const[s,d]of[[s0,d0],[s0,d1],[s1,d0],[s1,d1]]){P.pos(s,d,o3);p.push(o3.x,o3.y+.055,o3.z)}I.push(k,k+1,k+2,k+1,k+3,k+2)};
  for(let i=0;i<8;i++){const s=-5-i*7.5+1.6,d=(i%2?-1:1)*hw*.42;quad(s,s+.16,d-1.35,d+1.35);quad(s-1.5,s,d-1.35,d-1.19);quad(s-1.5,s,d+1.19,d+1.35)}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(I);g.computeVertexNormals();add(new T.Mesh(g,new T.MeshLambertMaterial({color:"#f2f2ee",side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2})))}}
