/* Tennis foot : les trois courts en 3D (sol, filet, gradins, public, arbres ou immeubles, projecteurs). */
import * as T from "../golf/three.min.js";
import{fuse,mat,hasard,bruit,TEMPS,espece,plante,imgFeuilles,tex,toile}from"../golf/monde.js?v=5";
import{creerPublic,REGARD,FETE}from"../kart/public.js?v=9";
import{cielImage}from"../kart/mondes.js?v=9";
import{L,W,FILET}from"./regles.js?v=1";
const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,FX=W+5.4,FZ=L+6.4,POL="'Barlow Condensed','Arial Narrow',Arial,sans-serif";
const Lam=o=>new T.MeshLambertMaterial(o),Bas=o=>new T.MeshBasicMaterial({toneMapped:false,...o});
const B=(x,y,z,a,b,c,col,rx=0,ry=0,rz=0)=>[new T.BoxGeometry(1,1,1),col,mat(x,y,z,a,b,c,rx,ry,rz)];
const Cy=(x,y,z,r1,r2,h,col,rx=0,ry=0,rz=0,n=12)=>[new T.CylinderGeometry(r1,r2,h,n),col,mat(x,y,z,1,1,1,rx,ry,rz)];
export const COURTS={
 gazon:{ciel:["../golf/ciels/lac.webp",[.14,.245,-.95]],soleil:[-.5,.78,.42],solC:"#fff2d6",solI:3.1,cielH:"#d6ebff",cielB:"#93ad68",cielI:2,halo:"#fff3d2",brume:"#cfe8f6",brumeD:[60,420],expo:1.02,
  jeu:["#6fae42","#5f9c38"],bord:["#4f8a34","#477f30"],ligne:"#ffffff",bache:["#0b5a37","#ffd400"],sieges:["#0b6b3f","#f2f4f0"],loin:"#5d9440",arbre:"chene",feuilles:["#6fa23f","#5c9238","#86b34c","#79a845"]},
 terre:{ciel:["../golf/ciels/cote.webp",[-.19,.20,-.96]],soleil:[-.62,.66,.36],solC:"#ffe0b8",solI:3.3,cielH:"#ecd6f4",cielB:"#c79a74",cielI:2.05,halo:"#ff9a4a",brume:"#ffcba0",brumeD:[70,480],expo:1,
  jeu:["#c9683a","#bf5f34"],bord:["#b65a33","#ad532e"],ligne:"#fdf6ec",bache:["#123c63","#ffffff"],sieges:["#e07a2e","#f6e7d2"],loin:"#c9a56a",arbre:"parasol",feuilles:["#74a052","#82a95a","#69934e"]},
 dur:{ciel:["../kart/ciels/ville.webp",[.35,.11,-.93]],soleil:[.45,.8,.4],solC:"#ffe6cc",solI:2.7,cielH:"#c0b6e6",cielB:"#a07f70",cielI:2.5,halo:"#ffc890",brume:"#c98a80",brumeD:[80,600],expo:1.12,
  jeu:["#2b63c4","#2a60bd"],bord:["#17805f","#167a5a"],ligne:"#ffffff",bache:["#14203c","#ffd400"],sieges:["#2a4fa0","#ffd400"],loin:"#5b5a5f",ville:1}};
const images={};
export const imageCiel=k=>images[k]||=new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{delete images[k];ok(null)};i.src=new URL(COURTS[k].ciel[0],import.meta.url)});

