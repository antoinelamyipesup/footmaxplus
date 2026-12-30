/* Foot Kart : les ravins (le grand vide sous les sauts géants et sous les ponts), les falaises, l'eau, les cascades et les ponts.
   cadres(P, C) calcule la forme de chaque ravin ; batir(X) fabrique ce qu'on voit (X = les outils de decor.js). */
import * as T from "../golf/three.min.js";
import{fuse,mat,bruit,doux,tex,toile}from"../golf/monde.js?v=5";
import{roche,rocher}from"./mondes.js?v=9";
import{MARGE,ELAN}from"./piste.js?v=9";
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,double=T.DoubleSide;
const Lam=o=>new T.MeshLambertMaterial(o),Bas=o=>new T.MeshBasicMaterial({toneMapped:false,...o}),VC=o=>Lam({vertexColors:true,...o});
const B=(x,y,z,a,b,c,col,rx=0,ry=0,rz=0)=>[new T.BoxGeometry(1,1,1),col,mat(x,y,z,a,b,c,rx,ry,rz)];
const Cy=(x,y,z,r1,r2,h,col,rx=0,ry=0,rz=0,n=10)=>[new T.CylinderGeometry(r1,r2,h,n),col,mat(x,y,z,1,1,1,rx,ry,rz)];
export const BORD=14;/* la peau fine des falaises dépasse de 14 m autour du ravin */
/* par circuit : la roche, la couleur des rives, l'épaisseur de la falaise (mur), les marches de roche, l'eau */
const STYLE={canyon:{ro:{c1:"#a05236",c2:"#c77b4e",c3:"#e6b78e",strate:.32,k:.09},rive:"#c79a70",mur:7.5,marches:3,eau:"#1f8f8a"},
 montagne:{ro:{c1:"#5d6067",c2:"#8b8880",neige:1,k:.1},rive:"#e8eef6",mur:5.5,marches:0,eau:"#9fd3ea"},
 ville:{ro:{c1:"#7d7a74",c2:"#9c978d",k:.3},rive:"#6d6a64",mur:.9,marches:0,eau:"#3b6f86"},
 defaut:{ro:{c1:"#66686d",c2:"#8b8880",k:.14},rive:"#9a968c",mur:5.5,marches:0,eau:"#2f86a0"}};

export function cadres(P,C){const hw=C.larg;return P.ravins.map((r,n)=>{
 const sm=(r.s0+r.s1)/2,o=P.pos(sm,0,{}),i=P.m(Math.round(sm/P.pas)),ux=P.tx[i],uz=P.tz[i],vx=-uz,vz=ux,st={...(STYLE[C.id]||STYLE.defaut),...(r.style||{})},canal=r.fond=="canal";
 const G=(r.s1-r.s0)/2+(canal?.4:1.2),[lg,ld]=r.lon||[110,110],yr=o.y,fond=yr-(r.prof||30),mur=st.mur,K=r.courbe||[.0032,-.0026],lon=c=>c<0?lg:ld;
 const V={r,n,o,ux,uz,vx,vz,G,lg,ld,yr,fond,eau:fond+(canal?r.prof-2.2:2.4),st,mur,canal,cascade:r.cascade==null?(canal?0:1):r.cascade};
 V.loc=(x,z)=>[(x-o.x)*ux+(z-o.z)*uz,(x-o.x)*vx+(z-o.z)*vz];
 const dev0=c=>{if(canal)return 0;const q=Math.max(0,Math.abs(c)-lon(c)*.42);return K[c<0?0:1]*q*q};
 const larg0=c=>{if(canal)return G;const a=Math.abs(c),k=doux(hw+MARGE+3,hw+MARGE+18,a);return(G+k*((bruit(c/23+n*7.3,3.3)-.5)*10+(bruit(c/7.1,n*5+.7)-.5)*3.4))*lerp(1,.5,doux(.4,1,a/lon(c)))};
 /* les deux bouts sont arrondis : ce = début de l'arrondi, w = son rayon, d = son décalage */
 const fin=[-1,1].map(sg=>{const l=sg<0?lg:ld,ce=canal?l:l-larg0(sg*l);return{ce,w:larg0(sg*ce),d:dev0(sg*ce)}}),bout=c=>fin[c<0?0:1];
 V.fin=fin;V.dev=c=>Math.abs(c)>bout(c).ce?bout(c).d:dev0(c);V.larg=c=>Math.abs(c)>bout(c).ce?bout(c).w:larg0(c);
 V.pt=(t,c,q={})=>{const d=t+V.dev(c);q.x=o.x+ux*d+vx*c;q.z=o.z+uz*d+vz*c;return q};
 /* D = distance au bord du ravin, vers l'intérieur (négatif = dehors) */
 V.D=(x,z)=>{const[t,c]=V.loc(x,z),a=Math.abs(c);if(canal)return Math.min(G-Math.abs(t),lon(c)-a);const e=bout(c);return a>e.ce?e.w-Math.hypot(t-e.d,a-e.ce):larg0(c)-Math.abs(t-dev0(c))};
 /* la hauteur du sol une fois le ravin creusé */
 V.creuse=(x,z,h)=>{const D=V.D(x,z);if(D<=0)return h;let f=doux(0,mur,D);
  if(canal){}else if(st.marches){const q=f*st.marches+(bruit(x/9,z/9)-.5)*.5*f*(1-f)*4,i=Math.floor(q);f=clamp((i+doux(.1,.9,q-i))/st.marches)}else f=clamp(f+(bruit(x/2.7,z/2.7)-.5)*.55*f*(1-f)*4);
  const b=clamp((D-mur)/9),sol=fond+(canal?0:4.4*(1-b)*(1-b)+bruit(x/6.5,z/6.5)*1.3);return lerp(h,sol,f)};
 return V})}

