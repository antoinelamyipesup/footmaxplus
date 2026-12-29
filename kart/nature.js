/* Foot Kart : la nature tout près de la piste.
   Des massifs de vraies fleurs (tige, feuilles, pétales) différentes selon le monde, des buissons, des cactus,
   des feuilles qui tombent des arbres et des papillons qui volent autour des fleurs. */
import * as T from "../golf/three.min.js";
import{fuse,mat,plante,TEMPS,bruit}from"../golf/monde.js?v=5";
const TAU=Math.PI*2,VERT="#4f8a2c",VERT2="#3f7526",clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const S=(x,y,z,a,b,c,col,n=6,m=4)=>[new T.SphereGeometry(1,n,m),col,mat(x,y,z,a,b,c)];
const Cy=(x,y,z,r1,r2,h,col,rx=0,ry=0,rz=0,n=4)=>[new T.CylinderGeometry(r1,r2,h,n,1,true),col,mat(x,y,z,1,1,1,rx,ry,rz)];
/* un pétale ou une feuille : une petite ellipse plate, posée autour du cœur et relevée de « leve » */
const pet=(x,y,z,lon,lar,tour,leve,col,n=6)=>[new T.CircleGeometry(.5,n),col,new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationY(tour)).multiply(new T.Matrix4().makeRotationZ(leve)).multiply(new T.Matrix4().makeTranslation(lon/2,0,0)).multiply(new T.Matrix4().makeRotationX(-Math.PI/2)).multiply(new T.Matrix4().makeScale(lon,lar,1))];
const couronne=(x,y,z,n,lon,lar,leve,col,d=0)=>Array.from({length:n},(_,i)=>pet(x,y,z,lon,lar,d+i*TAU/n,leve,col));
/* une fleur : la tige qui penche un peu, deux feuilles, puis la tête faite par « tete(x,y,z) » */
const fleur=(r,h,tete,o={})=>{const L=[],px=(r()-.5)*(o.ec??.3),pz=(r()-.5)*(o.ec??.3),H=h*(.52+r()*.34),lx=(r()-.5)*H*.3,lz=(r()-.5)*H*.3,an=Math.atan2(lx,H),an2=Math.atan2(lz,H);
 L.push(Cy(px+lx/2,H/2,pz+lz/2,o.tg||.006,(o.tg||.006)*1.5,Math.hypot(H,lx,lz),o.tige||VERT,an2,0,-an));
 if(!o.nue){const q=r()*TAU;L.push(pet(px+lx*.3,H*.3,pz+lz*.3,o.fl||.11,o.fw||.035,q,.7,VERT2),pet(px+lx*.45,H*.45,pz+lz*.45,(o.fl||.11)*.85,o.fw||.035,q+2.6+r(),.8,VERT))}
 L.push(...tete(px+lx,H,pz+lz));return L};
