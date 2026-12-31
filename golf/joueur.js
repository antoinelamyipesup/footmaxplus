/* Foot golf : le joueur. Le corps est fait de volumes tournés anneau par anneau (jambes avec mollets, torse, doigts, visage), avec de vrais plis sur le tissu et des cheveux mèche par mèche. Il regarde vers +z. */
import * as T from "./three.min.js";
import{fuse,mat,hasard,bruit}from"./monde.js?v=5";
const TAU=Math.PI*2,V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,bosse=(x,c,l)=>Math.exp(-(((x-c)/l)**2));

/* un volume à partir d'anneaux [hauteur, rayon x, rayon z, centre x, centre z], du bas vers le haut ; pli(angle, t) ajoute du relief */
export function volume(R,n=20,m=4,pli){const L=[];for(let i=0;i<R.length-1;i++)for(let j=0;j<m;j++){const p0=R[Math.max(0,i-1)],p1=R[i],p2=R[i+1],p3=R[Math.min(R.length-1,i+2)],t=j/m;L.push([0,1,2,3,4].map(k=>{const a=p0[k]||0,b=p1[k]||0,c=p2[k]||0,d=p3[k]||0;return k?.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t):b+(c-b)*t}))}L.push([0,1,2,3,4].map(k=>R[R.length-1][k]||0));
 const P=[],U=[],I=[],h=L.length-1;L.forEach(([y,rx,rz,cx,cz],j)=>{for(let i=0;i<=n;i++){const a=(i%n)/n*TAU,k=1+(pli?pli(a,j/h):0);P.push(cx+Math.sin(a)*Math.max(.0004,rx)*k,y,cz+Math.cos(a)*Math.max(.0004,rz)*k);U.push(i/n,j/h);if(i<n&&j<h){const o=j*(n+1)+i;I.push(o,o+1,o+n+1,o+1,o+n+2,o+n+1)}}});
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 /* la couture de l'image ne doit pas se voir dans la lumière */
 const N=g.attributes.normal,s=V();for(let j=0;j<=h;j++){const a=j*(n+1),b=a+n;s.set(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,s.x,s.y,s.z);N.setXYZ(b,s.x,s.y,s.z)}return g}

const toile=(w,h,f,couleur=true,rep)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);if(couleur)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t};
const nuance=(c,k)=>"#"+new T.Color(c).multiplyScalar(k).getHexString();

