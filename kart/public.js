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
/* fabrique une personne. o : fin (modèle détaillé de près), femme, coiffe (0 court, 1 long, 2 queue de cheval, 3 chauve et barbu, 4 casquette, 5 chignon, 6 cheveux bouclés, 7 bonnet, 8 chapeau de paille),
   long (manches longues), sans (sans manches), short, jupe, robe, veste, capuche (sweat), doudoune, echarpe, lunettes (1 de vue, 2 de soleil), sac (1 à dos, 2 à main), gants, tel (téléphone à la main), drapeau, crie (bouche ouverte), yeux (couleur) */
const TISSU="#f3f1ea",CUIR="#3b2a1c",LEVRE="#a5625a",PAILLE="#e3cf9a";
function personne(o){const f=o.fin,L=[],ep=o.femme?.172:.19,jb=o.short||o.jupe||o.robe?PEAU:BAS,cu=o.jupe||o.robe?PEAU:BAS,T_=[],gros=o.doudoune?.022:o.capuche?.01:0;/* T_ = tête, A = bras */
 if(f){
  /* pieds et jambes : baskets à semelle claire, chaussettes quand on voit les mollets */
  for(const c of[-1,1]){L.push(S(c*.102,.056,.05,.05,.05,.128,CHAU,8,5),B(c*.102,.014,.05,.1,.028,.265,o.veste?"#1a1a1c":"#e9e9e4",0,c*.14,0),S(c*.102,.075,-.045,.045,.06,.05,CHAU,6,4),
    Cy(c*.098,.3,-.006,jb==BAS?.066:.056,jb==BAS?.058:.039,.44,jb,.03,0,0,8),S(c*.096,.505,.004,jb==BAS?.068:.06,.062,jb==BAS?.068:.06,jb,7,5),Cy(c*.094,.71,.004,o.jupe||o.robe?.07:o.femme?.099:.096,jb==BAS?.068:.062,.44,cu,-.03,0,c*.015,8));
   if(jb==PEAU)L.push(Cy(c*.098,.135,-.012,.043,.046,.09,TISSU,0,0,0,8))}
  /* bassin, ceinture, jupe ou robe */
  L.push(S(0,.93,0,o.femme?.176:.166,.12,.128,o.robe?HAUT:BAS,10,5));
  if(o.jupe||o.robe)L.push(Cy(0,.77,0,.15,o.robe?.25:.23,.42,o.robe?HAUT:BAS,0,0,0,12,.86));
  
  /* le buste */
  L.push(Cy(0,1.07,0,.154+gros,(o.femme?.158:.166)+gros,.27,HAUT,0,0,0,12,.73),Cy(0,1.32,.004,ep+.006+gros,.154+gros,.25,HAUT,0,0,0,12,.74),S(0,1.445,0,ep+.016+gros,.056,.125,HAUT,10,4));
  if(o.femme)L.push(S(-.064,1.3,.082,.066,.066,.058,HAUT,7,5),S(.064,1.3,.082,.066,.066,.058,HAUT,7,5));
  if(!o.robe)L.push(Cy(0,.955,0,(o.femme?.16:.168)+gros,(o.femme?.181:.172)+gros,.1,HAUT,0,0,0,12,.76));/* le bas du tee-shirt, par-dessus le pantalon */
  for(const c of[-1,1])L.push(S(c*(ep+.026),1.4,0,.062+gros,.068,.07+gros,o.sans?PEAU:HAUT,7,5));
  if(o.doudoune){for(const y of[1.0,1.1,1.2,1.3,1.39])L.push(S(0,y,0,.188-(y>1.35?.01:0),.062,.142,HAUT,12,4));L.push(Cy(0,.93,0,.178,.182,.12,HAUT,0,0,0,12,.7),B(0,1.2,.147,.014,.5,.008,"#d9d9d6"),Cy(0,1.475,0,.085,.095,.07,HAUT,0,0,0,10))}
  if(o.capuche)L.push(S(0,1.455,-.075,.112,.07,.075,HAUT,8,5),B(0,1.25,.127,.012,.36,.008,"#dcdcd8"),B(0,1.075,.128,.19,.1,.012,HAUT,.12),B(-.028,1.4,.123,.007,.11,.007,TISSU,0,0,.08),B(.028,1.4,.123,.007,.11,.007,TISSU,0,0,-.08));
  if(o.veste)L.push(B(0,1.2,.117,.07,.5,.014,TISSU),B(-.058,1.39,.116,.052,.13,.018,HAUT,0,0,.5),B(.058,1.39,.116,.052,.13,.018,HAUT,0,0,-.5),B(0,1.36,.124,.03,.2,.01,ACC,0,0,0),...[1.08,1.18].map(y=>S(.05,y,.121,.009,.009,.005,"#22201e",5,3)));
  if(o.echarpe)L.push(Cy(0,1.478,0,.08,.092,.07,ACC,0,0,0,10),B(.055,1.33,.126+gros,.058,.27,.02,ACC,0,0,.06),B(.055,1.19,.128+gros,.058,.02,.02,TISSU,0,0,.06));
  if(o.sac==1)L.push(S(0,1.24,-.165-gros,.125,.17,.075,ACC,8,6),B(0,1.2,-.23-gros,.15,.12,.02,NOIR),B(-.11,1.34,.118+gros,.028,.3,.012,NOIR,0,0,.06),B(.11,1.34,.118+gros,.028,.3,.012,NOIR,0,0,-.06));
  if(o.sac==2)L.push(B(0,1.22,.122,.022,.56,.01,CUIR,0,0,.62),B(0,1.22,-.118,.022,.56,.01,CUIR,0,0,-.62),S(-.2,.94,.02,.05,.085,.11,ACC,7,5));
  /* le cou et le col */
  L.push(Cy(0,1.5,0,.047,.056,.1,PEAU,0,0,0,8));if(!o.echarpe&&!o.doudoune)L.push(Cy(0,1.464,.004,.062,.09,.03,o.veste?TISSU:HAUT,0,0,0,10,.86));
  /* la tête : crâne, mâchoire, oreilles, nez, yeux, sourcils, bouche */
  const yx=o.yeux||"#3a2a1c";
  T_.push(S(0,1.648,.002,.097,.115,.107,PEAU,12,9),S(0,1.59,.018,.079,.072,.086,PEAU,10,6),S(-.098,1.64,-.004,.013,.03,.02,PEAU,5,4),S(.098,1.64,-.004,.013,.03,.02,PEAU,5,4),
   S(0,1.63,.104,.015,.03,.02,PEAU,6,4),S(0,1.616,.112,.018,.013,.014,PEAU,6,4),B(0,1.588,.0985,.04,.008,.012,LEVRE));
  for(const c of[-1,1])T_.push(S(c*.037,1.656,.092,.0175,.0115,.009,"#f7f7f3",7,4),S(c*.037,1.656,.0975,.0085,.0095,.005,yx,6,4),B(c*.037,1.679,.098,.038,.008,.01,CHEV,0,0,-c*.1));
  if(o.crie)T_.push(S(0,1.583,.096,.024,.018,.009,"#4a1c1c",7,4),B(0,1.592,.1,.03,.006,.005,"#fbfbf6"));
  /* les cheveux et les chapeaux */
  const co=o.coiffe||0,calotte=(c,th=1.75,rx=-.42,g=1)=>[new T.SphereGeometry(.109,12,5,0,6.2832,0,th),c,mat(0,1.652,-.009,1.02*g,1.14*g,1.1*g,rx)];
  if(co==4)T_.push([new T.SphereGeometry(.112,12,5,0,6.2832,0,1.45),ACC,mat(0,1.668,-.002,1,1.02,1.06)],B(0,1.68,.128,.15,.016,.1,ACC,.12),[new T.SphereGeometry(.108,10,3,0,6.2832,1.2,1),CHEV,mat(0,1.642,-.012,1,1.1,1.05,-.5)],S(0,1.782,0,.014,.008,.014,TISSU,5,3));
  else if(co==3)T_.push(calotte(CHEV,.9,-1.25),S(0,1.574,.052,.09,.064,.074,CHEV,9,6),B(0,1.603,.1,.056,.012,.012,CHEV));
  else if(co==7)T_.push([new T.SphereGeometry(.113,12,6,0,6.2832,0,1.62),ACC,mat(0,1.672,-.004,1.02,1.12,1.08,-.12)],Cy(0,1.69,-.003,.117,.119,.045,TISSU,-.1,0,0,12,1.06),S(0,1.815,-.01,.036,.036,.036,TISSU,6,5),[new T.SphereGeometry(.108,10,3,0,6.2832,1.25,.9),CHEV,mat(0,1.64,-.014,1,1.1,1.05,-.5)]);
  else if(co==8)T_.push(calotte(CHEV),Cy(0,1.722,0,.21,.215,.012,PAILLE,-.06,0,0,16),Cy(0,1.765,0,.098,.108,.085,PAILLE,-.06,0,0,12),Cy(0,1.735,0,.11,.11,.022,ACC,-.06,0,0,12));
  else if(co==6)T_.push(S(0,1.7,-.012,.132,.118,.13,CHEV,10,7),S(0,1.66,-.06,.12,.1,.09,CHEV,8,5));
  else T_.push(calotte(CHEV),S(0,1.725,.062,.082,.03,.05,CHEV,8,4));
  if(co==1)T_.push(S(0,1.5,-.072,.104,.2,.064,CHEV,8,5),S(-.09,1.555,-.01,.034,.135,.062,CHEV,5,4),S(.09,1.555,-.01,.034,.135,.062,CHEV,5,4));
  if(co==2)T_.push(S(0,1.6,-.128,.04,.105,.046,CHEV,7,5),S(0,1.69,-.105,.026,.026,.026,ACC,5,4));
  if(co==5)T_.push(S(0,1.762,-.055,.046,.04,.046,CHEV,7,5));
  if(o.lunettes==1)T_.push(B(0,1.668,.103,.12,.006,.006,NOIR),B(-.037,1.644,.103,.042,.005,.006,NOIR),B(.037,1.644,.103,.042,.005,.006,NOIR),B(-.06,1.656,.103,.005,.026,.006,NOIR),B(.06,1.656,.103,.005,.026,.006,NOIR),B(-.016,1.656,.103,.005,.026,.006,NOIR),B(.016,1.656,.103,.005,.026,.006,NOIR));
  if(o.lunettes==2)T_.push(B(-.037,1.656,.103,.046,.03,.007,"#16181d"),B(.037,1.656,.103,.046,.03,.007,"#16181d"),B(0,1.662,.103,.03,.007,.006,"#16181d"));
  if(o.lunettes)for(const c of[-1,1])T_.push(B(c*.082,1.66,.05,.005,.006,.11,o.lunettes==2?"#16181d":NOIR))}
 else{for(const c of[-1,1])L.push(Cy(c*.095,.46,0,.085,.06,.92,cu,0,0,0,4));if(o.jupe||o.robe)L.push(Cy(0,.78,0,.14,.21,.38,o.robe?HAUT:BAS,0,0,0,5,.8));L.push(Cy(0,1.2,0,ep+gros,.15+gros,.5,HAUT,0,0,0,6,.64));
  T_.push([new T.SphereGeometry(.108,6,4),PEAU,mat(0,1.62,0,1,1.25,1.08)],[new T.SphereGeometry(.118,6,2,0,6.2832,0,1.5),o.coiffe==4||o.coiffe==7?ACC:o.coiffe==8?PAILLE:CHEV,mat(0,1.64,-.014,o.coiffe==8?1.5:1,1.15,o.coiffe==8?1.5:1.1,-.4)]);if(o.coiffe==1)T_.push(B(0,1.5,-.085,.17,.24,.06,CHEV))}
 /* les bras : ils pendent, c'est la matière qui les lève. Manche, avant-bras, main avec le pouce */
 const A=[],mn=o.gants?ACC:PEAU;for(const c of[-1,1]){const x=ep+.036+gros,ml=o.long?.008:0,l=f?[Cy(c*(x+.008),1.28,0,(o.sans?.048:.058)+gros,(o.sans?.042:.052)+gros*.7,.3,o.sans?PEAU:HAUT,0,0,c*.08,8),S(c*(x+.019),1.13,.006,.046+ml+gros*.7,.048,.046+ml+gros*.7,o.long?HAUT:PEAU,6,4),Cy(c*(x+.024),.995,.03,.043+ml+(o.long?gros*.6:0),.032+ml+(o.long?gros*.5:0),.28,o.long?HAUT:PEAU,-.2,0,c*.02,8),
   S(c*(x+.028),.815,.066,.024,.054,.04,mn,6,5),S(c*(x+.028),.748,.076,.021,.04,.034,mn,5,4),S(c*(x+.004),.8,.09,.013,.032,.015,mn,4,3)]:[Cy(c*(x+.012),1.13,.01,.05,.036,.62,o.long?HAUT:PEAU,-.06,0,c*.07,4)];
  if(f&&o.long&&!gros)l.push(Cy(c*(x+.026),.868,.056,.034,.033,.03,o.veste?TISSU:HAUT,-.2,0,0,8));
  if(c>0&&o.tel&&f)l.push(B(x+.034,.74,.094,.07,.145,.01,"#17181c",-.2),B(x+.034,.74,.1,.06,.128,.004,"#6fa8ff",-.2));
  if(c>0&&o.drapeau)l.push(Cy(x+.028,.4,.062,.013,.013,.92,BLANC,0,0,0,5),B(x+.028-.23,.1,.062,.44,.3,.012,ACC));for(const q of l)A.push([...q,c])}
 for(const q of T_)q[3]=2;const tout=[...L,...T_,...A];
 /* on range : position, normale, numéro de partie (pt), et br = bras gauche −1, bras droit 1, tête 2 */
 const g=fuse(tout.map(q=>[q[0],q[1],q[2]])),col=g.attributes.color,N=col.count,pt=new Float32Array(N),br=new Float32Array(N);let i=0;
 for(const q of tout){const k=(q[0].index?q[0].index.count:q[0].attributes.position.count);let b=PART.indexOf(q[1]);if(b<0)b=8;for(let j=0;j<k;j++,i++){pt[i]=b;br[i]=q[3]||0}}
 /* une couleur fixe (la bouche, les yeux, la semelle…) reste dans « color » ; les autres parties la laissent blanche */
 for(let j=0;j<N;j++)if(pt[j]<8)col.setXYZ(j,1,1,1);
 g.deleteAttribute("uv");g.setAttribute("pt",new T.BufferAttribute(pt,1));g.setAttribute("br",new T.BufferAttribute(br,1));return g}