const bouquet=(r,n,h,tete,o)=>fuse(Array.from({length:n},()=>fleur(r,h,tete,o)).flat());
/* ---- les espèces ---- */
const ESP={
 marguerite:r=>bouquet(r,4,.34,(x,y,z)=>[...couronne(x,y,z,9,.042,.016,.12,"#ffffff"),S(x,y+.004,z,.014,.008,.014,"#ffcf2e")]),
 coquelicot:r=>bouquet(r,3,.44,(x,y,z)=>[...couronne(x,y,z,4,.05,.05,.75,"#e2261d"),...couronne(x,y,z,4,.04,.04,.45,"#c21a14",.78),S(x,y+.012,z,.011,.011,.011,"#1d1a18")],{tg:.004,fw:.02}),
 bouton:r=>bouquet(r,5,.2,(x,y,z)=>[...couronne(x,y,z,5,.026,.022,.35,"#ffd91a"),S(x,y+.004,z,.007,.005,.007,"#e0a010")],{ec:.34,fl:.07}),
 bleuet:r=>bouquet(r,3,.42,(x,y,z)=>[...couronne(x,y,z,8,.034,.012,.5,"#3f6fe0"),...couronne(x,y+.004,z,6,.02,.01,.9,"#6b4fd0",.4),S(x,y+.008,z,.008,.008,.008,"#2a2a6a")],{tg:.004,fw:.014}),
 tulipe:(r,c="#d8283a")=>bouquet(r,4,.36,(x,y,z)=>[S(x,y+.03,z,.022,.036,.022,c,6,4),...couronne(x,y+.02,z,3,.05,.03,1.25,c)],{fl:.18,fw:.045,ec:.26}),
 lavande:r=>bouquet(r,7,.42,(x,y,z)=>[Cy(x,y+.05,z,.007,.014,.13,"#7a5bc0",0,0,0,5),S(x,y+.115,z,.008,.014,.008,"#9a7ae0",4,3)],{nue:1,ec:.28,tige:"#7c9a5c"}),
 tournesol:r=>bouquet(r,1,1.25,(x,y,z)=>{const m=new T.Matrix4().makeTranslation(x,y,z+.02).multiply(new T.Matrix4().makeRotationX(1.1));return[...couronne(0,0,0,14,.11,.04,.08,"#ffc81a"),...couronne(0,.004,0,14,.09,.035,.2,"#ffb000",.22),[new T.CylinderGeometry(.075,.075,.02,10),"#5a3a1c",mat(0,.006,0)]].map(q=>[q[0],q[1],m.clone().multiply(q[2])])},{tg:.016,fl:.34,fw:.2,ec:.1}),
 gentiane:r=>bouquet(r,5,.12,(x,y,z)=>[...couronne(x,y,z,5,.03,.02,.95,"#2f4fd8"),S(x,y+.006,z,.006,.008,.006,"#f4f0c0")],{ec:.3,fl:.06}),
 edelweiss:r=>bouquet(r,4,.14,(x,y,z)=>[...couronne(x,y,z,7,.034,.012,.1,"#f3f2e8"),S(x,y+.004,z,.012,.007,.012,"#d9c84a")],{ec:.28,fl:.06,tige:"#9aa88a"}),
 souci:r=>bouquet(r,4,.2,(x,y,z)=>[...couronne(x,y,z,10,.034,.014,.2,"#ff9a1a"),S(x,y+.005,z,.012,.008,.012,"#b85a10")],{ec:.34,fl:.06,tige:"#8a9a5a"}),
 pinceau:r=>bouquet(r,4,.3,(x,y,z)=>[Cy(x,y+.03,z,.012,.02,.1,"#e2402a",0,0,0,5),...couronne(x,y+.05,z,5,.03,.012,1.1,"#f0603a")],{nue:1,ec:.3,tige:"#8a9a5a"}),
 /* un buisson d'hibiscus : une boule de feuilles et de grandes fleurs roses ou rouges */
 hibiscus:(r,c="#f0468a")=>{const L=[];for(let i=0;i<7;i++){const a=r()*TAU,q=r()*.3;L.push(S(Math.cos(a)*q,.3+r()*.25,Math.sin(a)*q,.26+r()*.1,.2+r()*.08,.26+r()*.1,i%2?"#2f7d3a":"#3f9448",6,4))}
  for(let i=0;i<6;i++){const a=i*1.05+r(),y=.35+r()*.32,R=.4+r()*.06,x=Math.cos(a)*R,z=Math.sin(a)*R,m=new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationY(-a+Math.PI/2)).multiply(new T.Matrix4().makeRotationX(1.2));
   for(const q of[...couronne(0,0,0,5,.09,.075,.35,c),[new T.CylinderGeometry(.006,.008,.08,4),"#ffd94a",mat(0,.04,0)]])L.push([q[0],q[1],m.clone().multiply(q[2])])}return fuse(L)},
 /* un petit cactus rond avec sa fleur, et une touffe d'armoise grise */
 cactus:r=>{const L=[S(0,.2,0,.2,.22,.2,"#5f8f4a",10,6)];for(let i=0;i<10;i++){const a=i*TAU/10;L.push(S(Math.cos(a)*.185,.2,Math.sin(a)*.185,.03,.2,.03,"#7aa85a",4,4))}L.push(...couronne(0,.42,0,8,.07,.03,.6,"#f05a9a"),S(0,.43,0,.02,.012,.02,"#ffd94a"));return fuse(L)},
 armoise:r=>fuse(Array.from({length:16},()=>{const a=r()*TAU,q=r()*.22,h=.25+r()*.3,l=(r()-.5)*.3;return Cy(Math.cos(a)*q+l/2,h/2,Math.sin(a)*q,.004,.012,h,r()<.5?"#9aa88a":"#b7c2a0",0,0,-l/h,3)})),
 /* dans la neige : des herbes sèches qui dépassent, et un petit buisson couvert de neige */
 seche:r=>fuse(Array.from({length:14},()=>{const a=r()*TAU,q=r()*.14,h=.2+r()*.3,l=(r()-.5)*.3;return Cy(Math.cos(a)*q+l/2,h/2,Math.sin(a)*q,.003,.009,h,r()<.5?"#c9b98a":"#a8966a",0,0,-l/h,3)})),
 givre:r=>fuse([S(0,.2,0,.34,.24,.3,"#5d7a5a",7,5),S(.05,.3,0,.3,.17,.27,"#f4f8ff",7,5),S(-.16,.13,.14,.2,.14,.2,"#eaf1fb",6,4)]),
 /* en ville : une jardinière en béton pleine de fleurs */
 jardiniere:(r,c="#e2261d")=>{const L=[[new T.BoxGeometry(1.3,.42,.46),"#b9bcc0",mat(0,.21,0)],[new T.BoxGeometry(1.2,.04,.36),"#4a3a2c",mat(0,.42,0)]];for(let i=0;i<16;i++){const x=(r()-.5)*1.1,z=(r()-.5)*.28;L.push(S(x,.5+r()*.05,z,.09,.07,.09,i%3?"#3f8a3a":"#55a048",5,3));if(i%2)L.push(...couronne(x,.57+r()*.04,z,5,.05,.04,.4,i%4==1?c:"#ffd91a"),S(x,.585,z,.012,.01,.012,"#ffffff"))}return fuse(L)}
};
/* quelles fleurs dans quel monde : [espèce, couleur, part] ; bord = aussi sur la bande d'herbe entre la piste et la barrière */
const MONDES={herbe:[["marguerite",0,5],["coquelicot",0,4],["bouton",0,5],["bleuet",0,3],["tulipe","#d8283a",2],["tulipe","#ffcf2e",2],["tulipe","#f08ab0",2],["lavande",0,3],["tournesol",0,1.4]],
 sable:[["hibiscus","#f0468a",3],["hibiscus","#e2261d",2],["souci",0,3],["armoise",0,2]],desert:[["cactus",0,3],["armoise",0,6],["souci",0,3],["pinceau",0,3]],
 neige:[["seche",0,6],["givre",0,2]],alpes:[["seche",0,4],["givre",0,2],["gentiane",0,3],["edelweiss",0,3]],bitume:[["jardiniere","#e2261d",2],["jardiniere","#f08ab0",1],["jardiniere","#8a4fc0",1]]};
