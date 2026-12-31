/* Foot Kart : l'arrivée. La ligne d'arrivée est une cage de but géante, avec un vrai filet qui bouge.
   Le premier kart qui la franchit au dernier tour marque le but de la victoire : le ballon part dans le filet, qui se gonfle. */
import * as T from "../golf/three.min.js";
import{fuse,mat,tex,toile}from"../golf/monde.js?v=5";
const B=(x,y,z,a,b,c,col,rx=0,ry=0,rz=0)=>[new T.BoxGeometry(1,1,1),col,mat(x,y,z,a,b,c,rx,ry,rz)];
const Cy=(x,y,z,r1,r2,h,col,rx=0,ry=0,rz=0,n=12)=>[new T.CylinderGeometry(r1,r2,h,n),col,mat(x,y,z,1,1,1,rx,ry,rz)];
const POL="'Barlow Condensed','Arial Narrow',Arial,sans-serif",lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
/* le filet : des mailles blanches de 50 cm, le reste est transparent */
const texFilet=()=>{const t=tex(toile(64,64,x=>{x.clearRect(0,0,64,64);x.strokeStyle="#ffffff";x.lineWidth=4.2;x.lineCap="square";for(const a of[0,32,64]){x.beginPath();x.moveTo(a,0);x.lineTo(a,64);x.stroke();x.beginPath();x.moveTo(0,a);x.lineTo(64,a);x.stroke()}}),true);t.anisotropy=8;return t};