/* texture d'eau qui coule : des traînées claires */
const texEau=(r,blanc)=>tex(toile(256,256,(x,w,h)=>{x.fillStyle=blanc?"#0000":"#8fa6ad";x.clearRect(0,0,w,h);if(!blanc)x.fillRect(0,0,w,h);for(let i=0;i<(blanc?420:260);i++){const u=r()*w,v=r()*h,l=20+r()*(blanc?120:70),e=1+r()*(blanc?5:3);const g=x.createLinearGradient(0,v,0,v+l);g.addColorStop(0,"#fff0");g.addColorStop(.5,blanc?`rgba(255,255,255,${.25+r()*.6})`:`rgba(255,255,255,${.1+r()*.35})`);g.addColorStop(1,"#fff0");x.fillStyle=g;for(const dv of[0,-h])x.fillRect(u,v+dv,e,l)}}),true);
/* une vraie chute : beaucoup de filets d'eau blancs, plus clairs vers le bas, et de larges nappes */
const texChute=r=>tex(toile(256,512,(x,w,h)=>{x.clearRect(0,0,w,h);const f=(u,v,e,l,al)=>{const g=x.createLinearGradient(0,v,0,v+l);g.addColorStop(0,"#fff0");g.addColorStop(.72,`rgba(255,255,255,${al})`);g.addColorStop(1,"#fff0");x.fillStyle=g;for(const dv of[0,-h])for(const du of[0,-w])x.fillRect(u+du,v+dv,e,l)};
 for(let i=0;i<46;i++)f(r()*w,r()*h,14+r()*34,200+r()*300,.1+r()*.16);for(let i=0;i<520;i++){const q=r();f(r()*w,r()*h,1+q*q*9,60+r()*300,.2+r()*.6)}}),true);
const texBrume=()=>tex(toile(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"#ffffffcc");g.addColorStop(.4,"#ffffff66");g.addColorStop(1,"#fff0");x.fillStyle=g;x.fillRect(0,0,128,128)}));