const GROS={hibiscus:1,cactus:1,armoise:1,givre:1,jardiniere:1,tournesol:1};

export function nature(X){const{M,P,C,r,add,poser,debout,sousT,EB,leger,GS,MARGE,L_}=X;if(leger)return;
 const monde=C.id=="canyon"?"desert":C.id=="montagne"?"alpes":GS,liste=MONDES[monde]||MONDES.herbe,tot=liste.reduce((a,b)=>a+b[2],0),o3={},G={},geo=(k,c)=>G[k+c]||(G[k+c]=ESP[k](r,c||undefined));
 const mF=plante(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),{bal:"position.y*position.y*.22"}),mB=new T.MeshLambertMaterial({vertexColors:true});
 const tire=()=>{let q=r()*tot;for(const e of liste)if((q-=e[2])<0)return e;return liste[0]},libre=s=>!sousT(s)&&!P.fourche(s)&&!(P.ponton(s)>0)&&!P.ravin(s);
 /* des massifs : un endroit, une espèce, entre 6 et 20 touffes serrées. Rangés par morceaux de piste pour ne dessiner que ceux qui sont près. */
 const R=new Map(),massifs=[],ville=monde=="bitume",pasS=ville?34:monde=="neige"?14:5.5;
 for(let s=12;s<L_-6;s+=pasS*(.6+r()*.8)){if(!libre(s)||!libre(s+4))continue;const c=r()<.5?-1:1,E=EB(s),[k,col]=tire(),gros=GROS[k],dedans=!gros&&!ville&&monde!="desert"&&r()<.7,
   d0=ville?E+.55:dedans?E-MARGE+1.1+r()*(MARGE-2.3):E+1+r()*(gros?5:3.5),n=ville?1:gros?1+(r()*3|0):7+(r()*14|0),ray=gros?1.6:.45+r()*.75;
  if(k=="tournesol"&&dedans)continue;P.pos(s,c*d0,o3);const cx=o3.x,cz=o3.z,ang=o3.a;if(!dedans&&!ville&&Math.abs(M.haut(cx,cz)-o3.y)>2.2)continue;
  for(let i=0;i<(k=="tournesol"?9:n);i++){const a=r()*TAU,q=Math.sqrt(r())*ray*(k=="tournesol"?1.6:1);let x=ville?cx:cx+Math.cos(a)*q,z=ville?cz:cz+Math.sin(a)*q,y;
   /* sur la bande d'herbe : on reste bien entre le vibreur et la barrière */
   if(dedans){P.pos(s+Math.cos(a)*q*2.2,c*clamp(d0+Math.sin(a)*q*.7,E-MARGE+.9,E-.9),o3);x=o3.x;z=o3.z;y=o3.y}else{y=M.haut(x,z);if(!ville&&M.loin(x,z)<C.larg+MARGE+.35)continue}
   const cle=Math.floor(s/24)+"|"+k+"|"+(col||""),l=R.get(cle)||R.set(cle,[]).get(cle);l.push({x,z,y:y-.02,a:ville?ang+Math.PI/2:r()*TAU,s:gros?.8+r()*.5:1.6+r()*.9,k,col})}
  if(!gros&&monde!="neige")massifs.push({x:cx,y:(dedans?o3.y:M.haut(cx,cz))+.45,z:cz,ray})}
 const tout=[];for(const l of R.values()){const I=poser(geo(l[0].k,l[0].col),GROS[l[0].k]&&l[0].k!="tournesol"?mB:mF,l,debout,0);if(I){I.receiveShadow=true;tout.push(I)}}
 /* ---- ce qui vole : feuilles qui tombent des arbres, papillons autour des fleurs ---- */
 const vole=(g,L,vertex,cote)=>{if(!L.length)return null;const n=L.length,I=new T.InstancedMesh(g,null,n),A=new Float32Array(n*4),O=new T.Object3D(),c=new T.Color();L.forEach((p,i)=>{O.position.set(p.x,p.y,p.z);O.updateMatrix();I.setMatrixAt(i,O.matrix);I.setColorAt(i,c.set(p.c));A.set(p.v,i*4)});
  g.setAttribute("av",new T.InstancedBufferAttribute(A,4));const m=new T.MeshLambertMaterial({side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uT=TEMPS;s.vertexShader="attribute vec4 av;uniform float uT;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n"+vertex)};m.customProgramCacheKey=()=>"vole"+cote;I.material=m;I.frustumCulled=false;return add(I)};
 /* les feuilles : elles se détachent du haut de l'arbre, tournoient, dérivent avec le vent et disparaissent au sol */
 {const L=[],FE=["#7fb04a","#a7c95c","#d9c23a","#e09a2e","#c8662a"];for(const a of M.arbres||[]){if(a.esp=="sapin"||a.esp=="parasol")continue;const n=5+(r()*6|0);for(let i=0;i<n;i++){const q=r()*TAU,R_=Math.sqrt(r())*a.cr*.9*a.s;L.push({x:a.x+Math.cos(q)*R_,y:a.y+(a.cy+.6)*a.s,z:a.z+Math.sin(q)*R_,c:FE[r()*r()*5|0],v:[1.5+r()*3,r(),.045+r()*.05,(a.cy+.6)*a.s]})}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute([-.07,0,0,0,0,-.035,.07,0,0,-.07,0,0,.07,0,0,0,0,.035],3));g.setAttribute("normal",new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],3));
  vole(g,L,`{float c=fract(uT*av.z+av.y),a=av.y*40.+uT*1.7*(.5+av.y),tr=uT*4.*(.6+fract(av.y*7.))+av.y*30.,k=smoothstep(0.,.04,c)*smoothstep(1.,.94,c);
   float cs=cos(tr),sn=sin(tr);transformed.yz=mat2(cs,-sn,sn,cs)*transformed.yz;cs=cos(tr*.7);sn=sin(tr*.7);transformed.xy=mat2(cs,-sn,sn,cs)*transformed.xy;
   transformed=transformed*k+vec3(sin(a)*.5+c*av.x*cos(av.y*50.),-c*av.w,cos(a*1.3)*.5+c*av.x*sin(av.y*50.));}`,"f")}
 /* les papillons : ils tournent autour d'un massif en battant des ailes */
 if(monde=="herbe"||monde=="sable"||monde=="alpes"){const L=[],PA=["#ffffff","#ffe14a","#ff9a2e","#6fa8ff","#f3f0e0","#e8502e"];for(const m of massifs){if(r()<.6)continue;const n=1+(r()*2|0);for(let i=0;i<n;i++)L.push({x:m.x,y:m.y+r()*.5,z:m.z,c:PA[r()*6|0],v:[m.ray+.3+r()*.8,r(),.5+r()*.7,r()<.5?1:-1]})}
  const g=new T.BufferGeometry(),w=(s)=>[0,0,.03,s*.075,0,.06,s*.06,0,-.005,0,0,.03,s*.06,0,-.005,0,0,-.03,0,0,-.03,s*.06,0,-.005,s*.045,0,-.055];g.setAttribute("position",new T.Float32BufferAttribute([...w(1),...w(-1)],3));g.setAttribute("normal",new T.Float32BufferAttribute(Array(18).fill([0,1,0]).flat(),3));
  vole(g,L,`{float an=(uT*av.z+av.y*6.2832)*av.w,bat=abs(sin(uT*13.+av.y*20.))*1.15*sign(position.x),cs=cos(bat),sn=sin(bat);transformed.xy=mat2(cs,-sn,sn,cs)*transformed.xy;
   float h=-an+(av.w>0.?0.:3.14159);cs=cos(h);sn=sin(h);transformed.xz=mat2(cs,-sn,sn,cs)*transformed.xz;
   transformed+=vec3(cos(an)*av.x,.22*sin(uT*2.3+av.y*9.)+.12*sin(uT*5.1+av.y*4.),sin(an)*av.x*.75);}`,"p")}
 /* on ne dessine que les fleurs à moins de 90 m */
 const v=new T.Vector3();M.anime.push((t,cam)=>{for(const I of tout){const b=I.boundingSphere;I.visible=v.copy(b.center).sub(cam.position).length()-b.radius<90}});
 M.fleurs=tout.reduce((a,I)=>a+I.count,0)}