export function construireCourt(ren,k,{leger=false,img=null}={}){
 const th=COURTS[k],r=hasard(k.length*91+7),sc=new T.Scene(),M={scene:sc},add=o=>{sc.add(o);return o},AN=Math.min(8,ren.capabilities.getMaxAnisotropy());
 const poseMat=(g,m,ombre=true)=>{const o=new T.Mesh(g,m);o.castShadow=ombre;o.receiveShadow=true;return add(o)},VC=o=>Lam({vertexColors:true,...o});
 /* ---- lumière et ciel ---- */
 sc.fog=new T.Fog(th.brume,...th.brumeD);const sol=new T.Vector3(...th.soleil).normalize(),di=add(new T.DirectionalLight(th.solC,th.solI)),S=leger?1024:2048;di.position.copy(sol).multiplyScalar(50);di.castShadow=true;di.shadow.mapSize.set(S,S);Object.assign(di.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:5,far:110});di.shadow.bias=-.0005;di.shadow.normalBias=.035;di.shadow.radius=2.2;sc.add(di.target);
 add(new T.HemisphereLight(th.cielH,th.cielB,th.cielI));const ap=add(new T.DirectionalLight(th.cielH,.8));ap.position.set(-sol.x,.7,1);
 M.soleil=new T.Vector3(...th.ciel[1]).normalize();if(img)add(cielImage(img,th.halo,M.soleil));else sc.background=new T.Color(th.cielH);

 /* ---- le sol : une grande image dessinée, avec les bandes de tonte, les traces de jeu et les lignes ---- */
 const px=leger?64:112,w=Math.round(FX*2*px),h=Math.round(FZ*2*px),q=(X,Z)=>[(X+FX)*px,(Z+FZ)*px],img0=toile(w,h,x=>{
  const rect=(x0,z0,x1,z1,c)=>{const[a,b]=q(x0,z0);x.fillStyle=c;x.fillRect(a,b,(x1-x0)*px,(z1-z0)*px)};
  rect(-FX,-FZ,FX,FZ,th.bord[0]);if(k=="gazon")for(let i=0;i<Math.ceil(FZ*2/1.6);i+=2)rect(-FX,-FZ+i*1.6,FX,-FZ+i*1.6+1.6,th.bord[1]);
  rect(-W,-L,W,L,th.jeu[0]);if(k=="gazon")for(let i=0;i<10;i+=2)rect(-W,-L+i*1.6,W,-L+i*1.6+1.6,th.jeu[1]);
  /* le grain : brins d'herbe, terre ou résine */
  const n=leger?26000:90000;for(let i=0;i<n;i++){const a=r()*w,b=r()*h,c=r();if(k=="gazon"){x.strokeStyle=c<.5?`rgba(20,50,8,${.1+r()*.16})`:`rgba(214,240,140,${.08+r()*.15})`;x.lineWidth=.8+r();x.beginPath();x.moveTo(a,b);x.lineTo(a+(r()-.5)*4,b-3-r()*7);x.stroke()}
   else{x.fillStyle=c<.5?`rgba(30,14,8,${k=="dur"?.05+r()*.07:.05+r()*.12})`:`rgba(255,236,214,${k=="dur"?.04+r()*.06:.05+r()*.13})`;const s=.8+r()*(k=="terre"?2.6:1.5);x.fillRect(a,b,s,s)}}
  /* l'usure derrière les lignes de fond et de longues traces de glissade */
  for(const s of[-1,1]){for(let i=0;i<(k=="dur"?20:70);i++){const[a,b]=q((r()+r()-1)*3,s*(L+.1+(r()-.4)*1.6)),R=(.3+r()*.7)*px,g=x.createRadialGradient(a,b,0,a,b,R),c=k=="gazon"?"150,132,70":k=="terre"?"226,150,104":"255,255,255";g.addColorStop(0,`rgba(${c},${k=="dur"?.03:.09})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(a-R,b-R,R*2,R*2)}
   if(k!="gazon")for(let i=0;i<34;i++){const[a,b]=q((r()+r()-1)*3.6,s*(L-1+r()*3));x.strokeStyle=k=="terre"?`rgba(120,48,22,${.08+r()*.12})`:`rgba(10,20,50,${.05+r()*.1})`;x.lineWidth=3+r()*5;x.beginPath();x.moveTo(a,b);x.lineTo(a+(r()-.5)*150,b+(r()-.5)*36);x.stroke()}}
  /* les lignes */
  const l=.075,li=(a,b,c,d)=>{rect(a,b,c,d,th.ligne);for(let i=0;i<40;i++){const[X,Z]=q(lerp(a,c,r()),lerp(b,d,r()));x.fillStyle=th.jeu[0]+"44";x.fillRect(X,Z,2+r()*3,2+r()*3)}};
  for(const s of[-1,1]){li(-W,s*L-(s>0?l:0),W,s*L+(s>0?0:l));li(s*W-(s>0?l:0),-L,s*W+(s>0?0:l),L);li(-W,s*4.3-l/2,W,s*4.3+l/2);li(-l/2,s*L-(s>0?.28:0),l/2,s*L+(s>0?0:.28))}li(-l/2,-4.3,l/2,4.3);
  /* le nom peint au sol derrière chaque ligne de fond */
  for(const s of[-1,1]){const[a,b]=q(0,s*(L+3.6));x.save();x.translate(a,b);x.font=`800 ${1.15*px}px ${POL}`;x.textAlign="center";x.textBaseline="middle";x.globalAlpha=k=="dur"?.85:.5;x.fillStyle="#fff";x.fillText("FOOT MAX +",0,0);x.restore()}});
 {const t=tex(img0);t.anisotropy=AN;const m=new T.Mesh(new T.PlaneGeometry(FX*2,FZ*2).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:t,roughness:k=="dur"?.62:.95}));m.receiveShadow=true;add(m)}
 {const m=new T.Mesh(new T.CircleGeometry(400,40).rotateX(-Math.PI/2),Lam({color:th.loin}));m.position.y=-.06;add(m)}

 /* ---- le filet : il se creuse au milieu et tremble quand le ballon tape dedans ---- */
 const fw=W+.62,creux=x=>FILET+.07*(x/fw)**2,gF=new T.PlaneGeometry(1,1,36,7),pF=gF.attributes.position,uvF=gF.attributes.uv,base=[];for(let i=0;i<pF.count;i++){const X=pF.getX(i)*2*fw,f=pF.getY(i)+.5,Y=f*(creux(X)-.03)+.02;base.push([X,Y,f]);pF.setXYZ(i,X,Y,0);uvF.setXY(i,X/.09,Y/.09)}
 const maille=tex(toile(64,64,x=>{x.strokeStyle="#10151a";x.lineWidth=11;x.strokeRect(0,0,64,64)}),true);maille.anisotropy=AN;
 const filet=new T.Mesh(gF,Lam({map:maille,transparent:true,side:T.DoubleSide,depthWrite:false}));filet.renderOrder=2;add(filet);
 const gB=new T.BoxGeometry(1,.075,.03,36,1,1),pB=gB.attributes.position,bB=[];for(let i=0;i<pB.count;i++){const X=pB.getX(i)*2*fw;bB.push([X,creux(X)-.03+pB.getY(i),pB.getZ(i)]);pB.setXYZ(i,...bB[i])}gB.computeVertexNormals();const bande=poseMat(gB,Lam({color:"#ffffff"}));
 poseMat(fuse([...[-1,1].flatMap(s=>[Cy(s*fw,.56,0,.045,.045,1.12,"#e9ecef"),[new T.SphereGeometry(.06,12,8),"#ffd400",mat(s*fw,1.14,0)],Cy(s*fw,.03,0,.13,.15,.06,"#3a4149")]),B(0,.49,0,.06,.98,.022,"#ffffff")]),VC());
 let choc=null;M.toucherFilet=(x,y,s)=>choc={x,y,s,t:0};
 const vibrer=dt=>{if(!choc)return;choc.t+=dt;const A=.34*choc.s*Math.exp(-choc.t*4.2)*Math.cos(choc.t*17);const f=(X,Y,h)=>A*Math.exp(-(((X-choc.x)/1.1)**2))*(.25+.75*Math.min(1,h*1.6))*Math.sin(Math.min(1,h+.15)*2.6);for(let i=0;i<base.length;i++)pF.setZ(i,f(base[i][0],base[i][1],base[i][2]));for(let i=0;i<bB.length;i++)pB.setZ(i,bB[i][2]+f(bB[i][0],1,1)*.55);pF.needsUpdate=pB.needsUpdate=true;if(choc.t>1.6)choc=null};

 /* ---- les bâches autour du court ---- */
 const texB=(lo)=>{const t=tex(toile(2048,128,(x,a,b)=>{x.fillStyle=th.bache[0];x.fillRect(0,0,a,b);x.fillStyle=th.bache[1];x.fillRect(0,0,a,5);x.fillRect(0,b-5,a,5);x.textAlign="center";x.textBaseline="middle";[["FOOT MAX +",256],["TENNIS FOOT",768],["FOOT MAX +",1280],["PIED OU TÊTE",1792]].forEach(([m,X])=>{x.font=`800 72px ${POL}`;x.fillText(m,X,b/2+5)})}),true);t.repeat.set(lo/18,1);t.anisotropy=AN;return t};
 const bache=(x,z,a,lo)=>{const g=new T.PlaneGeometry(lo,1.12),m=new T.Mesh(g,Lam({map:texB(lo),side:a==Math.PI?T.FrontSide:T.DoubleSide}));m.position.set(x,.56,z);m.rotation.y=a;m.castShadow=m.receiveShadow=true;add(m)};bache(0,-FZ,0,FX*2);bache(0,FZ,Math.PI,FX*2);bache(-FX,0,Math.PI/2,FZ*2);bache(FX,0,-Math.PI/2,FZ*2);

 /* ---- gradins et public ---- */
 const PUB=creerPublic({add,r,th:{bord:[th.sieges[0],"#ffffff"],panneau:[th.bache[0],th.bache[1]]},leger,climat:k=="terre"?"chaud":""});M.public=PUB;
 let nT=0;const tribune=(x,z,a,l,rg,toit)=>{nT++;const c=Math.cos(a),s=Math.sin(a),P=[],G=new Map();for(let i=0;i<rg;i++){const H=.75+i*.5,D=-i*.92;P.push(B(0,H/2,D,l,H,.92,i%2?"#b9c0c8":"#cdd3d9"));
   for(let u=-l/2+.4;u<l/2-.3;u+=.62){if(Math.abs(Math.abs(u)-l/4)<.55)continue;P.push(B(u,H+.2,D-.12,.48,.07,.44,th.sieges[(Math.floor(u/3)+i)%2?0:0]),B(u,H+.42,D-.34,.48,.42,.06,th.sieges[0]));if(r()<(leger?.42:.8)){const g=i>2?99:Math.floor((u+l/2)/10);G.has(g)||G.set(g,[]);const Z=D+.12;G.get(g).push({x:x+u*c+Z*s,z:z-u*s+Z*c,y:H,a:a+(r()-.5)*.4})}}
   for(const e of[-1,1])P.push(B(e*l/4,H+.02,D,.9,.05,.92,"#eceff2"))}
  const f=-rg*.92,H=rg*.5+3.4;P.push(B(0,H*.36,f,l,H*.72,.2,th.bache[0]));if(toit){P.push(B(0,H,f+rg*.46+.2,l+.6,.16,rg*1.02+1,"#f4f6f8",.07));for(let u=-l/2;u<=l/2+.1;u+=l/4)P.push(Cy(u,H/2,f+.15,.09,.09,H,"#8d97a3"))}
  const g=poseMat(fuse(P),VC());g.position.set(x,0,z);g.rotation.y=a;for(const[n,q]of G)PUB.peuple(q,{pres:n==99?-1:17})};
 const dx=FX+1.2,dz=-FZ-1.2;tribune(-dx,-2,Math.PI/2,21,6);tribune(dx,-2,-Math.PI/2,21,6);tribune(0,dz,0,17,8,true);
 /* la chaise de l'arbitre */
 {const X=-(W+1.75),P=[];for(const a of[-1,1])for(const b of[-1,1])P.push(Cy(X+a*.3,.85,b*.3,.025,.035,1.75,"#eceff2",-b*.05,0,a*.05));for(let i=0;i<4;i++)P.push(B(X+.36-i*.02,.35+i*.38,0,.04,.04,.62,"#eceff2"));P.push(B(X,1.72,0,.62,.07,.62,"#0b6b3f"),B(X-.3,2.08,0,.06,.7,.62,"#0b6b3f"),...[-1,1].map(b=>B(X,1.98,b*.32,.55,.05,.06,"#eceff2")));poseMat(fuse(P),VC());PUB.peuple([{x:X+.05,y:1.1,z:0,a:Math.PI/2}],{calme:1,supporters:0,pres:17})}
 /* bancs, sacs et glacières au bord */
 poseMat(fuse([-1,1].flatMap(s=>[B(-(W+3.4),.42,s*3.4,.45,.07,1.9,"#d9b27a"),B(-(W+3.62),.72,s*3.4,.06,.4,1.9,"#d9b27a"),...[-.8,.8].map(b=>B(-(W+3.42),.2,s*3.4+b,.4,.4,.07,"#59616b")),B(-(W+3.4),.2,s*5,.5,.4,.36,s>0?"#ffd400":"#d9252d"),B(-(W+3.4),.42,s*5,.54,.06,.4,"#fff")])),VC());

 /* ---- autour : arbres, ou immeubles et projecteurs ---- */
 const O=new T.Object3D(),cc=new T.Color(),poser=(g,m,Li,om,te)=>{const I=new T.InstancedMesh(g,m,Li.length);Li.forEach((a,i)=>{O.position.set(a.x,a.y||0,a.z);O.rotation.set(0,a.a,0);O.scale.setScalar(a.s);O.updateMatrix();I.setMatrixAt(i,O.matrix);if(te)I.setColorAt(i,cc.set(te[i%te.length]).multiplyScalar(.88+r()*.24))});I.castShadow=om;I.frustumCulled=false;return add(I)};
 if(th.arbre){const Li=[];for(let i=0;i<(leger?26:54);i++){const c=i%3,far=r()*18;Li.push(c==0?{x:(r()-.5)*70,z:-FZ-12-far}:{x:(c==1?-1:1)*(FX+11+far),z:lerp(-26,16,r())});Object.assign(Li[i],{a:r()*TAU,s:1+r()*.65})}const e=espece(th.arbre,r,leger?1:1.6);poser(e.t,VC(),Li,false);poser(e.p,plante(Lam({map:tex(imgFeuilles(r,true)),vertexColors:true,alphaTest:.42,side:T.DoubleSide}),{bal:"(.02+position.y*.009)"}),Li,false,th.feuilles)}
 if(th.ville){const fen=tex(toile(256,512,x=>{x.fillStyle="#7d86a0";x.fillRect(0,0,256,512);for(let i=0;i<8;i++)for(let j=0;j<16;j++){const v=r();x.fillStyle=v<.4?"#ffdf9a":v<.6?"#ffc46a":"#33405f";x.fillRect(i*32+5,j*32+6,22,21)}}),true),P=[];for(let i=0;i<44;i++){const c=i%3,a=5+r()*6,H=12+r()*r()*42,X=c==0?(r()-.5)*110:(c==1?-1:1)*(30+r()*45),Z=c==0?-44-r()*50:lerp(-60,10,r()),g=new T.BoxGeometry(a,H,a),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,u.getX(j)*a/8,u.getY(j)*H/16);P.push([g,["#c9b7c6","#b3a4bd","#d8bfb4","#9a94b4"][i%4],mat(X,H/2-.1,Z)])}
  const m=Lam({map:fen,vertexColors:true,emissive:"#ffffff",emissiveMap:fen,emissiveIntensity:.32});poseMat(fuse(P),m,false);
  const F=[],E=[];for(const[X,Z]of[[-FX-8,-FZ-3],[FX+8,-FZ-3],[-FX-8,12],[FX+8,12]]){F.push(Cy(X,6.5,Z,.14,.24,13,"#8d97a3"));const a=Math.atan2(-X,-Z);F.push(B(X,13,Z,3.2,1.9,.3,"#39424d",0,a));for(let i=0;i<4;i++)for(let j=0;j<2;j++)E.push([new T.CircleGeometry(.33,16),"#fff",mat(X+Math.cos(a)*(i-1.5)*.76+Math.sin(a)*.17,12.6+j*.8,Z-Math.sin(a)*(i-1.5)*.76+Math.cos(a)*.17,1,1,1,0,a,0)])}poseMat(fuse(F),VC(),false);const g=new T.Mesh(fuse(E),Bas({color:new T.Color(3,2.8,2.4),fog:false}));add(g)}

 const f3=new T.Vector3();let fx=0,fy=0;
 M.fete=v=>fx=Math.max(fx,v);M.oooh=v=>fy=Math.max(fy,v);
 M.vie=(dt,t,b)=>{TEMPS.value=t;REGARD.value.set(b.x,b.z);fx=Math.max(0,fx-dt*.42);fy=Math.max(0,fy-dt*.9);FETE.value.set(Math.min(1,fx*1.6),Math.min(1,fy*1.6));vibrer(dt)};
 M.vue=cam=>PUB.vue(cam);
 M.jeter=()=>{FETE.value.set(0,0);const vus=new Set();sc.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose();for(const m of[].concat(o.material||[]))if(!vus.has(m)){vus.add(m);for(const c in m)if(m[c]&&m[c].isTexture)m[c].dispose();m.dispose()}});di.shadow.map&&di.shadow.map.dispose()};
 sc.updateMatrixWorld(true);return M}