export function joueur(me_){
 const peau=me_.peau||"#e8b98f",ma=me_.maillot||"#ffd400",sh=me_.short||"#14234b",hc=me_.cheveux||"#3a2415",co=me_.coupe||"court",ink=me_.encre||"#111",r=hasard(77),g=new T.Group();
 /* petites images : grain de peau, maille du tissu, côtes des chaussettes */
 const pore=toile(128,128,x=>{x.fillStyle="#888";x.fillRect(0,0,128,128);for(let i=0;i<2600;i++){const v=112+r()*48|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(r()*128,r()*128,1.6,1.6)}},false,[3,3]);
 const maille=toile(64,64,x=>{x.fillStyle="#777";x.fillRect(0,0,64,64);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?"#a4a4a4":"#5c5c5c";x.beginPath();x.ellipse(i*8+4,j*8+4,2.6,3.6,0,0,TAU);x.fill()}},false,[14,14]);
 const M=(o)=>new T.MeshStandardMaterial({metalness:0,...o}),
  mPeau=M({color:peau,roughness:.6,bumpMap:pore,bumpScale:.35}),mTete=M({color:"#fff",vertexColors:true,roughness:.56,bumpMap:pore,bumpScale:.3}),tissu=(c,o={})=>M({color:c,roughness:.88,bumpMap:maille,bumpScale:.5,side:T.DoubleSide,...o});
 const mk=(geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
 /* plis du tissu : plus marqués vers le bas et sous les bras */
 const plis=(f,k,gr)=>(a,t)=>{const s=Math.sin(a),c=Math.cos(a);return f*(1.15-t)*(Math.sin(a*k+t*5+gr)*.55+(bruit(s*2.6+gr+3,c*2.6+t*3.4+5)-.5)*2.2)+f*.8*(bruit(s*5+9,c*5+t*9+gr+7)-.5)};

 const hip=new T.Group();hip.position.y=.92;g.add(hip);const tor=new T.Group();tor.position.y=.08;hip.add(tor);
 /* bassin du short, avec la ceinture cachée par le maillot */
 const mShort=tissu(sh);hip.add(mk(volume([[-.115,.05,.05],[-.105,.13,.10],[-.03,.176,.122,0,-.008],[.05,.160,.112],[.11,.148,.102]],26,4,plis(.018,5,1)),mShort));

 /* maillot : large, il tombe sur le short ; numéro et nom dans le dos, liserés sur les côtés */
 const mMail=tissu("#fff",{map:toile(1024,512,x=>{x.fillStyle=ma;x.fillRect(0,0,1024,512);const cl=new T.Color(ma).getHSL({}).l;x.fillStyle=cl>.8?nuance(ma,.86):sh;for(const u of[256,768])x.fillRect(u-9,0,18,512);x.globalAlpha=.10;x.fillStyle="#000";for(let i=0;i<1024;i+=64)x.fillRect(i,0,32,512);x.globalAlpha=1;x.strokeStyle=nuance(ma,.72);x.lineWidth=2;x.setLineDash([5,4]);x.beginPath();x.moveTo(0,496);x.lineTo(1024,496);x.stroke();x.setLineDash([]);
   x.fillStyle=ink;x.textAlign="center";x.font="800 236px 'Barlow Condensed','Arial Narrow',Arial,sans-serif";x.save();x.translate(512,352);x.scale(.92,1);x.fillText(String(me_.num||10),0,0);x.restore();x.font="800 50px 'Barlow Condensed','Arial Narrow',Arial,sans-serif";x.fillText(me_.nom||"M A X",512,142);
   /* écusson sur le cœur */
   x.save();x.translate(94,196);x.fillStyle="#fff";x.beginPath();x.moveTo(-24,-26);x.lineTo(24,-26);x.lineTo(24,6);x.quadraticCurveTo(20,26,0,36);x.quadraticCurveTo(-20,26,-24,6);x.fill();x.fillStyle="#0b6b3f";x.beginPath();x.arc(0,0,13,0,TAU);x.fill();x.restore()})});
 tor.add(mk(volume([[-.115,.178,.128],[-.10,.180,.130],[.0,.172,.120],[.12,.166,.114,0,.002],[.26,.180,.122,0,.004],[.36,.194,.122,0,.0],[.425,.196,.106,0,-.006],[.462,.160,.090,0,-.010],[.492,.105,.078,0,-.012],[.515,.068,.064,0,-.008]],44,5,(a,t)=>plis(.030,7,4)(a,t)+.012*bosse(t,.62,.12)*bosse(Math.abs(Math.sin(a)),.45,.3)*Math.max(0,Math.cos(a))),mMail));
 const col=mk(new T.TorusGeometry(.066,.0115,10,30),tissu(new T.Color(ma).getHSL({}).l>.75?"#1b2a3a":"#ffffff"),0,.517,-.008);col.rotation.x=Math.PI/2-.12;tor.add(col);
 tor.add(mk(volume([[.47,.058,.058,0,-.012],[.52,.051,.054,0,-.006],[.56,.047,.051,0,.002],[.61,.047,.050,0,.004]],18,4),mPeau));

 /* tête : une boule sculptée (mâchoire, pommettes, nez, orbites, lèvres), teintée par endroits */
 const tete=new T.Group();tete.position.y=.678;tete.scale.setScalar(1.1);tor.add(tete);
 {const b=new T.SphereGeometry(1,64,56),p=b.attributes.position,C=[],sk=new T.Color(peau),lev=sk.clone().lerp(new T.Color("#a8423c"),.42),jo=sk.clone().lerp(new T.Color("#d9604a"),.26),om=sk.clone().multiplyScalar(.72),c=new T.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=clamp(z*1.6),ax=Math.abs(x),bas_=clamp(-y);let X=x*.088*(1-.23*bas_**1.6)*(1+.05*bosse(y,.35,.4)),Y=y*.128,Z=z*(z>0?.103:.112)*(1-.10*bas_*(z<0?1.6:.2));
   Z+=f*(.0075*bosse(ax,.30,.26)*bosse(y,.24,.09)-.0105*bosse(ax,.36,.17)*bosse(y,.06,.12)+.0065*bosse(ax,.52,.2)*bosse(y,-.22,.18));
   const nz=bosse(x,0,.105+.05*clamp((.05-y)*3))*(y>-.30?clamp((.22-y)/.44):Math.exp(-(((y+.30)/.045)**2)));Z+=f*.026*nz;Z+=f*.0045*bosse(ax,.13,.05)*bosse(y,-.27,.05);
   const l1=bosse(y,-.465,.035)*bosse(x,0,.22),l2=bosse(y,-.56,.04)*bosse(x,0,.19),fe=bosse(y,-.512,.013)*bosse(x,0,.25);Z+=f*(.0062*l1+.0070*l2-.0035*fe+.008*bosse(y,-.80,.13)*bosse(x,0,.26));
   p.setXYZ(i,X,Y,Z);c.copy(sk);c.lerp(jo,f*(.55*bosse(ax,.52,.2)*bosse(y,-.24,.2)+.4*nz*bosse(y,-.28,.1)));c.lerp(lev,f*clamp((l1+l2)*1.05));c.lerp(om,f*clamp(.75*fe+.28*bosse(ax,.36,.14)*bosse(y,.10,.09)+.5*bosse(ax,.07,.03)*bosse(y,-.335,.02)));C.push(c.r,c.g,c.b)}
  b.setAttribute("color",new T.Float32BufferAttribute(C,3));b.computeVertexNormals();tete.add(mk(b,mTete));
  const oe=toile(128,128,x=>{x.fillStyle="#f4f0ec";x.fillRect(0,0,128,128);const q=x.createRadialGradient(64,64,4,64,64,25);q.addColorStop(0,"#7a5230");q.addColorStop(.75,"#4a2f1a");q.addColorStop(1,"#1c110a");x.fillStyle=q;x.beginPath();x.ellipse(64,64,13,25,0,0,TAU);x.fill();x.fillStyle="#050403";x.beginPath();x.ellipse(64,64,5.4,11,0,0,TAU);x.fill();x.fillStyle="#fff";x.beginPath();x.ellipse(68,54,2.4,4.5,0,0,TAU);x.fill()}),mO=M({map:oe,roughness:.12});
  for(const s of[-1,1]){const e=mk(new T.SphereGeometry(.0148,20,16).rotateY(-Math.PI/2),mO,s*.0325,.009,.0850);e.castShadow=false;tete.add(e);
   /* paupières, sourcils et oreilles */
   const pa=mk(new T.SphereGeometry(.0162,18,8,0,TAU,0,1.12),mPeau,s*.0325,.009,.0848);pa.rotation.set(.13,0,-s*.12);const pi=mk(new T.SphereGeometry(.0158,18,6,0,TAU,0,.86),mPeau,s*.0325,.009,.0846);pi.rotation.x=Math.PI-.30;const ci=mk(new T.TorusGeometry(.0158,.0010,5,18,2.5).rotateZ(Math.PI/2-1.25),M({color:"#1a1210",roughness:.9}),s*.0325,.0152,.0848);ci.geometry.rotateX(Math.PI/2);ci.rotation.x=.13;ci.rotation.z=-s*.12;ci.castShadow=false;tete.add(pa,pi);
   const so=mk(new T.TubeGeometry(new T.CatmullRomCurve3([V(s*.014,.0335,.1065),V(s*.032,.0395,.1035),V(s*.052,.0345,.089)]),10,.0030,6),M({color:nuance(hc,.8),roughness:.95}));so.castShadow=false;tete.add(so);
   const or=mk(volume([[-.030,.003,.006],[-.022,.0065,.013],[0,.0085,.0185],[.020,.008,.0195],[.032,.003,.009]],14,3,(a,t)=>-.35*bosse(a,Math.PI/2,.6)*bosse(t,.55,.25)),mPeau,s*.0865,.0,-.008);or.rotation.set(-.12,s*.42,-s*.12);if(s<0)or.rotation.y+=Math.PI*0;tete.add(or)}}

 /* cheveux : une base sombre, puis des centaines de mèches */
 {const cas=me_.casquette!==false&&co!="crete"&&co!="afro",ba=mk(new T.SphereGeometry(1,30,22,0,TAU,0,1.62),M({color:nuance(hc,co=="crete"?.34:.62),roughness:1}),0,.012,-.010);ba.scale.set(.0945,.131,.1145);ba.rotation.x=-.42;tete.add(ba);
  const P=[],N=[],C=[],c0=new T.Color(hc),c=new T.Color(),d=V(),ta=V(),bi=V(),nb=co=="afro"?1500:co=="long"?1100:950;let n=0,es=0;while(n<nb&&es++<9000){const y=1-2*r(),a=r()*TAU,q=Math.sqrt(1-y*y);d.set(Math.sin(a)*q,y,Math.cos(a)*q);
    const lim=d.z>.35?.62:d.z>-.1?.18+.9*Math.max(0,d.z):-.42;if(d.y<lim)continue;if(cas&&d.y>.42&&!(co=="long"&&d.z<-.2))continue;if(co=="crete"&&Math.abs(d.x)>.36)continue;n++;
    const o=V(d.x*.091,d.y*.128+.010,d.z*(d.z>0?.105:.114)-.008),e=.75+r()*.5;let L,dir;
    if(co=="long"){L=(d.y<.35?.17:.10)*e;dir=V(d.x*.25,-1,d.z*.18-.05)}else if(co=="afro"){L=.045*e;dir=V(d.x+(r()-.5)*1.3,d.y+(r()-.5)*1.3,d.z+(r()-.5)*1.3)}else if(co=="crete"&&Math.abs(d.x)<.32){L=.078*e*(1-.4*Math.abs(d.x)/.32);dir=V(d.x*.25,d.y+.35,d.z*.75)}else{L=(co=="crete"?.014:.028)*e;dir=V(d.x*.55+(r()-.5)*.3,-.75,d.z*.45-.25)}
    dir.normalize();ta.crossVectors(d,dir).normalize();const w=(co=="afro"?.0085:.0052)*(.7+r()*.6),k=.62+r()*.62,mi=o.clone().addScaledVector(dir,L*.5).addScaledVector(d,co=="long"?.012:.006),bo=o.clone().addScaledVector(dir,L).addScaledVector(d,co=="long"?.004:.002);bi.copy(d).multiplyScalar(.8).addScaledVector(dir,co=="crete"?.1:-.1).normalize();
    const pt=(p,s,f)=>{P.push(p.x+ta.x*w*s,p.y+ta.y*w*s,p.z+ta.z*w*s);N.push(bi.x+ta.x*s*.5,bi.y+ta.y*s*.5,bi.z+ta.z*s*.5);c.copy(c0).multiplyScalar(k*f);C.push(c.r,c.g,c.b)};
    pt(o,-1,.7);pt(o,1,.7);pt(mi,.8,1);pt(o,-1,.7);pt(mi,.8,1);pt(mi,-.8,1);pt(mi,-.8,1);pt(mi,.8,1);pt(bo,0,1.2)}
  const h=new T.BufferGeometry();h.setAttribute("position",new T.Float32BufferAttribute(P,3));h.setAttribute("normal",new T.Float32BufferAttribute(N,3));h.setAttribute("color",new T.Float32BufferAttribute(C,3));tete.add(mk(h,M({vertexColors:true,side:T.DoubleSide,roughness:.62})));
  /* casquette : six panneaux cousus, bouton, visière courbe */
  if(cas){const mC=tissu("#fff",{map:toile(512,256,x=>{x.fillStyle="#f7f7f3";x.fillRect(0,0,512,256);for(let i=0;i<6;i++){const u=i*512/6+42;x.fillStyle="#d2d3cd";x.fillRect(u-1.5,0,3,256);x.fillStyle="#b9bbb4";for(let y=0;y<256;y+=9)for(const k of[-7,6])x.fillRect(u+k,y,1.5,5)}x.fillStyle="#e3e4de";x.fillRect(0,0,512,20);x.save();x.translate(0,0);x.fillStyle="#0b6b3f";for(const u of[0,512]){x.beginPath();x.arc(u,92,30,0,TAU);x.fill()}x.fillStyle="#ffd400";x.font="900 38px Arial,sans-serif";x.textAlign="center";for(const u of[0,512])x.fillText("M",u,105);x.restore()})});
   const ca=new T.Group();ca.position.set(0,.040,-.006);ca.rotation.x=-.05;ca.add(mk(volume([[-.006,.0985,.1175],[.010,.0995,.1185],[.045,.0955,.113],[.080,.074,.088],[.098,.042,.050],[.104,.0005,.0005]],36,5,(a,t)=>-.012*(Math.abs(Math.cos(a*3))**14)*(1-t*.5)),mC));ca.add(mk(new T.SphereGeometry(.0085,12,8),M({color:"#0b6b3f",roughness:.8}),0,.104,0));
   const P=[],U=[],I=[],nu=24,nv=6;for(const [e,s]of[[.0,1],[-.0045,-1]]){const o0=P.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*2-1,v=j/nv,a=u*1.12,l=.078*Math.sqrt(1-Math.abs(u)**2.6),z=Math.cos(a)*.1165+l*v,x=Math.sin(a)*.0985*(1+.03*v);P.push(x,-.002-.020*u*u-.020*v*v+e,z);U.push(i/nu,v);if(i<nu&&j<nv){const o=o0+j*(nu+1)+i;s>0?I.push(o,o+nu+1,o+1,o+1,o+nu+1,o+nu+2):I.push(o,o+1,o+nu+1,o+1,o+nu+2,o+nu+1)}}}
   const v=new T.BufferGeometry();v.setAttribute("position",new T.Float32BufferAttribute(P,3));v.setAttribute("uv",new T.Float32BufferAttribute(U,2));v.setIndex(I);v.computeVertexNormals();ca.add(mk(v,tissu("#0b6b3f")));tete.add(ca)}}

 /* bras et jambes : [groupe de l'épaule ou de la hanche, groupe du coude ou du genou] */
 const membre=(x,y,l)=>{const a=new T.Group(),b=new T.Group();a.position.set(x,y,0);b.position.y=-l;a.add(b);return[a,b]};
 const main=s=>{const L=[];L.push([volume([[-.088,.010,.026],[-.075,.0135,.036],[-.035,.0145,.037],[0,.0165,.022]],16,3),"#fff",mat(0,0,0)]);
  for(let i=0;i<4;i++){const z=-.026+i*.0175,l=[.030,.036,.038,.034][i],q=.42+.08*i;L.push([new T.CapsuleGeometry(.0078,l,4,8),"#fff",mat(-s*.004,-.084-l*.45,z,1,1,1,0,0,-s*.22)],[new T.CapsuleGeometry(.0070,l*.8,4,8),"#fff",mat(-s*(.012+.018*q),-.084-l*1.32,z,1,1,1,0,0,-s*(.55+q*.5))])}
  L.push([new T.CapsuleGeometry(.0088,.036,4,8),"#fff",mat(-s*.006,-.046,.040,1,1,1,-.55,0,-s*.2)],[new T.CapsuleGeometry(.0078,.022,4,8),"#fff",mat(-s*.010,-.078,.054,1,1,1,-.15,0,-s*.3)]);return fuse(L)};
 const gMan=()=>volume([[-.215,.069,.076],[-.205,.071,.078],[-.13,.066,.074],[-.05,.063,.070],[-.005,.052,.061],[.014,.036,.046],[.024,.0005,.0005]],24,4,plis(.045,4,2));
 const bras=[-1,1].map(s=>{const[a,b]=membre(s*.192,.425,.275);a.add(mk(volume([[-.300,.034,.036],[-.270,.037,.039],[-.20,.043,.047,0,.004],[-.10,.047,.052,0,.003],[0,.048,.052]],18,4),mPeau),mk(gMan(),tissu(ma)),mk(new T.TorusGeometry(.072,.0045,6,26).rotateX(Math.PI/2).scale(.98,1,1.07),tissu(new T.Color(ma).getHSL({}).l>.75?sh:"#fff"),0,-.205,0));
  b.add(mk(volume([[-.262,.0205,.026],[-.235,.0225,.028],[-.15,.032,.036],[-.06,.041,.043,0,.002],[-.01,.038,.041],[.025,.030,.032]],18,4),mPeau));const m=mk(main(s),mPeau,0,-.255,0);b.add(m);tor.add(a);return[a,b,s]});

 /* chaussettes à losanges, tricotées en côtes */
 const mSoc=tissu("#fff",{bumpMap:toile(256,8,x=>{for(let i=0;i<256;i+=8){const q=x.createLinearGradient(i,0,i+8,0);q.addColorStop(0,"#333");q.addColorStop(.5,"#ccc");q.addColorStop(1,"#333");x.fillStyle=q;x.fillRect(i,0,8,8)}},false,[2,1]),bumpScale:1.2,map:toile(512,512,x=>{x.fillStyle="#f8f8f4";x.fillRect(0,0,512,512);if(me_.uni){x.fillStyle=ma;x.fillRect(0,0,512,512);x.fillStyle="#fff";for(const y of[60,96])x.fillRect(0,y,512,16)}else for(let i=0;i<4;i++)for(let j=0;j<3;j++){x.fillStyle=(i+j)%2?ma:"#0b6b3f";const a=i*128+64,b=j*150+76;x.beginPath();x.moveTo(a,b-75);x.lineTo(a+50,b);x.lineTo(a,b+75);x.lineTo(a-50,b);x.fill()}x.strokeStyle="#22222299";x.lineWidth=2.5;x.setLineDash([9,7]);if(!me_.uni)for(let i=-3;i<5;i++)for(const s of[1,-1]){x.beginPath();x.moveTo(i*128,s>0?0:450);x.lineTo(i*128+384,s>0?450:0);x.stroke()}x.setLineDash([]);x.fillStyle="#f8f8f4";x.fillRect(0,0,512,44);x.fillStyle="#0b6b3f";x.fillRect(0,14,512,12);x.globalAlpha=.05;x.fillStyle="#000";for(let i=0;i<512;i+=8)x.fillRect(i,0,3,512)})});
 /* chaussures de foot en salle : tige blanche, bandes, lacets, semelle rouge à petits crampons */
 const mCh=M({roughness:.42,map:toile(512,256,x=>{x.fillStyle="#f6f7f5";x.fillRect(0,0,512,256);for(const[u,s]of[[128,1],[384,-1]])for(let i=0;i<3;i++){x.fillStyle="#0b6b3f";x.beginPath();const y=92+i*24;x.moveTo(u-52,y);x.lineTo(u+52,y+s*0+26);x.lineTo(u+52,y+38);x.lineTo(u-52,y+12);x.fill()}x.strokeStyle="#c9ccc8";x.lineWidth=2;x.setLineDash([4,3]);for(const y of[40,196,206]){x.beginPath();x.moveTo(0,y);x.lineTo(512,y);x.stroke()}})}),mSe=M({color:"#d9252d",roughness:.6}),mLa=M({color:"#1c2a24",roughness:.9});
 const pied=s=>{const G=new T.Group(),v=mk(volume([[-.088,.016,.020,0,-.030],[-.078,.031,.041,0,-.012],[-.035,.0385,.056,0,.004],[.010,.037,.052,0,-.002],[.060,.043,.036,s*.003,-.018],[.115,.046,.0255,s*.004,-.028],[.150,.036,.020,s*.001,-.031],[.172,.012,.009,-s*.003,-.034]],28,5).rotateX(Math.PI/2).scale(1,1,1),mCh);
  /* après la rotation, les centres montés en z se retrouvent en hauteur inversée : on remet le pied à l'endroit */
  v.scale.y=-1;v.material=mCh;mCh.side=T.DoubleSide;G.add(v);
  G.add(mk(fuse([[volume([[-.094,.012,.010],[-.080,.034,.013],[-.02,.039,.013],[.03,.036,.013],[.10,.050,.013,s*.004],[.150,.040,.012,s*.002],[.172,.024,.011],[.181,.004,.008]],24,4).rotateX(Math.PI/2),"#fff",mat(0,-.052,0)],...[[-.02,-.06],[.02,-.06],[-.02,-.02],[.02,-.02],[-.028,.075],[.0,.08],[.03,.075],[-.026,.115],[.004,.12],[.03,.112],[0,.145]].map(([a,b])=>[new T.CylinderGeometry(.006,.005,.012,7),"#fff",mat(a,-.066,b)])]),mSe));
  const L=[];for(let i=0;i<5;i++){const z=.034+i*.0185,y=.036-i*.0125;L.push([new T.TubeGeometry(new T.CatmullRomCurve3([V(-.022,y-.007,z),V(0,y+.002,z+.003),V(.022,y-.007,z)]),8,.0026,6),"#fff"])}for(const q of[-1,1])L.push([new T.TorusGeometry(.0115,.002,6,16).scale(1.3,.8,1),"#fff",mat(q*.015,.042,.022,1,1,1,-1.1,0,q*.35)]);G.add(mk(fuse(L),mLa));return G};
 const jam=[-1,1].map(s=>{const[a,b]=membre(s*.088,-.03,.425);
  a.add(mk(volume([[-.46,.047,.049,0,-.002],[-.425,.053,.056,0,.004],[-.37,.054,.057,0,.002],[-.25,.068,.074,0,.002],[-.10,.080,.086],[0,.082,.086]],22,4),mPeau));
  a.add(mk(volume([[-.255,.106,.114],[-.245,.108,.116],[-.17,.102,.112],[-.07,.094,.108],[.0,.078,.092,-s*.006],[.045,.04,.055,-s*.016]],28,4,plis(.05,5,s+3)),mShort),mk(new T.TorusGeometry(.110,.003,5,30).rotateX(Math.PI/2).scale(.97,1,1.045),tissu("#fff"),0,-.250,0));
  /* genou, mollet (vers l'arrière) et cheville */
  b.add(mk(volume([[-.10,.050,.054,0,-.006],[-.05,.050,.055,0,-.001],[-.01,.051,.056,0,.004],[.03,.046,.050,0,.002]],22,4),mPeau));
  b.add(mk(volume([[-.405,.036,.043,0,-.006],[-.36,.0345,.041,0,-.008],[-.28,.041,.047,0,-.012],[-.18,.055,.062,0,-.019],[-.11,.057,.063,0,-.015],[-.065,.054,.058,0,-.006],[-.05,.0555,.0595,0,-.005]],30,5),mSoc),mk(new T.TorusGeometry(.0555,.0055,8,30).rotateX(Math.PI/2).scale(1,1,1.07),tissu("#f8f8f4"),0,-.052,-.005));
  const p=pied(s);p.position.set(0,-.392,.012);p.rotation.y=s*.09;b.add(p);hip.add(a);return[a,b,s]});

 /* pose(k, t, joie) : k < 0 attend, 0 → 1 = course puis frappe, > 1 = regarde le ballon partir */
 g.userData.pose=(k,t,joie=0)=>{const[bg,bd]=bras,[jg,jd]=jam;hip.rotation.set(0,0,0);hip.position.y=.92;tor.rotation.set(0,0,0);tor.scale.y=1;tete.rotation.set(0,0,0);for(const[a,b]of[...bras,...jam]){a.rotation.set(0,0,0);b.rotation.set(0,0,0)}
  if(joie){const s=Math.abs(Math.sin(t*6));hip.position.y=.92+s*.28*joie;bg[0].rotation.set(0,0,-2.6-.2*Math.sin(t*12));bd[0].rotation.set(0,0,2.6+.2*Math.sin(t*12));jg[1].rotation.x=jd[1].rotation.x=.8*s;jg[0].rotation.x=jd[0].rotation.x=-.4*s;return}
  if(k<0){/* mains sur les hanches, le poids d'une jambe sur l'autre */const s=Math.sin(t*1.8),q=Math.sin(t*.55)*.5;tor.scale.y=1+.006*s;hip.rotation.z=.02*q;tor.rotation.set(.04,.05*q,-.03*q);tete.rotation.set(.12,.12*Math.sin(t*.4),0);bg[0].rotation.set(.18,0,-.62);bd[0].rotation.set(.18,0,.62);bg[1].rotation.set(-.55,0,1.45);bd[1].rotation.set(-.55,0,-1.45);jd[0].rotation.set(-.06,0,.075-.02*q);jg[0].rotation.set(.03,0,-.075-.02*q);jd[1].rotation.x=.08+.04*q;hip.position.y=.917;return}
  if(k<.62){const p=k/.62*TAU*1.25,s=Math.sin(p);tor.rotation.x=.24;hip.position.y=.9+Math.abs(Math.cos(p))*.045;jd[0].rotation.x=-s*.95;jg[0].rotation.x=s*.95;jd[1].rotation.x=Math.max(0,Math.cos(p))*1.3;jg[1].rotation.x=Math.max(0,-Math.cos(p))*1.3;bd[0].rotation.set(s*.9,0,.15);bg[0].rotation.set(-s*.9,0,-.15);bd[1].rotation.x=bg[1].rotation.x=-1.2;return}
  /* la frappe du pied droit */
  const q=Math.min(1,(k-.62)/.38),arm=Math.min(1,q/.45),fr=q<.45?0:Math.min(1,(q-.45)/.55),e=fr*fr*(3-2*fr),fin=k>1?Math.min(1,(k-1)/.9):0,f=1-fin;
  tor.rotation.set((.2-e*.12)*f,(.35*arm-.75*e)*f,-.1*f);hip.rotation.y=(.25*arm-.5*e)*f;hip.position.y=.92-.028*f;jd[0].rotation.set((.95*arm-2.15*e)*f,0,.12*f);jd[1].rotation.x=(1.35*arm*(1-e)+.08)*f;jg[0].rotation.x=(-.25+.3*e)*f;jg[1].rotation.x=.28*f;bg[0].rotation.set((-.5-.4*e)*f,0,(-1.15)*f-.12);bd[0].rotation.set((.5-.2*e)*f,0,.8*f+.12);bg[1].rotation.x=bd[1].rotation.x=-.45*f-.1;tete.rotation.x=(.35-.3*e)*f-.08*fin};
 g.userData.os={hip,tor,tete,bras,jam};/* les articulations, pour les jeux qui font leurs propres gestes (duel/, tennis/) */
 g.userData.pose(-1,0);return g}