/* la matière : choisit les couleurs de chaque personne, fait bouger les bras et le corps, et tourne la tête vers les karts (uK) */
export const REGARD={value:new T.Vector2(1e5,1e5)};
/* FETE.x = tout le public se lève, bras en l'air, et saute (0 à 1) ; FETE.y = un grand « oooh » : les bras s'écartent, tout le monde recule (0 à 1) */
export const FETE={value:new T.Vector2(0,0)};
function matiere(){const m=new T.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=s=>{s.uniforms.uT=TEMPS;s.uniforms.uK=REGARD;s.uniforms.uF=FETE;
 s.vertexShader=`attribute float pt,br;attribute vec3 cHaut,cBas,cPeau,cChev,cAcc,an;uniform float uT;uniform vec2 uK,uF;varying vec3 vPers,vAcc;varying vec4 vDet;varying vec2 vSty;mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}mat3 rZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}\n`+s.vertexShader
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
   ax=mix(-.04-.28*h1+.03*sin(uT*1.1+ph),ax,act);az=mix(.03+.1*h2,az,act);ay*=act;saut*=act;
   /* les grands moments : tout le monde se lève en même temps (un peu en décalé, comme une vraie foule), ou fait « oooh » */
   float fe=clamp(uF.x*1.5-h1*.5,0.,1.),oo=clamp(uF.y*1.4-h2*.4,0.,1.);
   if(an.y<1.5){ax=mix(ax,-2.75+.25*sin(uT*9.+ph),fe);az=mix(az,.25+.2*sin(uT*9.+ph),fe);ay*=1.-fe;saut=mix(saut,abs(sin(uT*5.4+ph))*.3,fe);}
   ax=mix(ax,-2.25,oo);az=mix(az,.8,oo);ay*=1.-oo;saut*=1.-oo;mat3 RB=rZ(-az*cote)*rY(ay*cote)*rX(ax);
   /* la tête suit les karts */
   vec3 pw=(modelMatrix*instanceMatrix*vec4(0.,1.6,0.,1.)).xyz;vec2 fz=normalize((modelMatrix*instanceMatrix*vec4(0.,0.,1.,0.)).xz),dk=uK-pw.xz;float rel=atan(dk.x,dk.y)-atan(fz.x,fz.y);rel=mod(rel+3.14159,6.28318)-3.14159;
   float yaw=clamp(rel,-1.15,1.15)*smoothstep(110.,45.,length(dk))+(h2-.5)*.5*smoothstep(45.,110.,length(dk));mat3 RT=rY(yaw);
   if(abs(br)==1.)objectNormal=RB*objectNormal;else if(br>1.5)objectNormal=RT*objectNormal;`)
  .replace("#include <begin_vertex>",`#include <begin_vertex>
   if(abs(br)==1.){vec3 pv=vec3(${EP[0]}*cote,${EP[1]},0.);transformed=pv+RB*(transformed-pv);}else if(br>1.5){vec3 pv=vec3(0.,1.5,0.);transformed=pv+RT*(transformed-pv);}
   transformed.y+=saut;transformed.x+=sin(uT*1.3+ph)*.014*transformed.y;transformed.z-=oo*.1*transformed.y;
   vec3 chau=h1<.45?vec3(.07,.07,.09):h1<.8?vec3(.82,.82,.8):cAcc*.8;vPers=pt<.5?cHaut:pt<1.5?cBas:pt<2.5?cPeau:pt<3.5?cChev:pt<4.5?chau:pt<5.5?cAcc:pt<6.5?vec3(.03):vec3(1.);vAcc=cAcc;vDet=vec4(position,pt);vSty=vec2(an.z,abs(br));vPers*=.74+.26*smoothstep(0.,1.5,position.y);`);
 /* les habits : rayures de maillot, marinière, carreaux, bande sur la poitrine, manches d'une autre couleur, plis du tissu, jean délavé */
 s.fragmentShader="varying vec3 vPers,vAcc;varying vec4 vDet;varying vec2 vSty;\n"+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
  {vec3 cp=vPers;float pt=vDet.w,st=floor(vSty.x+.5);
   if(pt<.5){if(st==1.)cp=mix(cp,vAcc,step(.5,fract(vDet.x*8.5+.25)));else if(st==2.)cp=mix(cp,vec3(.93),step(.56,fract(vDet.y*15.)));
    else if(st==3.){float a=step(.5,fract(vDet.x*15.)),b=step(.5,fract(vDet.y*15.));cp=mix(cp*(1.-.2*a-.2*b),vAcc,.3*a*b);}
    else if(st==4.)cp=mix(cp,vAcc,step(1.2,vDet.y)*step(vDet.y,1.3));else if(st==5.)cp=mix(cp,vAcc,step(.5,vSty.y));
    else if(st==6.)cp=mix(cp,vec3(.9,.9,.86),(step(1.02,vDet.y)*step(vDet.y,1.07)+step(1.2,vDet.y)*step(vDet.y,1.25))*step(vSty.y,.5));
    cp*=.95+.05*sin(vDet.y*46.+vDet.x*23.)*sin(vDet.x*31.+vDet.z*17.);}
   else if(pt<1.5)cp*=.9+.16*smoothstep(.5,.72,vDet.y)*smoothstep(.95,.72,vDet.y)*smoothstep(-.02,.05,vDet.z)+.03*sin(vDet.y*90.);
   diffuseColor.rgb*=cp;}`)};m.customProgramCacheKey=()=>"public";return m}