export function arrivee(X){const{M,P,C,add,ballon,mats=[]}=X,hw=C.larg,w=hw+4.55,h=7.4,D=6.6,hb=5.9,bas=4.3,o3={},blanc="#ffffff",gris="#dfe5ea";
 const VC=()=>new T.MeshLambertMaterial({vertexColors:true}),g=new T.Group();P.pos(1.5,0,o3);g.position.set(o3.x,o3.y,o3.z);g.rotation.y=o3.a;add(g);
 /* ---- les montants : deux poteaux, la barre, et le cadre arrière qui tient le filet ---- */
 {const lc=Math.hypot(D,h-hb),ac=Math.atan2(D,hb-h),L=[Cy(-w,h/2,0,.3,.3,h,blanc,0,0,0,16),Cy(w,h/2,0,.3,.3,h,blanc,0,0,0,16),Cy(0,h,0,.3,.3,w*2+.6,blanc,0,0,Math.PI/2,16),Cy(0,hb,D,.13,.13,w*2+.26,gris,0,0,Math.PI/2,8)];
  for(const c of[-1,1])L.push(Cy(c*w,hb/2,D,.15,.15,hb,gris,0,0,0,8),Cy(c*w,(h+hb)/2,D/2,.13,.13,lc,gris,ac,0,0,8),B(c*w,.12,0,1,.24,1,"#8a929b"),B(c*w,.1,D,.6,.2,.6,"#8a929b"));
  const m=new T.Mesh(fuse(L),VC());m.castShadow=true;g.add(m)}
 /* la banderole, des deux côtés de la barre */
 {const t=tex(toile(1024,160,x=>{x.fillStyle="#0b6b3f";x.fillRect(0,0,1024,160);x.fillStyle="#ffd400";x.fillRect(0,0,1024,10);x.fillRect(0,150,1024,10);x.font=`800 128px ${POL}`;x.textAlign="center";x.textBaseline="middle";x.fillText("⚽ FOOT MAX + ⚽",512,86)}));
  const b=new T.Mesh(new T.PlaneGeometry(13,2.03),new T.MeshBasicMaterial({map:t,toneMapped:false}));b.rotation.y=Math.PI;b.position.set(0,h-.95,-.34);g.add(b);const b2=b.clone();b2.rotation.y=0;b2.position.z=.34;g.add(b2)}
 /* ---- le filet : le toit, le rideau du fond (les karts passent dessous) et les deux côtés ---- */
 const Po=[],U=[],Pl=[],I=[];let n0=0;
 /* une nappe de filet : f(u,v) donne le point, k(u,v) dit de combien il peut bouger (0 = attaché à une barre), d = dans quel sens il se gonfle */
 const nappe=(nu,nv,f,k,d,lu,lv)=>{for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v),q=k(u,v);Po.push(p[0],p[1],p[2]);U.push(u*lu,v*lv);Pl.push(d[0]*q,d[1]*q,d[2]*q);if(i<nu&&j<nv){const a=n0+j*(nu+1)+i;I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}n0+=(nu+1)*(nv+1)};
 const sn=x=>Math.sin(Math.PI*x),lt=Math.hypot(D,h-hb);
 nappe(36,10,(u,v)=>[(u*2-1)*w,lerp(h,hb,v)-.34*sn(u)*sn(v),v*D],(u,v)=>sn(u)*sn(v),[0,.9,.5],w*2,lt);
 nappe(36,5,(u,v)=>[(u*2-1)*w,lerp(hb,bas,v),D+.12*sn(u)*v],(u,v)=>Math.sqrt(sn(u))*v,[0,-.15,1],w*2,hb-bas);
 for(const c of[-1,1])nappe(10,10,(u,v)=>[c*(w+.1*sn(u)*sn(v)),lerp(0,lerp(h,hb,u),v),u*D],(u,v)=>sn(u)*sn(v),[c*.8,0,.2],D,(h+hb)/2);
 const gf=new T.BufferGeometry();gf.setAttribute("position",new T.Float32BufferAttribute(Po,3));gf.setAttribute("uv",new T.Float32BufferAttribute(U,2));gf.setAttribute("pl",new T.Float32BufferAttribute(Pl,3));gf.setIndex(I);gf.computeVertexNormals();
 const uF={uT:{value:0},uBut:{value:new T.Vector4(0,5,D,0)}},mf=new T.MeshLambertMaterial({map:texFilet(),transparent:true,side:T.DoubleSide,depthWrite:false,color:"#ffffff",emissive:"#aab2bb",emissiveIntensity:.55});
 mf.onBeforeCompile=s=>{Object.assign(s.uniforms,uF);s.vertexShader="attribute vec3 pl;uniform float uT;uniform vec4 uBut;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
  {/* le vent fait frémir le filet ; au but, il se gonfle là où le ballon tape */
   vec3 dB=position-uBut.xyz;transformed+=pl*(sin(uT*1.9+position.x*.5+position.y*.7)*.07+sin(uT*3.1+position.x*1.3)*.03+uBut.w*exp(-dot(dB,dB)/16.));}`)};mf.customProgramCacheKey=()=>"filet1";
 const filet=new T.Mesh(gf,mf);filet.renderOrder=2;filet.frustumCulled=false;g.add(filet);
 /* ---- les grands projecteurs du stade, autour de l'arrivée ---- */
 if(mats.length){const L=[Cy(0,13,0,.24,.46,26,"#8d98a5",0,0,0,10),B(0,27,.2,6.4,3.8,.4,"#59636f"),B(0,24.6,-.25,.5,1.2,.5,"#59636f")],p=[];for(let i=0;i<5;i++)for(let j=0;j<3;j++)p.push([new T.CircleGeometry(.5,12),"#fffbe0",mat(-2.4+i*1.2,25.85+j*1.15,.43)]);
  const gm=fuse(L),gl=fuse(p),mv=VC(),ml=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});for(const[lx,lz]of mats){const ca=Math.cos(o3.a),sa=Math.sin(o3.a),x=o3.x+lx*ca+lz*sa,z=o3.z-lx*sa+lz*ca,y=M.haut(x,z)-.4,a=Math.atan2(o3.x-x,o3.z-z);for(const[ge,ma]of[[gm,mv],[gl,ml]]){const m=add(new T.Mesh(ge,ma));m.position.set(x,y,z);m.rotation.y=a;m.castShadow=ma==mv}}}
 /* ---- le but de la victoire ---- */
 const bal=ballon();bal.scale.setScalar(.78);bal.visible=false;g.add(bal);const RB=.74;let tb=-1,de=null,vers=null,fin=null;
 /* tout le but est une fonction du temps écoulé depuis le tir (pour pouvoir le remontrer au ralenti) */
 const VOL=.3,PRIS=.22,pose=q0=>{if(q0<VOL){const u=q0/VOL;bal.position.set(lerp(de[0],vers[0],u),lerp(de[1],vers[1],u)+1.1*Math.sin(Math.PI*u),lerp(de[2],vers[2],u));bal.rotation.set(-q0*16,0,0);uF.uBut.value.w=0;return}
  const q=q0-VOL;if(q<PRIS){/* le ballon s'enfonce dans le filet, qui se gonfle */const u=Math.sin(Math.PI/2*q/PRIS);uF.uBut.value.w=1.35*u;bal.position.set(vers[0],vers[1]-.3*u,vers[2]+1.15*u);return}
  /* puis il retombe, rebondit de moins en moins et roule dans un coin de la cage ; le filet tremble et se calme */
  const c=q-PRIS,u=clamp(c/1.9),e=1-(1-u)*(1-u),y0=vers[1]-.3,T1=Math.sqrt((y0-RB)/9.5);uF.uBut.value.w=1.35*Math.exp(-c*2.4)*Math.cos(c*10);
  bal.position.set(lerp(vers[0],fin[0],e*e),c<T1?y0-9.5*c*c:RB+(y0-RB)*.32*Math.abs(Math.sin((c-T1)*4.4))*Math.exp(-(c-T1)*2),lerp(vers[2]+1.15,fin[2],e));bal.rotation.set(e*5,0,-e*4*Math.sign(fin[0]))};
 let tp=null,main=false;
 /* k = le kart qui marque. Le ballon part de son nez, monte dans le filet du fond, puis retombe et roule dans un coin. */
 M.but=k=>{const dx=k.x-o3.x,dz=k.z-o3.z,ca=Math.cos(o3.a),sa=Math.sin(o3.a),lx=dx*ca-dz*sa,lz=dx*sa+dz*ca,c=lx<0?-1:1;de=[lx,1,lz+1.4];vers=[clamp(lx*.75,-w+2.5,w-2.5),5.15,D-.1];fin=[c*(w-.85),RB,D+1.6];tb=0;main=false;bal.visible=true;uF.uBut.value.set(vers[0],vers[1],D,0);pose(0)};
 M.butZero=()=>{tb=-1;de=null;main=false;bal.visible=false;uF.uBut.value.w=0};
 /* pour le ralenti : on impose le moment du but (négatif = avant le tir) ; butLibre rend la main */
 M.butA=t=>{if(!de)return;main=true;tb=t;bal.visible=t>=0;if(t>=0)pose(t);else uF.uBut.value.w=0};M.butLibre=()=>{main=false};
 /* où est la cage (pour la caméra du ralenti) */
 M.cage={x:o3.x,y:o3.y,z:o3.z,a:o3.a,w,h,D};
 M.anime.push(t=>{uF.uT.value=t;const dt=tp==null?0:clamp(t-tp,0,.05);tp=t;if(tb<0||main)return;tb+=dt;pose(tb)})}