export function batir(X){const{M,P,C,th,r,add,RV,relief,teinte,mSol,bande,poser,debout,leger,O:O_}=X,hw=C.larg,o3={},q3={};
 for(const V of RV){const{st,mur,canal,fond,eau,lg,ld,yr}=V,sautR=V.r.saut;
  /* ---- la peau : un maillage fin qui suit les falaises ---- */
  const cs=[];for(let c=-lg-BORD;c<=ld+BORD+.01;){cs.push(c);const a=Math.abs(c),e=V.fin[c<0?0:1];c+=canal?(a<lon_(V,c)-3&&a>hw+MARGE+6?6:1.5):a>e.ce-4?1.05:a<hw+MARGE+5?1.3:2.1}
  const O=canal?[BORD,9.5,5,2,.6,.05]:[BORD,9.5,6,3.5,1.8,.8,.25],nW=canal?3:st.marches?16:12,nF=canal?3:7,cols=[];
  for(const sg of[-1,1]){const L=[];for(const e of O)L.push([sg,1,e]);for(let i=0;i<=nW;i++)L.push([sg,1,-mur*i/nW]);if(sg<0){cols.push(...L);for(let i=1;i<=nF;i++)cols.push([(i/(nF+1))*2-1,0,0])}else cols.push(...L.reverse())}
  const W=cols.length,D_=cs.length,pos=new Float32Array(W*D_*3),col=new Float32Array(W*D_*3),uv=new Float32Array(W*D_*2),rive=new T.Color(st.rive),tc=new T.Color();
  for(let j=0,k=0;j<D_;j++){const c=cs[j],w=V.larg(c);for(let i=0;i<W;i++,k++){const[a,b,e]=cols[i],t=b?a*(w+e):a*(w-mur);V.pt(t,c,q3);let h=relief(q3.x,q3.z)[1];if(b&&e>=9.5)h-=e>=BORD?.55:.2;if(j==0||j==D_-1)h-=.55;pos.set([q3.x,h,q3.z],k*3);
    tc.copy(teinte(q3.x,q3.z,null)).lerp(rive,doux(eau+7,eau+1.2,h));col.set([tc.r,tc.g,tc.b],k*3);uv.set([q3.x/5,q3.z/5],k*2)}}
  const iS=[],iR=[],A=new T.Vector3(),Bv=new T.Vector3(),Cv=new T.Vector3(),tri=(a,b,c)=>{A.fromArray(pos,a*3);Bv.fromArray(pos,b*3).sub(A);Cv.fromArray(pos,c*3).sub(A);Bv.cross(Cv);const ny=Math.abs(Bv.y)/(Bv.length()||1);(ny>(canal?.5:.74)?iS:iR).push(a,b,c)};
  for(let j=0;j<D_-1;j++)for(let i=0;i<W-1;i++){const k=j*W+i;tri(k,k+W,k+1);tri(k+1,k+W,k+W+1)}
  const aP=new T.BufferAttribute(pos,3);for(const[I,m,sol]of[[iS,mSol,1],[iR,roche({...st.ro,cote:double}),0]]){if(!I.length)continue;const g=new T.BufferGeometry();g.setAttribute("position",aP);if(sol){g.setAttribute("color",new T.BufferAttribute(col,3));g.setAttribute("uv",new T.BufferAttribute(uv,2))}g.setIndex(I);g.computeVertexNormals();const o=add(new T.Mesh(g,m));o.receiveShadow=true;o.frustumCulled=false}
  /* ---- l'eau au fond ---- */
  {const Po=[],U=[],I=[],Co=[];let n=0;const pas=canal?8:4,a0=-lg+(canal?0:2),a1=ld-(canal?0:2);for(let c=a0;c<=a1+.01;c+=pas,n++){const w=canal?V.G:Math.max(2,V.larg(c)-mur+4);for(const s of[-1,-.6,0,.6,1]){V.pt(s*w,c,q3);Po.push(q3.x,eau,q3.z);U.push((s+1)*(canal?1.5:1.2),c/(canal?26:15));tc.set(st.eau);if(!s)tc.multiplyScalar(.72);else if(Math.abs(s)==1)tc.lerp(rive,.35).multiplyScalar(1.15);Co.push(tc.r,tc.g,tc.b)}if(c+pas<=a1+.01){const k=n*5;for(let i=0;i<4;i++)I.push(k+i,k+i+5,k+i+1,k+i+1,k+i+5,k+i+6)}}
   const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(Po,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setAttribute("color",new T.Float32BufferAttribute(Co,3));g.setIndex(I);g.computeVertexNormals();const gel=V.r.fond=="glace",t=texEau(r,false);
   const m=new T.MeshStandardMaterial({vertexColors:true,map:t,roughness:gel?.22:.1,metalness:.15,transparent:!gel,opacity:.93,side:double});add(new T.Mesh(g,m)).receiveShadow=true;if(!gel){const sg=V.cascade<0?1:-1;M.anime.push(tt=>{t.offset.y=sg*(tt*(canal?.02:.16)%1)})}}
  /* ---- la cascade, au bout fermé du ravin ---- */
  if(V.cascade){const sg=V.cascade,e=V.fin[sg<0?0:1],l=sg<0?lg:ld,gel=V.r.fond=="glace",nl=8,Po=[],U=[],I=[],Ds=[];for(let d=-26;d<=mur+5;d+=d<-2||d>mur?3:.7)Ds.push(d);let v=0,py=null;
   Ds.forEach((d,j)=>{const c=sg*(l-d);let ym=0;for(let i=0;i<=nl;i++){const t=e.d+(i/nl-.5)*(d<0?6:11)*(1+.12*Math.sin(d*.7+i));const x=V.o.x+V.ux*t+V.vx*c,z=V.o.z+V.uz*t+V.vz*c;const hh=e=>relief(x+V.vx*sg*e,z+V.vz*sg*e)[1],h=Math.max((d<0?hh(0)+.15:Math.max(hh(-.5),hh(0),hh(.5))+(d<1?.15+d*.6:.75)),eau+.1);ym+=h/(nl+1);Po.push(x,h,z)}if(py!=null)v+=Math.hypot(py-ym,Ds[j]-Ds[j-1]);py=ym;for(let i=0;i<=nl;i++){U.push(i/nl,v/14);if(j<Ds.length-1&&i<nl){const k=j*(nl+1)+i;I.push(k,k+1,k+nl+1,k+1,k+nl+2,k+nl+1)}}});
   const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(Po,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
   if(gel)add(new T.Mesh(g,new T.MeshStandardMaterial({color:"#cfeaf7",roughness:.18,metalness:.1,side:double,emissive:"#6fa8c8",emissiveIntensity:.25})));
   else{const t=texEau(r,true);t.repeat.set(2,1);const m=Lam({color:"#eaf7ff",emissive:"#9fc4d6",emissiveIntensity:.55,map:t,alphaMap:null,transparent:true,side:double,depthWrite:false}),fd=Lam({color:"#8fcfe2",emissive:"#3f8fa8",emissiveIntensity:.45,transparent:true,opacity:.8,side:double,depthWrite:false});add(new T.Mesh(g,fd));const o=add(new T.Mesh(g,m));o.renderOrder=2;M.anime.push(tt=>{t.offset.y=1-(tt*.55)%1});
    /* l'écume et la brume au pied de la chute */
    const tb=texBrume(),mb=Bas({map:tb,transparent:true,opacity:.55,depthWrite:false,color:"#f4fbff",side:double}),G_=new T.PlaneGeometry(1,1),L=[];V.pt(0,sg*(l-mur-2.5),q3);const bx=V.o.x+V.ux*e.d+V.vx*sg*(l-mur-2.5),bz=V.o.z+V.uz*e.d+V.vz*sg*(l-mur-2.5);
    const ec=add(new T.Mesh(G_,mb));ec.rotation.x=-Math.PI/2;ec.position.set(bx,eau+.15,bz);ec.scale.set(22,22,1);
    for(let i=0;i<5;i++){const b=add(new T.Mesh(G_,mb));b.position.set(bx+(r()-.5)*7,eau+2.5+i*1.6,bz+(r()-.5)*7);b.scale.setScalar(9+i*2.2);b.userData.p=r()*6;L.push(b)}
    M.anime.push((tt,cam)=>{for(const b of L){if(cam)b.quaternion.copy(cam.quaternion);const k=1+.12*Math.sin(tt*1.3+b.userData.p);b.scale.setScalar((b.userData.s||=b.scale.x)*k)}})}}
  /* ---- la grande arche de roche au-dessus du saut : une cascade en tombe, les karts la traversent en plein vol ---- */
  if(V.r.arche&&sautR){const T0=8,A=25,B=15,yb=yr+15,l=17.5,an=Math.atan2(V.ux,V.uz),cx=V.o.x+V.ux*T0,cz=V.o.z+V.uz*T0,mR=roche({...st.ro,k:st.ro.k*1.2});
   /* l'arche : un demi-anneau de roche, plus épais près des piliers */
   {const g=new T.TorusGeometry(1,.2,18,60,Math.PI),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(y,x),e=(Math.hypot(x,y)-1)/.2,q=(.8+.5*bruit(a*2.1+V.n*9,z*3+1.7))*(1+.6*Math.abs(Math.cos(a))**3);p.setXYZ(i,Math.cos(a)*(A+e*4.3*q),Math.sin(a)*(B+e*4.3*q),z/.2*5.4*q)}g.computeVertexNormals();
    const m=add(new T.Mesh(g,mR));m.position.set(cx,yb,cz);m.rotation.y=an;m.castShadow=m.receiveShadow=true}
   /* ses deux piliers montent du fond du ravin */
   poser(rocher(V.n*5+31,true),mR,[-1,1].map(c=>({x:cx+V.vx*c*A,z:cz+V.vz*c*A,a:c*1.3+V.n,R:9})),a=>{O_.position.set(a.x,fond-.5,a.z);O_.rotation.set(0,a.a,0);O_.scale.set(a.R,(yb+3-fond)/3,a.R)},1);
   /* le rideau d'eau : il part de sous l'arche et tombe jusqu'à la rivière */
   const nx=28,ny=22,y0=eau+.05,Po=[],U=[],I=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*l,f=j/ny,y=lerp(yb+B*Math.sqrt(1-(x/A)**2),y0,f),t=T0+Math.sin(x*.42+f*5)*.3*f;Po.push(V.o.x+V.ux*t+V.vx*x,y,V.o.z+V.uz*t+V.vz*x);U.push(x/9,y/14);if(j<ny&&i<nx){const k=j*(nx+1)+i;I.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1)}}
   const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(Po,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
   const t1=texChute(r),t2=texChute(r);t1.repeat.set(.62,1);t2.repeat.set(.37,.7);const voile=o=>Lam({color:"#eaf7ff",emissive:"#9fc4d6",emissiveIntensity:.55,transparent:true,side:double,depthWrite:false,...o});
   add(new T.Mesh(g,Lam({color:"#b4e2ee",emissive:"#5aa5ba",emissiveIntensity:.5,transparent:true,opacity:.4,side:double,depthWrite:false})));for(const[t,op]of[[t1,1],[t2,.85]]){const o=add(new T.Mesh(g,voile({map:t,opacity:op})));o.renderOrder=2}
   /* l'écume au pied du rideau, et un arc-en-ciel dans la brume */
   const tb=texBrume(),mb=Bas({map:tb,transparent:true,opacity:.5,depthWrite:false,color:"#f4fbff",side:double}),G_=new T.PlaneGeometry(1,1),L=[];
   const ec=add(new T.Mesh(G_,mb));ec.rotation.x=-Math.PI/2;ec.position.set(cx,eau+.18,cz);ec.scale.set(l*2.5,20,1);ec.rotation.z=-an;
   for(let i=0;i<9;i++){const b=add(new T.Mesh(G_,mb)),x=(i/8*2-1)*l*.9;b.position.set(cx+V.vx*x+(r()-.5)*4,eau+2.5+r()*7,cz+V.vz*x+(r()-.5)*4);b.scale.setScalar(10+r()*8);b.userData.p=r()*6;L.push(b)}
   for(let i=0;i<8;i++){const b=add(new T.Mesh(G_,mb)),x=(i/7*2-1)*l*.92;b.position.set(cx+V.vx*x,yb+B*Math.sqrt(1-(x/A)**2)-5.2+r(),cz+V.vz*x);b.scale.setScalar(6+r()*3);b.userData.p=r()*6;L.push(b)}
   const ta=tex(toile(256,128,x=>{const c=["#ff3b30","#ff9500","#ffe14a","#4cd964","#3fa9ff","#6a5cff"];for(let i=0;i<6;i++){x.strokeStyle=c[i];x.lineWidth=5.4;x.beginPath();x.arc(128,128,121-i*5,Math.PI,0);x.stroke()}x.globalCompositeOperation="destination-in";const g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,"#0000");g.addColorStop(.22,"#000");g.addColorStop(.78,"#000");g.addColorStop(1,"#0000");x.fillStyle=g;x.fillRect(0,0,256,128)}));
   const arc=add(new T.Mesh(G_,Bas({map:ta,transparent:true,opacity:.34,depthWrite:false,side:double,blending:T.AdditiveBlending})));arc.position.set(cx-V.ux*15,eau+12,cz-V.uz*15);arc.rotation.y=an;arc.scale.set(60,30,1);arc.renderOrder=3;
   M.anime.push((tt,cam)=>{t1.offset.y=(tt*.62)%1;t2.offset.y=(tt*.41)%1;for(const b of L){if(cam)b.quaternion.copy(cam.quaternion);b.scale.setScalar((b.userData.s||=b.scale.x)*(1+.12*Math.sin(tt*1.3+b.userData.p)))}});
   /* pour le jeu : où est le rideau (éclaboussures quand un kart le traverse) */
   M.rideau={x:cx,z:cz,ux:V.ux,uz:V.uz,l,T0,haut:yb+B}}
  /* ---- les culées en béton sous la route, de chaque côté du vide ---- */
  if(sautR){const Lb=[],be="#8c8f94",be2="#6f7378",w=2*(hw+MARGE)+1.6;for(const[s,sg]of[[V.r.s0,-1],[V.r.s1,1]]){P.pos(s+sg*2.4,0,o3);const m=mat(o3.x,o3.y,o3.z,1,1,1,0,o3.a,0),p=(L)=>L.forEach(q=>{q[2]=m.clone().multiply(q[2]);Lb.push(q)});
    p([B(0,-4.6,0,w,9,6.4,be),B(0,-9.6,-sg*1.2,w+1.2,1.4,8.4,be2),B(0,-.55,-sg*3.3,w,.5,.5,be2)]);for(const c of[-1,-.6,-.2,.2,.6,1])p([B(c*(w/2-.6),-5.2,-sg*3.3,1.1,9.6,.9,be2)])}
   const o=add(new T.Mesh(fuse(Lb),VC()));o.castShadow=true;o.receiveShadow=true}
  else pont(X,V);
  /* ---- de grandes aiguilles de roche qui montent du fond ---- */
  if(!canal){const L=[],E=hw+MARGE+11;for(const sg of[-1,1])for(let c=E+r()*8;c<(sg<0?lg:ld)*.8;c+=13+r()*17){const w=V.larg(sg*c)-mur-4;if(w<5)continue;const t=(r()*2-1)*w*.8;V.pt(t,sg*c,q3);const R=2.6+r()*3.4;L.push({x:q3.x,z:q3.z,R,h:yr-fond-(1+r()*9)+(r()<.3?5:0),a:r()*6.3})}
   const m=roche({...st.ro,k:st.ro.k*1.4});for(const g of[1,2]){const l=L.filter((_,i)=>i%2==g-1);poser(rocher(V.n*5+g*3,true),m,l,a=>{O_.position.set(a.x,fond-.5,a.z);O_.rotation.set(0,a.a,0);O_.scale.set(a.R,a.h/3,a.R)},1)}}
  /* ---- des bateaux sur le canal ---- */
  if(canal&&!leger){const coque="#27425e",bl="#f1efe8",g=fuse([B(0,.35,0,3.4,1.1,9,coque),Cy(0,.35,5.6,.05,1.7,3.2,coque,Math.PI/2,Math.PI/4,0,4),B(0,.95,0,3.5,.14,9.1,"#c9a26a"),B(0,1.7,-1.2,2.5,1.4,4,bl),B(0,2.45,-1.2,2.8,.14,4.4,"#b5332c"),B(0,1.8,-1.2,2.54,.5,3.4,"#22303f"),Cy(0,3.2,-2.4,.06,.06,1.5,"#ddd"),B(0,1.2,3,1.2,.5,1.2,"#d98a2b")]),Bt=[];
   for(let i=0;i<3;i++){const b=add(new T.Mesh(g,VC()));b.castShadow=true;b.userData={c:lerp(-lg+14,ld-14,(i+.5)/3),t:(i-1)*V.G*.5,v:(i%2?-1:1)*(2.2+i*.7)};Bt.push(b)}
   M.anime.push(tt=>{for(const b of Bt){const u=b.userData,l0=-lg+12,l1=ld-12,L=l1-l0;let c=((u.c-l0+u.v*tt)%(2*L)+2*L)%(2*L),sens=u.v>0?1:-1;if(c>L){c=2*L-c;sens=-sens}V.pt(u.t,l0+c,q3);b.position.set(q3.x,eau-.25+Math.sin(tt*1.3+u.t)*.06,q3.z);b.rotation.y=Math.atan2(V.vx*sens,V.vz*sens)}})}
 }}