const PEAUX=["#f6d3b4","#eec39f","#dba77c","#b97a50","#8d5a36","#5f3a22"],CHEVX=["#1c1512","#2e1f16","#4a2f1c","#6b4423","#a86f32","#d9b45c","#8c8c8c","#b03a1e","#e6e0d2"],
 HAUTS=["#f2f2f0","#20242e","#c8ccd2","#2c4a7a","#7a2f2f","#3f6b4a","#e0b23a","#d8632e","#8a5fb0","#5a9fd0","#e06a8f","#3a3f47","#1f6f6a","#b9c44a","#f0e6d2","#c23b5a","#6b7fd8","#4a3528"],BASX=["#2f4468","#1f2a44","#20242e","#4a4f58","#8a7a60","#6f5a48","#3f6b8f","#d9d2c0","#5a6b3a","#7a2f3a","#c9b48a"];
/* X = outils de decor.js ; rend peuple(liste, options) et la mise à jour selon la caméra */
export function creerPublic({add,r,th,leger,climat=""}){const M_=matiere(),G={},geo=(k,o)=>G[k]||=personne(o),groupes=[],equipe=[th.bord[0],th.panneau[1],th.panneau[0],"#ffd400"];
 /* les modèles de près. Le 5 porte un drapeau. Selon le climat on ne s'habille pas pareil : bonnets et doudounes au froid, shorts et chapeaux au soleil */
 const modeles=[["h",{}],["f",{femme:1,coiffe:1,long:1}],["hc",{coiffe:4,short:1,crie:1}],["fj",{femme:1,coiffe:2,jupe:1,echarpe:1,yeux:"#3f6f9f"}],["hv",{coiffe:3,long:1,veste:1,lunettes:1}],["hd",{drapeau:1,long:1,echarpe:1,crie:1}],
  ["fb",{femme:1,coiffe:5,robe:1,sans:1,lunettes:2,sac:2}],["ha",{coiffe:6,long:1,capuche:1,sac:1}],["bo",{coiffe:7,long:1,doudoune:1,echarpe:1,gants:1}],["ch",{femme:1,coiffe:8,short:1,sans:1,lunettes:2}],["tl",{long:1,tel:1,yeux:"#4f7a4a"}],["fo",{femme:1,coiffe:7,long:1,doudoune:1,gants:1,crie:1}]],
  POIDS={froid:[3,5,0,0,10,0,0,12,30,0,8,32],chaud:[16,5,16,12,2,0,13,2,0,22,9,0]}[climat]||[14,12,9,9,8,0,9,11,2,4,10,1],PT=POIDS.reduce((a,b)=>a+b),tire=()=>{let q=r()*PT;for(let i=0;i<POIDS.length;i++)if((q-=POIDS[i])<0)return i;return 0},
  /* les modèles de loin : [ceux de près qu'il remplace, nom, forme] */
  LOIN=[[[0,4,7,10],"h0",{long:1}],[[1,3],"f0",{femme:1,coiffe:1,long:1}],[[2],"c0",{coiffe:4}],[[5],"d0",{long:1,drapeau:1}],[[8,11],"b0",{coiffe:7,long:1,doudoune:1}],[[9],"p0",{femme:1,coiffe:8,short:1}],[[6],"r0",{femme:1,coiffe:1,robe:1}]];
 const maille=(g0,L)=>{const g=new T.BufferGeometry();for(const n of["position","normal","color","pt","br"])g.setAttribute(n,g0.attributes[n]);const n=L.length,A={cHaut:[],cBas:[],cPeau:[],cChev:[],cAcc:[]},an=new Float32Array(n*3),c=new T.Color();
  L.forEach((p,i)=>{for(const k in A){c.set(p[k]);A[k].push(c.r,c.g,c.b)}an[i*3]=p.ph;an[i*3+1]=p.en;an[i*3+2]=p.st||0});for(const k in A)g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(A[k]),3));g.setAttribute("an",new T.InstancedBufferAttribute(an,3));
  const I=new T.InstancedMesh(g,M_,n),O=new T.Object3D();L.forEach((p,i)=>{O.position.set(p.x,p.y,p.z);O.rotation.set(0,p.a||0,0);O.scale.set(p.s*p.gr,p.s,p.s*p.gr);O.updateMatrix();I.setMatrixAt(i,O.matrix)});I.frustumCulled=false;return add(I)};
 /* habille une personne : officiel = commissaire en orange */
 const habille=(p,o)=>{const q=r();p.ph=r();p.gr=.92+r()*.2;p.s=r()<.1?.74:.93+r()*.12;p.cPeau=PEAUX[r()*r()*6|0];p.cChev=CHEVX[r()*9|0];p.cAcc=equipe[r()*4|0];
  if(o.officiel){p.cHaut=p.cBas="#f26a1b";p.cAcc=o.drapeau||"#ffd400";p.en=2;p.k=5;p.s=1;p.st=6;return p}
  const sup=q<(o.supporters??.45);p.cHaut=sup?equipe[r()*3|0]:HAUTS[r()*HAUTS.length|0];p.cBas=BASX[r()*BASX.length|0];p.en=o.calme?r()*.5:r();p.k=q<.07&&!o.calme?5:tire();
  /* le motif du haut : 0 uni, 1 rayures de maillot, 2 marinière, 3 carreaux, 4 bande sur la poitrine, 5 manches d'une autre couleur */
  const u=r();p.st=sup?(u<.34?1:u<.5?5:u<.64?4:u<.72?2:0):(u<.5?0:u<.62?2:u<.77?3:u<.85?4:u<.94?5:1);if(p.st==1||p.st==5||p.st==4){let n=0;while(p.cAcc==p.cHaut&&n++<4)p.cAcc=sup?equipe[r()*4|0]:HAUTS[r()*HAUTS.length|0]}
  if(p.k==5){p.cAcc=equipe[r()*2|0];p.en=2}return p};
 /* un groupe : on y met le modèle détaillé et le modèle simple, un seul des deux est dessiné */
 const peuple=(L,o={})=>{if(!L.length)return;L.forEach(p=>habille(p,o));let x=0,y=0,z=0;for(const p of L){x+=p.x;y+=p.y;z+=p.z}x/=L.length;y/=L.length;z/=L.length;let R=0;for(const p of L)R=Math.max(R,Math.hypot(p.x-x,p.z-z));
  const pres=leger||o.pres<0?[]:modeles.map(([k,m],i)=>{const l=L.filter(p=>p.k==i);return l.length?maille(geo(k,{...m,fin:1}),l):null}).filter(Boolean),loin=[];
  for(const[ks,k,m]of LOIN){const l=L.filter(p=>ks.includes(p.k));if(l.length)loin.push(maille(geo(k,m),l))}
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
 /* le jeu prévient le public : M.fete(durée) = tout le monde se lève et saute ; M.oooh() = un grand « oooh » */
 {let tf=0,to=0,tp=null;FETE.value.set(0,0);M.fete=(d=3)=>{tf=Math.max(tf,d)};M.oooh=()=>{to=1.5;tf=0};M.anime.push(t=>{const dt=tp==null?0:Math.min(.05,Math.max(0,t-tp));tp=t;tf=Math.max(0,tf-dt);to=Math.max(0,to-dt);const F=FETE.value;F.x+=((tf>0?1:0)-F.x)*Math.min(1,dt*(tf>0?7:2.2));F.y+=((to>0?1:0)-F.y)*Math.min(1,dt*(to>0?10:3))})}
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
