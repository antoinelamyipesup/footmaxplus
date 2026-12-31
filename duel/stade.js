/* Duel au gardien : le stade (pelouse, lignes, but et filet, panneaux, tribunes, public, ciel). Le but est en z = 0, on attaque vers −z. */
import * as T from "../golf/three.min.js";
import{fuse,mat,hasard}from"../golf/monde.js?v=5";
import{creerPublic}from"../kart/public.js?v=9";
const TAU=Math.PI*2,POL="'Barlow Condensed','Arial Narrow',Arial,sans-serif";
export const BUT={l:3.66,h:2.44,p:1.9};
const toile=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);return c};
const tex=(c,rep)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t};

/* le ciel du foot golf (image déjà dessinée), posé sur une demi-boule */
export function ciel(img){const nu=96,nv=40,P=[],U=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const x=i/nu*2-1,v=j/nv,az=Math.PI*(.6*x+.4*x*x*x),el=(-3+93*Math.pow(v,1.6))*Math.PI/180;P.push(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));U.push(i/nu,v);if(i<nu&&j<nv){const o=j*(nu+1)+i;I.push(o,o+1,o+nu+1,o+1,o+nu+2,o+nu+1)}}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(I);const t=new T.CanvasTexture(img);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;
 const m=new T.ShaderMaterial({side:T.DoubleSide,depthWrite:false,uniforms:{t:{value:t}},vertexShader:"varying vec2 u;void main(){u=uv;gl_Position=(projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.)).xyww;}",
  fragmentShader:`uniform sampler2D t;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb;float l=min(c.r,min(c.g,c.b));c*=1.1+.4*smoothstep(.86,1.,l);gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=-10;return o}

export function stade(leger){
 const sc=new T.Scene(),r=hasard(2027),M={scene:sc};sc.background=new T.Color("#8cc6ee");sc.fog=new T.Fog("#bfe0f2",60,190);
 const add=(o,om)=>{if(om)o.receiveShadow=true;sc.add(o);return o};
 /* lumière */
 const sol=M.soleil=new T.Vector3(.42,.62,.5).normalize();sc.add(new T.HemisphereLight("#d6ecff","#7da35c",1.55));const S=new T.DirectionalLight("#fff1d2",3.1);S.castShadow=true;S.shadow.mapSize.set(leger?1024:2048,leger?1024:2048);const c=S.shadow.camera;c.left=c.bottom=-11;c.right=c.top=11;c.near=1;c.far=70;S.shadow.bias=-.0004;S.shadow.normalBias=.02;sc.add(S,S.target);const S2=new T.DirectionalLight("#dfeaff",1.15);S2.position.set(-6,7,-16);sc.add(S2);/* petite lumière de face pour voir les visages quand on fête un but */
 M.ombres=z=>{S.target.position.set(0,0,z);S.position.copy(sol).multiplyScalar(34).add(S.target.position)};M.ombres(9);

 /* pelouse : bandes tondues, grain, lignes blanches. Le canevas couvre 48 m × 48 m, de z = −8 à z = 40 */
 const L=48,K=2048/L,zz=z=>(z+8)*K,xx=x=>(x+L/2)*K,herbe=toile(2048,2048,x=>{for(let i=0;i<24;i++){x.fillStyle=i%2?"#4f9a37":"#5fac43";x.fillRect(0,i*2*K,2048,2*K+1)}
   for(let i=0;i<26000;i++){x.fillStyle=r()<.5?"#2f6f1f22":"#b7dd7a1c";x.fillRect(r()*2048,r()*2048,1+r()*2,2+r()*5)}
   for(const[a,b,q]of[[0,2.2,2.6],[0,11,1.1],[.6,14,1.4]]){const g=x.createRadialGradient(xx(a),zz(b),2,xx(a),zz(b),q*K);g.addColorStop(0,"#8a7a4680");g.addColorStop(1,"#8a7a4600");x.fillStyle=g;x.fillRect(0,0,2048,2048)}
   x.strokeStyle="#f7faf3";x.lineWidth=.12*K;const re=(l,p)=>x.strokeRect(xx(-l),zz(0),2*l*K,p*K);re(20.16,16.5);re(9.16,5.5);x.beginPath();x.moveTo(0,zz(0));x.lineTo(2048,zz(0));x.stroke();x.beginPath();x.arc(xx(0),zz(11),9.15*K,Math.acos(-5.5/9.15)-Math.PI/2+0,0);x.beginPath();const a=Math.asin(5.5/9.15);x.arc(xx(0),zz(11),9.15*K,a,Math.PI-a);x.stroke();x.fillStyle="#f7faf3";x.beginPath();x.arc(xx(0),zz(11),.13*K,0,TAU);x.fill()});
 const grain=tex(toile(256,256,x=>{x.fillStyle="#808080";x.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const v=70+r()*130|0;x.strokeStyle=`rgba(${v},${v},${v},.55)`;x.beginPath();const a=r()*256,b=r()*256;x.moveTo(a,b);x.lineTo(a+r()*4-2,b-2-r()*7);x.stroke()}}),[1,1]);grain.colorSpace="";
 const mH=new T.MeshStandardMaterial({map:tex(herbe),roughness:1});mH.onBeforeCompile=s=>{s.uniforms.gr={value:grain};s.fragmentShader="uniform sampler2D gr;\n"+s.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\n{vec2 q=vMapUv*48.;float d=texture2D(gr,q*1.3).r*.6+texture2D(gr,q*.37).r*.4;diffuseColor.rgb*=.62+.76*d;}")};
 const p=add(new T.Mesh(new T.PlaneGeometry(L,L).rotateX(-Math.PI/2),mH),1);p.position.set(0,0,16);
 const p2=add(new T.Mesh(new T.PlaneGeometry(260,260).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:"#4e9437",roughness:1})),1);p2.position.set(0,-.03,30);
 /* le but : poteaux ronds et filet qui se gonfle */
 {const mP=new T.MeshStandardMaterial({color:"#ffffff",roughness:.35}),cy=(x,y,z,R,h,rx,rz)=>[new T.CylinderGeometry(R,R,h,16),"#fff",mat(x,y,z,1,1,1,rx||0,0,rz||0)],{l,h,p}=BUT,o=new T.Mesh(fuse([cy(-l-.06,h/2,0,.06,h+.12),cy(l+.06,h/2,0,.06,h+.12),cy(0,h+.06,0,.06,2*l+.24,0,Math.PI/2),...[-1,1].flatMap(s=>[cy(s*(l+.06),h*.5,-p,.028,h),cy(s*(l+.06),.03,-p/2,.028,p,Math.PI/2),cy(s*(l+.06),h+.02,-p/2,.028,p,Math.PI/2)]),cy(0,.03,-p,.028,2*l+.12,0,Math.PI/2),cy(0,h,-p,.022,2*l+.12,0,Math.PI/2)]),mP);o.castShadow=true;add(o);
  const t=tex(toile(64,64,x=>{x.strokeStyle="#fff";x.lineWidth=5;x.strokeRect(0,0,64,64)}));t.wrapS=t.wrapT=T.RepeatWrapping;
  const U=M.filet={b:{value:new T.Vector3()},k:{value:0},t:{value:0}},m=new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.12,opacity:.9,side:T.DoubleSide,depthWrite:false});t.format=T.RGBAFormat;
  m.onBeforeCompile=s=>{s.uniforms.uB=U.b;s.uniforms.uK=U.k;s.uniforms.uT=U.t;s.vertexShader="uniform vec3 uB;uniform float uK,uT;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
   {float d=length(position-uB);float a=smoothstep(.02,.5,-position.z)*uK*exp(-d*d*.55);transformed.z-=a*.85;transformed.y+=a*.12*sin(uT*17.-d*3.);transformed.z+=.02*sin(uT*1.7+position.x*2.+position.y*3.)*smoothstep(.1,1.,-position.z);}`)};
  const pan=(w,q,f)=>{const g=new T.PlaneGeometry(w,q,Math.ceil(w*5),Math.ceil(q*5)),P=g.attributes.position,V=g.attributes.uv;for(let i=0;i<P.count;i++){const a=P.getX(i),b=P.getY(i);V.setXY(i,a/.14,b/.14);P.setXYZ(i,...f(a,b))}g.computeVertexNormals();const o=new T.Mesh(g,m);o.renderOrder=3;add(o)};
  pan(2*l,h,(a,b)=>[a,b+h/2,-p]);pan(2*l,p,(a,b)=>[a,h,b-p/2]);for(const s of[-1,1])pan(p,h,(a,b)=>[s*l,b+h/2,a-p/2])}

 /* panneaux au bord du terrain */
 {const t=tex(toile(2048,128,x=>{const M_=["FOOT MAX +","DUEL AU GARDIEN","PETIT PONT !","SOMBRERO !"];for(let i=0;i<4;i++){x.fillStyle=["#0b6b3f","#ffd400","#12307a","#d9252d"][i];x.fillRect(i*512,0,512,128);x.fillStyle=i==1?"#12301f":"#fff";x.font=`800 84px ${POL}`;x.textAlign="center";x.textBaseline="middle";x.fillText(M_[i],i*512+256,68,480)}})),mk=(w,x,z,ry)=>{const q=t.clone();q.needsUpdate=true;q.wrapS=T.RepeatWrapping;q.repeat.set(w/16,1);const o=new T.Mesh(new T.BoxGeometry(w,.95,.12),[0,0,0,0,1,1].map(k=>k?new T.MeshStandardMaterial({map:q,roughness:.5}):new T.MeshStandardMaterial({color:"#20242c"})));o.position.set(x,.48,z);o.rotation.y=ry;o.castShadow=true;add(o,1)};
  mk(44,0,-6,0);mk(48,-22.5,18,Math.PI/2);mk(48,22.5,18,-Math.PI/2);mk(44,0,42.5,Math.PI)}

 /* tribunes et public */
 const PUB=creerPublic({add:o=>add(o),r,th:{bord:["#0b6b3f"],panneau:["#ffffff","#ffd400"]},leger}),H=[],toit=[],n=leger?7:12;
 /* une tribune : centre (x, z), tournée de a, large de w */
 const trib=(x0,z0,a,w,dens,pres)=>{const c=Math.cos(a),s=Math.sin(a),pt=(u,v)=>[x0+u*c+v*s,z0-u*s+v*c],G=new Map();
  for(let k=0;k<n;k++){const y=1+k*.52,[X,Z]=pt(0,-k*.95);H.push([new T.BoxGeometry(w,y,.97),k%2?"#8f9aa8":"#a4aebb",mat(X,y/2,Z,1,1,1,0,a,0)]);
   for(let u=-w/2+.5;u<w/2-.3;u+=.72){if(r()>dens)continue;const[px,pz]=pt(u+(r()-.5)*.2,-k*.95),g=Math.floor((u+w/2)/11)+(k<2?50:0);if(!G.has(g))G.set(g,[]);G.get(g).push({x:px,y,z:pz,a:a})}}
  for(const[g,l]of G)PUB.peuple(l,{pres:pres&&g>=50?26:-1,supporters:.65});
  const[X,Z]=pt(0,-n*.95-.4),ht=n*.52+5.2;H.push([new T.BoxGeometry(w+1,1.5,.56),"#ffd400",mat(X,n*.52+3.1,Z+0,1,1,1,0,a,0)],[new T.BoxGeometry(w+1,ht,.5),"#1c8a55",mat(X,ht/2,Z,1,1,1,0,a,0)]);const[X2,Z2]=pt(0,-n*.95/2-.6);toit.push([new T.BoxGeometry(w+2,.28,n*.95+3),"#f4f7fa",mat(X2,ht+.35,Z2,1,1,1,-.09*c,a,.09*s*0)]);
  for(let u=-w/2;u<=w/2+.1;u+=w/4){const[a1,b1]=pt(u,-n*.95-.1);H.push([new T.CylinderGeometry(.16,.2,ht,8),"#5e6b78",mat(a1,ht/2,b1)])}};
 trib(0,-8.6,0,44,.86,1);trib(-25.5,18,Math.PI/2,46,.7);trib(25.5,18,-Math.PI/2,46,.7);trib(0,46,Math.PI,44,.6);
 add(new T.Mesh(fuse(H),new T.MeshLambertMaterial({vertexColors:true})),1);add(new T.Mesh(fuse(toit),new T.MeshLambertMaterial({vertexColors:true,emissive:"#7f93a8"})));
 /* écran géant au-dessus de la tribune */
 {const cv=toile(512,192,()=>{}),t=tex(cv),o=new T.Mesh(new T.PlaneGeometry(9.6,3.6),new T.MeshBasicMaterial({map:t,toneMapped:false}));o.position.set(0,n*.52+8.3,-9-n*.95*.35);add(o);const b=new T.Mesh(new T.BoxGeometry(10.1,4.1,.4),new T.MeshLambertMaterial({color:"#1a1f28"}));b.position.copy(o.position);b.position.z-=.24;add(b);
  M.ecran=(a,b="",f="#0b6b3f")=>{const x=cv.getContext("2d");x.fillStyle=f;x.fillRect(0,0,512,192);x.fillStyle="#fff";x.textAlign="center";x.font=`800 104px ${POL}`;x.fillText(a,256,b?104:132,490);x.fillStyle="#ffd400";x.font=`800 58px ${POL}`;x.fillText(b,256,170,490);t.needsUpdate=true}}
 /* projecteurs */
 for(const[x,z]of[[-24,-14],[24,-14]]){const g=new T.Mesh(fuse([[new T.CylinderGeometry(.22,.36,19,10),"#8793a0",mat(x,9.5,z)],[new T.BoxGeometry(4,2.2,.4),"#38424e",mat(x,19.6,z,1,1,1,.2)],...Array.from({length:8},(_,i)=>[new T.SphereGeometry(.34,10,8),"#fffbe8",mat(x-1.4+(i%4)*.94,19.2+(i>3?.95:0),z+.3)])]),new T.MeshLambertMaterial({vertexColors:true}));add(g)}
 M.public=PUB;
 M.jeter=()=>{sc.traverse(o=>{if(o.geometry)o.geometry.dispose();for(const m of[].concat(o.material||[])){for(const k in m)if(m[k]&&m[k].isTexture)m[k].dispose();m.dispose()}});S.shadow.map&&S.shadow.map.dispose()};
 return M}