/* des barres (poutres, câbles, poteaux) entre deux points : [ax, ay, az, bx, by, bz, épaisseur, épaisseur 2] */
function barres(add,L,m,ombre=true){if(!L.length)return;const I=new T.InstancedMesh(new T.BoxGeometry(1,1,1),m,L.length),O=new T.Object3D(),up=new T.Vector3(0,1,0),d=new T.Vector3();
 L.forEach((q,i)=>{d.set(q[3]-q[0],q[4]-q[1],q[5]-q[2]);const l=d.length();O.position.set((q[0]+q[3])/2,(q[1]+q[4])/2,(q[2]+q[5])/2);O.quaternion.setFromUnitVectors(up,d.normalize());O.scale.set(q[6],l,q[7]||q[6]);O.updateMatrix();I.setMatrixAt(i,O.matrix)});I.computeBoundingSphere();I.castShadow=ombre;I.frustumCulled=false;return add(I)}
/* ---- les ponts : "pierre" = viaduc à arches, "bois" = pont sur pilotis croisés, "suspendu" = grand pont à câbles ---- */
function pont(X,V){const{M,P,C,r,add,relief,bande,poser,debout}=X,hw=C.larg,E=hw+MARGE,o3={},s0=V.r.s0-2.5,s1=V.r.s1+2.5,sty=V.r.pont||"pierre";
 const W=(s,d,h=0)=>{P.pos(s,d,o3);return[o3.x,o3.y+h,o3.z]},sol=p=>Math.max(relief(p[0],p[2])[1],V.eau-1);
 const mP=sty=="pierre"?roche({c1:"#857e74",c2:"#b0a797",neige:C.id=="montagne"?1:0,k:.3,cote:double}):sty=="bois"?Lam({color:"#8d653c",side:double}):Lam({color:"#8d9299",side:double});
 /* trottoirs, rives et dessous du tablier */
 for(const c of[-1,1])bande([[c*(E+.5),-1.1],[c*(E+.5),.17],[c*(hw+.25),.13],[c*(hw+.25),-.3]],s0,s1,mP,{trou:0,ls:4});bande([[-E-.5,-1.1],[0,-1.1],[E+.5,-1.1]],s0,s1,mP,{trou:0,ls:4});
 if(sty=="pierre"){for(const c of[-1,1])bande([[c*(E+.55),.17],[c*(E+.55),1.25],[c*(E-.05),1.25],[c*(E-.05),.17]],s0,s1,mP,{trou:0});
  const n=Math.max(2,Math.round((s1-s0)/16)),tr=(s1-s0)/n,ep=3.4,Po=[],I=[],Lb=[],m=16;
  for(let k=0;k<n;k++){const a=s0+k*tr+(k?ep/2:0),b=s0+(k+1)*tr-(k<n-1?ep/2:0),R=(b-a)/2;for(const c of[-1,1]){const base=Po.length/3;for(let i=0;i<=m;i++){const u=i/m,p=W(a+(b-a)*u,c*(E+.5),-1.1);Po.push(...p,p[0],p[1]-.9-R*(1-Math.sqrt(Math.max(0,1-(2*u-1)**2))),p[2]);if(i<m){const q=base+i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}
    if(c>0){const g=base-(m+1)*2;for(let i=0;i<m;i++){const q=g+i*2+1,w=base+i*2+1;I.push(q,w,q+2,w,w+2,q+2)}}}
   if(k){const s=s0+k*tr,p=W(s,0,-2-(tr-ep)/2),a=o3.a;let bas=1e9;for(const d of[-E,0,E])for(const e of[-2,2]){const q=W(s+e,d);bas=Math.min(bas,sol(q))}const h=p[1]-bas+2,w=2*E+1;
    Lb.push([new T.BoxGeometry(1,1,1),"#fff",mat(p[0],p[1]-h/2,p[2],w,h,ep,0,a,0)],[new T.BoxGeometry(1,1,1),"#fff",mat(p[0],bas+.4,p[2],w+2.4,4.5,ep+2,0,a,0)],[new T.BoxGeometry(1,1,1),"#fff",mat(p[0],p[1]+.2,p[2],w+.9,.7,ep+.8,0,a,0)])}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(Po,3));g.setIndex(I);g.computeVertexNormals();const o=add(new T.Mesh(g,mP));o.castShadow=true;o.receiveShadow=true;if(Lb.length){const q=add(new T.Mesh(fuse(Lb),mP));q.castShadow=true;q.receiveShadow=true}}
 if(sty=="bois"){const L=[],e=.36,Lr=[];let av=null;for(let s=s0+1.2;s<=s1-1.19;s+=4.7){const ds=[-E-.1,-E*.36,E*.36,E+.1],tops=ds.map(d=>W(s,d,-1.1)),feet=ds.map((d,i)=>{const p=W(s,d*(i%3?1:1.3),-1.1);p[1]=sol(p)-.7;return p});tops.forEach((t,i)=>L.push([...t,...feet[i],e]));
   const yB=Math.max(...feet.map(f=>f[1])),at=(i,y)=>{const t=tops[i],f=feet[i],u=clamp((t[1]-y)/(t[1]-f[1]||1));return[lerp(t[0],f[0],u),lerp(t[1],f[1],u),lerp(t[2],f[2],u)]};
   for(let y=tops[0][1]-.25;y>yB+.5;y-=5.4){L.push([...at(0,y),...at(3,y),e*.75]);if(y-5.4>yB+.5){L.push([...at(0,y),...at(3,y-5.4),e*.55]);L.push([...at(3,y),...at(0,y-5.4),e*.55])}}
   if(av)for(const i of[0,3]){L.push([...av[i],...tops[i],e*.9]);const y=tops[i][1]-5.4;if(y>yB+.5)L.push([...av.at(i,y+5.4),...at(i,y),e*.55])}av=tops;av.at=at}
  /* rambardes en bois */
  for(const c of[-1,1]){let p=null;for(let s=s0;s<=s1+.01;s+=2.35){const a=W(s,c*(E+.3),.1),b=W(s,c*(E+.3),1.3);Lr.push([...a,...b,.17]);if(p)for(const h of[.62,1.18]){Lr.push([p[0],p[1]+h,p[2],a[0],a[1]+h,a[2],.11,.2])}p=a}}
  barres(add,L,Lam({color:"#7a5433"}));barres(add,Lr,Lam({color:"#9a7044"}))}
 if(sty=="suspendu"){const Lp=[],Lc=[],Lh=[],Lr=[],Lu=[],H=25,ta=s0+7,tb=s1-7,an=17,D=E+1.7;
  for(const s of[ta,tb]){for(const c of[-1,1])Lp.push([...W(s,c*D,-11),...W(s,c*D,H),2.2,2.8]);for(const h of[H-1.6,H*.6,-1.9])Lp.push([...W(s,-D,h),...W(s,D,h),1.5,2])}
  const yc=s=>s<ta?lerp(.9,H-.4,(s-(s0-an))/(ta-(s0-an))):s>tb?lerp(H-.4,.9,(s-tb)/(s1+an-tb)):2.4+(H-2.8)*(2*(s-ta)/(tb-ta)-1)**2;
  for(const c of[-1,1]){let p=null,k=0;for(let s=s0-an;s<=s1+an+.01;s+=1.5,k++){const q=W(s,c*D,yc(s));if(p)Lc.push([...p,...q,.36]);p=q;if(k%2==0&&s>ta+1&&s<tb-1)Lh.push([...q,...W(s,c*(E+.45),.1),.09]);if(k%3==1)Lu.push({x:q[0],y:q[1]+.34,z:q[2]})}
   p=null;for(let s=s0;s<=s1+.01;s+=3){const a=W(s,c*(E+.3),.1);Lr.push([...a,a[0],a[1]+1.2,a[2],.12]);if(p)for(const h of[.6,1.15])Lr.push([p[0],p[1]+h,p[2],a[0],a[1]+h,a[2],.08]);p=a}}
  const rouge=Lam({color:V.r.teinte||"#c2452c"});barres(add,Lp,rouge);barres(add,Lc,rouge);barres(add,Lh,Lam({color:"#d9dde2"}),false);barres(add,Lr,Lam({color:"#59606a"}),false);
  poser(new T.SphereGeometry(.2,6,4),Bas({color:"#ffe7a8"}),Lu,debout,0)}}
const lon_=(V,c)=>c<0?V.lg:V.ld;
