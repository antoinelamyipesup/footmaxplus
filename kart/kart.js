/* Foot Kart : le jeu (images, caméra, boutons, sons, écrans). S'ouvre en plein écran par-dessus l'appli avec ouvrir({…}).
   circuits.js = tracés, piste.js = géométrie, course.js = règles, decor.js = décor, karts.js = karts et pilotes. */
import * as T from "../golf/three.min.js";
import{ballon}from"../golf/betes.js";
import{CIRCUITS}from"./circuits.js";
import{course,OBJETS,NIVEAUX,NB,VMAX}from"./course.js";
import{construireCircuit,pingouin,crabe,rond}from"./decor.js";
import{kart,PILOTES,pochette,piece,plot,carton}from"./karts.js";
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),DT=1/60;
export const POINTS=[10,8,6,5,4,3,2,1];
export const eme=n=>n==1?"1er":n+"e";
export const chrono=t=>{const c=Math.round(t*10);return`${Math.floor(c/600)}:${String(Math.floor(c/10)%60).padStart(2,"0")},${c%10}`};
const BC='"Barlow Condensed","Arial Narrow",Arial,sans-serif';

const CSS=`.fk{position:fixed;inset:0;z-index:50;background:#0d2c52;color:#fff;font-family:Arial,Helvetica,sans-serif;font-size:16px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow:hidden}
.fk *{box-sizing:border-box}.fk canvas.vue{position:absolute;inset:0;width:100%;height:100%;display:block}.fk [hidden]{display:none!important}
.fk button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.fk button:focus-visible{outline:3px solid #ffd400;outline-offset:2px}
.fk h2{font:800 46px/1 ${BC};margin:0;text-shadow:0 2px 14px #000a}
.fk .haut{position:absolute;z-index:4;left:0;right:0;top:0;padding:calc(10px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) 0 calc(12px + env(safe-area-inset-left,0px));display:flex;gap:10px;align-items:flex-start;pointer-events:none}
.fk .rd{width:48px;height:48px;border-radius:50%;background:#071c3acc!important;font-size:22px!important;flex:none;pointer-events:auto}
.fk .inf{display:flex;flex-direction:column;gap:6px;font:800 23px/1 ${BC}}.fk .inf span{background:#071c3acc;border-radius:12px;padding:8px 12px;white-space:nowrap}
.fk .plan{margin-left:auto;width:118px;height:118px;border-radius:16px;background:#071c3a99}
.fk .rang{position:absolute;left:calc(16px + env(safe-area-inset-left,0px));top:calc(112px + env(safe-area-inset-top,0px));font:800 78px/.9 ${BC};color:#ffd400;-webkit-text-stroke:7px #071c3a;paint-order:stroke fill;pointer-events:none;transition:transform .15s}.fk .rang.bouge{transform:scale(1.3)}.fk .rang small{font-size:34px}
.fk .msg{position:absolute;left:50%;top:32%;width:94%;transform:translate(-50%,-50%) scale(.8);opacity:0;transition:.16s;text-align:center;pointer-events:none;font:800 min(15vw,76px)/.95 ${BC};-webkit-text-stroke:8px #071c3a;paint-order:stroke fill}.fk .msg.on{opacity:1;transform:translate(-50%,-50%)}.fk .msg.gros{font-size:min(38vw,190px);color:#ffd400}
.fk .bas{position:absolute;z-index:2;left:0;right:0;bottom:0;height:236px;padding:0 calc(12px + env(safe-area-inset-right,0px)) calc(16px + env(safe-area-inset-bottom,0px)) calc(12px + env(safe-area-inset-left,0px));display:flex;align-items:flex-end;justify-content:space-between;pointer-events:none}.fk .bas>*{pointer-events:auto;touch-action:none}
.fk .volant{position:relative;width:min(54vw,300px);height:112px;border-radius:30px;background:#071c3a8c;border:3px solid #ffffff59;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-size:44px;font-weight:700}.fk .volant i{position:absolute;left:50%;top:50%;width:74px;height:74px;margin:-37px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#cfd8e2);box-shadow:0 4px 10px #0007;display:flex;align-items:center;justify-content:center;font-size:46px;font-style:normal;will-change:transform}
.fk .volant b{opacity:.85}.fk .cote{display:flex;flex-direction:column;align-items:center;gap:12px}
.fk .obj{width:86px;height:86px;border-radius:26px;background:#071c3a99!important;border:4px solid #ffd400!important;font-size:50px!important;line-height:1!important;transition:transform .12s}.fk .obj.vide{opacity:.5;border-color:#ffffff80!important}.fk .obj.pret{animation:fkp .7s infinite alternate}@keyframes fkp{to{transform:scale(1.09)}}
.fk .drift{width:122px;height:112px;border-radius:30px;background:#ff8a1e!important;color:#fff!important;font:800 26px/1 ${BC}!important;box-shadow:0 6px 0 #b85a08;text-shadow:0 2px 0 #0004}.fk .drift.pr{transform:translateY(4px);box-shadow:0 2px 0 #b85a08}.fk .drift.p1{background:#2a9dff!important;box-shadow:0 6px 0 #1467b0}.fk .drift.p2{background:#ff3d2e!important;box-shadow:0 6px 0 #a11d12}
.fk .aide{position:absolute;z-index:3;left:50%;top:calc(200px + env(safe-area-inset-top,0px));transform:translateX(-50%);background:#fff;color:#0d2340;border-radius:14px;padding:11px 16px;font-weight:700;font-size:17px;line-height:1.3;width:max-content;max-width:min(400px,92%);text-align:center;pointer-events:none}
.fk .ecr{position:absolute;z-index:3;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:calc(68px + env(safe-area-inset-top,0px)) 14px calc(16px + env(safe-area-inset-bottom,0px));background:linear-gradient(#0000 14%,#051633d9 72%);overflow:auto;touch-action:pan-y}.fk .pan{width:100%;max-width:450px;margin:auto 0 0}.fk .pan p{margin:8px 0 12px;line-height:1.4;font-size:17px;text-shadow:0 1px 8px #000c}
.fk .cir{display:flex;align-items:center;gap:14px;width:100%;min-height:74px;text-align:left;background:#fffffff2!important;color:#0d2340!important;border-radius:18px;padding:11px 16px!important;margin-top:9px}.fk .cir>span:first-child{font-size:38px;width:46px;text-align:center;flex:none}.fk .cir b{display:block;font:800 25px/1.05 ${BC}}.fk .cir small{font-size:16px;line-height:1.25;display:block}.fk .cir.coupe{background:#ffd400!important}
.fk .niv{display:flex;gap:7px;margin:4px 0 2px}.fk .niv button{flex:1;min-height:50px;border-radius:14px;background:#071c3acc!important;font-weight:700!important;font-size:17px!important}.fk .niv button[aria-pressed=true]{background:#fff!important;color:#0d2340!important}
.fk .cta2{width:100%;min-height:60px;border-radius:18px;background:#ffd400!important;color:#0d2340!important;font:800 26px/1 ${BC}!important;margin-top:10px}.fk .sec2{width:100%;min-height:50px;border-radius:16px;background:#071c3acc!important;font-weight:700!important;margin-top:9px}
.fk table{width:100%;border-collapse:collapse;background:#fffffff2;color:#0d2340;border-radius:16px;overflow:hidden;font-size:17px;margin-top:10px}.fk td{padding:7px 8px;border-bottom:1px solid #0d234018}.fk td:first-child{font:800 21px/1 ${BC};padding-left:14px;width:52px}.fk td:last-child{text-align:right;padding-right:14px;font-weight:700}.fk tr.moi td{background:#ffd400}.fk tr:last-child td{border:0}
.fk .voile{position:absolute;z-index:5;inset:0;background:#0d2c52;display:flex;align-items:center;justify-content:center;text-align:center;font:800 28px ${BC};transition:opacity .35s;pointer-events:none;opacity:0}.fk .voile.on{opacity:1}
@media (max-height:560px){.fk .rang{font-size:64px;top:calc(104px + env(safe-area-inset-top,0px))}.fk .bas{height:200px}.fk .cote{flex-direction:row;align-items:flex-end}.fk .aide{top:14px}.fk .ecr{padding-top:14px}.fk .msg{top:36%;font-size:56px}.fk .msg.gros{font-size:130px}.fk .plan{width:104px;height:104px}.fk .volant{width:300px}}`;

/* ---------- sons et musique, tous fabriqués ici ---------- */
const MEL=[[0,4,7,9,7,4,2,-1],[5,9,12,9,-1,7,5,4],[2,5,9,7,5,-1,2,4],[7,-1,11,12,11,7,5,2]],BASSE=[0,5,2,7];
function audio(on,mus){let c=null,m=null,buf=null,mo=null,pas=0,tn=0;const A={on,mus,vite:1,
 pret(){if(!A.on)return false;try{if(!c){c=new(window.AudioContext||window.webkitAudioContext)();m=c.createGain();m.gain.value=.6;m.connect(c.destination);buf=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(c.state!="running")c.resume();return true}catch(e){return false}},
 note(f,f2,d,v,ty="sine",q=0){if(!c||!A.on)return;const t=c.currentTime+q,o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(m);o.start(t);o.stop(t+d+.03)},
 souffle(fr,d,v,ty="bandpass",Q=1,q=0){if(!c||!A.on)return;const t=c.currentTime+q,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=buf;s.loop=true;f.type=ty;f.frequency.value=fr;f.Q.value=Q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(m);s.start(t,Math.random()*.9);s.stop(t+d+.05)},
 moteur(v,boost,gliss){if(!c||!A.on)return;if(!mo){const a=c.createOscillator(),b=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),s=c.createBufferSource(),sf=c.createBiquadFilter(),sg=c.createGain();a.type="sawtooth";b.type="square";f.type="lowpass";g.gain.value=0;a.connect(f);b.connect(f);f.connect(g).connect(m);s.buffer=buf;s.loop=true;sf.type="bandpass";sf.frequency.value=1900;sf.Q.value=3;sg.gain.value=0;s.connect(sf).connect(sg).connect(m);a.start();b.start();s.start();mo={a,b,f,g,sg}}
  const t=c.currentTime,h=52+v*3.1+(boost?26:0);mo.a.frequency.setTargetAtTime(h,t,.05);mo.b.frequency.setTargetAtTime(h*.502,t,.05);mo.f.frequency.setTargetAtTime(260+v*22+(boost?500:0),t,.06);mo.g.gain.setTargetAtTime(v<0?0:.075,t,.08);mo.sg.gain.setTargetAtTime(gliss?.07:0,t,.04)},
 muet(){if(mo&&c){mo.g.gain.setTargetAtTime(0,c.currentTime,.05);mo.sg.gain.setTargetAtTime(0,c.currentTime,.05)}},
 /* petite musique inventée pour le jeu */
 musique(){if(!c||!A.on||!A.mus||c.state!="running")return;const D=.2/A.vite,t=c.currentTime;if(tn<t)tn=t+.05;while(tn<t+.25){const q=tn-t,me=Math.floor(pas/8)%16,b=BASSE[me%4],i=pas%8,H=n=>220*2**((n+3)/12);if(i%2==0)A.note(H(b-12+(i==6?7:0)),H(b-12+(i==6?7:0)),.2,.13,"triangle",q);if(i%4==0)A.note(120,45,.12,.22,"sine",q);if(i%4==2)A.souffle(1800,.09,.07,"highpass",.6,q);A.souffle(8000,.03,.025,"highpass",.6,q);
   const n=MEL[me%4][(i+(me>=8?3:0))%8];if(n>=0&&(me%8!=7||i<5))A.note(H(n+12),H(n+12),.17,.045,"square",q);if(i==0)for(const k of[0,4,7])A.note(H(b+k),H(b+k),.7,.022,"sawtooth",q);tn+=D;pas++}},
 piece(){A.note(1180,1180,.07,.12,"square");A.note(1570,1570,.16,.12,"square",.06)},turbo(n=1){A.souffle(700,.7,.28);A.note(180,720+n*160,.5,.12,"sawtooth")},etincelle(n){A.note(620*n,900*n,.12,.1,"triangle")},cadeau(){[523,659,784].forEach((f,i)=>A.note(f,f,.1,.12,"triangle",i*.05))},recu(){A.note(880,1320,.18,.14,"triangle")},
 tir(){A.note(170,55,.16,.5);A.souffle(900,.08,.35,"lowpass")},choc(v=.4){A.note(150,60,.12,v);A.souffle(500,.1,v*.6,"lowpass")},touche(){A.note(700,120,.6,.18,"sawtooth");A.choc(.5)},pare(){A.note(980,1500,.25,.2,"triangle");A.choc(.3)},sifflet(){for(let i=0;i<7;i++)A.note(2150+(i%2)*170,2150+(i%2)*170,.06,.1,"square",i*.05)},saut(){A.note(260,620,.25,.13,"triangle")},
 bip(h){A.note(h?1046:523,h?1046:523,h?.7:.22,.22,"triangle")},joie(n=5){[523,659,784,1047,1319].slice(0,n).forEach((f,i)=>A.note(f,f,.4,.17,"triangle",i*.13));A.souffle(1500,2,.2,"bandpass",.5,.1)},
 dort(){if(c&&c.state=="running")c.suspend()},fin(){if(c){c.close().catch(()=>{});c=null}}};return A}

/* ---------- le jeu ---------- */
export function ouvrir(o={}){
 const st=document.createElement("style");st.textContent=CSS;document.head.append(st);const el=document.createElement("div");el.className="fk";el.setAttribute("role","dialog");el.setAttribute("aria-label","Foot Kart");
 el.innerHTML=`<canvas class="vue"></canvas><div class="haut"><button class="rd" data-a="pause" type="button" aria-label="Menu">✕</button><div class="inf" hidden><span class="tr"></span><span class="pc"></span></div><canvas class="plan" width="236" height="236" hidden></canvas></div><div class="rang" hidden></div><div class="msg" aria-live="polite"></div><div class="aide" hidden></div>
 <div class="bas" hidden><div class="volant" aria-label="Volant : glisse à gauche ou à droite"><b>◀</b><b>▶</b><i>⚽</i></div><div class="cote"><button class="obj vide" type="button" aria-label="Utiliser le bonus"></button><button class="drift" type="button">DÉRAPE</button></div></div>
 <div class="ecr" hidden></div><div class="voile on">🏎️ Les karts arrivent…</div>`;document.body.append(el);
 const $=s=>el.querySelector(s),vue=$(".vue"),bas=$(".bas"),ecr=$(".ecr"),inf=$(".inf"),plan=$(".plan"),rang=$(".rang"),msg=$(".msg"),aide=$(".aide"),voile=$(".voile"),bO=$(".obj"),bD=$(".drift"),vol=$(".volant"),boule=$(".volant i"),ov=document.documentElement.style.overflow;document.documentElement.style.overflow="hidden";
 const son=audio(o.son!==false,o.musique!==false),calme=matchMedia("(prefers-reduced-motion:reduce)").matches;
 const J={e:"menu",ci:0,niv:o.niveau??0,coupe:null,t:0,ac:0,q:[2,1.6,1.25,1],qi:0,leger:!!o.leger,st:0,cl:{},ca:0,fov:0,sec:0};let ren,M=null,R=null,K=[],V=null;
 const finir=()=>{if(J.mort)return;J.mort=true;cancelAnimationFrame(J.raf);removeEventListener("resize",taille);removeEventListener("keydown",touche);removeEventListener("keyup",lache);document.removeEventListener("visibilitychange",vis);clearTimeout(J.tm);if(M)M.jeter();if(ren){ren.dispose();ren.forceContextLoss()}son.fin();el.remove();st.remove();document.documentElement.style.overflow=ov;o.ferme&&o.ferme()};
 try{ren=new T.WebGLRenderer({canvas:vue,antialias:true,powerPreference:"high-performance"})}catch(e){voile.textContent="Ton téléphone n'arrive pas à afficher la 3D. Touche pour revenir.";voile.style.pointerEvents="auto";voile.onclick=finir;return{finir}}
 ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
 const cam=new T.PerspectiveCamera(70,1,.1,1500),v3=new T.Vector3(),vL=new T.Vector3(),q3={},O=new T.Object3D(),cc=new T.Color();
 function taille(){const w=el.clientWidth,h=el.clientHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,J.q[J.qi]));ren.setSize(w,h,false);cam.aspect=w/h;J.port=w<h;cam.updateProjectionMatrix()}
 addEventListener("resize",taille);taille();
 const dire=(t,d=1200,gros)=>{msg.textContent=t;msg.className="msg on"+(gros?" gros":"");clearTimeout(J.tm);J.tm=setTimeout(()=>msg.classList.remove("on"),d)},aider=(t,d)=>{aide.hidden=!t;aide.textContent=t||"";clearTimeout(J.ta);if(d)J.ta=setTimeout(()=>aide.hidden=true,d)};

 /* ---- prépare un circuit et une course ---- */
 function charger(ci){if(M&&J.mci==ci)return;if(M)M.jeter();const C=CIRCUITS[ci];M=construireCircuit(ren,C,{leger:J.leger,ballon});J.mci=ci;ren.toneMappingExposure=C.theme.expo;
  /* effets : étincelles, poussière, confettis ; flocons autour de la caméra */
  const N=420,g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(new Float32Array(N*3).fill(-999),3));g.setAttribute("color",new T.BufferAttribute(new Float32Array(N*3),3));const p=new T.Points(g,new T.PointsMaterial({size:.2,map:rond(),alphaTest:.5,vertexColors:true,toneMapped:false}));p.frustumCulled=false;M.scene.add(p);M.part={o:p,v:Array.from({length:N},()=>[0,0,0,0,0]),i:0};
  if(C.theme.nuit&&!calme){const n=J.leger?250:600,F=new Float32Array(n*3);for(let i=0;i<n*3;i++)F[i]=Math.random()*40;const h=new T.BufferGeometry();h.setAttribute("position",new T.BufferAttribute(F,3));M.neige=new T.Points(h,new T.PointsMaterial({size:.17,color:"#ffffff",map:rond(),transparent:true,opacity:.85,depthWrite:false}));M.neige.frustumCulled=false;M.scene.add(M.neige)}else M.neige=null;
  dessinePlan();K=[]}
 function courir(ci,attr){charger(ci);const C=CIRCUITS[ci];if(V){M.scene.remove(V);V.traverse(q=>{if(q.geometry&&q.isInstancedMesh)q.dispose()})}V=new T.Group();M.scene.add(V);
  R=course(C,{niveau:attr?1:J.niv,joueur:attr?-1:0,rnd:o.rnd||Math.random});if(attr){R.t=-.02}
  const j=o.joueur||{};K=R.karts.map((k,i)=>{const d=k.humain?{tete:"humain",look:{peau:j.peau,coupe:j.coupe,cheveux:j.cheveux},c:j.couleur||"#ffd400",m:j.maillot||"#ffffff",court:j.short,n:j.num||10,nom:"Toi"}:{...PILOTES[(i+PILOTES.length-1)%PILOTES.length]};if(!k.humain){d.tete=d.id}const g=kart(d);g.userData.d=d;g.userData.jaune=carton("#ffd400");g.userData.rouge=carton("#e01f2d");for(const q of[g.userData.jaune,g.userData.rouge]){q.position.y=2.9;g.add(q)}k.nom=d.nom;k.c=d.c;V.add(g);return g});
  const inst=([g,m],n)=>{const I=new T.InstancedMesh(g,m,n);I.frustumCulled=false;I.castShadow=true;V.add(I);return I};V.cad=inst(pochette(),R.cadeaux.length);V.pie=inst(piece(),R.pieces.length);V.balles=[];V.plots=[];
  V.mob=R.mobiles.map(()=>{let m;if(C.id=="stade"){m=ballon();m.scale.setScalar(1.6)}else{m=new T.Mesh(C.id=="neige"?pingouin():crabe(),new T.MeshLambertMaterial({vertexColors:true}));m.castShadow=true;m.scale.setScalar(C.id=="neige"?1.7:1.75)}V.add(m);return m});
  J.ac=0;J.ca=R.karts[0].a;J.cy=null;J.rg=0;son.vite=1}

 function eclat(x,y,z,n,cols,f,vie=.6,g=9,vx=0,vz=0){const P=M.part,A=P.o.geometry.attributes,c=cc;for(let i=0;i<n;i++){const k=P.i=(P.i+1)%P.v.length,a=Math.random()*TAU,q=Math.random()*f*.6;A.position.setXYZ(k,x,y,z);c.set(cols[i%cols.length]);A.color.setXYZ(k,c.r,c.g,c.b);P.v[k]=[Math.cos(a)*q+vx,f*(.3+Math.random()*.7),Math.sin(a)*q+vz,vie*(.6+Math.random()*.8),g]}A.color.needsUpdate=true}
 function eclats(dt){const P=M.part,A=P.o.geometry.attributes.position;for(let k=0;k<P.v.length;k++){const v=P.v[k];if(v[3]<=0)continue;v[3]-=dt;v[1]-=v[4]*dt;if(v[4]<5)v[1]=Math.max(v[1],-2);A.setXYZ(k,A.getX(k)+v[0]*dt,v[3]<=0?-999:A.getY(k)+v[1]*dt,A.getZ(k)+v[2]*dt)}A.needsUpdate=true}

 /* ---- petit plan ---- */
 let pf=null;function planPos(x,z){const[a,b,c,d]=M.cadre,k=196/Math.max(c-a,d-b);return[118+(x-(a+c)/2)*k,118+(z-(b+d)/2)*k]}
 function dessinePlan(){pf=document.createElement("canvas");pf.width=pf.height=236;const x=pf.getContext("2d"),P=M.P;x.lineJoin="round";for(const[w,c]of[[20,"#071c3a"],[12,"#ffffff"]]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();for(let i=0;i<P.N;i+=4)x.lineTo(...planPos(P.x[i],P.z[i]));x.closePath();x.stroke()}const[a,b]=planPos(P.x[0],P.z[0]);x.fillStyle="#e23b32";x.fillRect(a-3,b-11,6,22)}
 function planDes(){const x=plan.getContext("2d");x.clearRect(0,0,236,236);x.drawImage(pf,0,0);for(let i=NB-1;i>=0;i--){const k=R.karts[i],[a,b]=planPos(k.x,k.z);x.beginPath();x.arc(a,b,k.humain?13:8,0,TAU);x.fillStyle=k.humain?"#ffd400":k.c;x.fill();x.lineWidth=3;x.strokeStyle="#071c3a";x.stroke()}}

 /* ---- écrans ---- */
 const hud=v=>{inf.hidden=plan.hidden=rang.hidden=bas.hidden=!v};
 function fondu(f,t=""){voile.textContent=t;voile.classList.add("on");J.gele=true;son.muet();setTimeout(()=>{if(J.mort)return;f();image(0);J.gele=false;J.der=0;requestAnimationFrame(()=>voile.classList.remove("on"))},380)}
 function ecranMenu(){const S=o.records||{};ecr.hidden=false;hud(false);aider("");msg.classList.remove("on");
  ecr.innerHTML=`<div class="pan"><h2>🏎️ Foot Kart</h2><div class="niv" role="group" aria-label="Niveau">${NIVEAUX.map((n,i)=>`<button type="button" data-n="${i}" aria-pressed="${i==J.niv}">${n.nom}</button>`).join("")}</div>${CIRCUITS.map((c,i)=>{const r=S[c.id];return`<button class="cir" type="button" data-c="${i}"><span>${c.ico}</span><span><b>${c.nom}</b><small>${r?`Record ${chrono(r.t)} · Meilleure place : ${eme(r.p)}`:c.mot}</small></span></button>`}).join("")}<button class="cir coupe" type="button" data-c="coupe"><span>🏆</span><span><b>La Coupe Max</b><small>Les 3 circuits à la suite. Marque le plus de points !</small></span></button></div>`;ecr.scrollTop=0}
 function menu(){J.e="menu";J.pau=false;J.coupe=null;courir(J.mci??0,true);J.ch=0;ecranMenu()}
 function lancer(ci){son.pret();fondu(()=>{J.ci=ci;courir(ci,false);J.e="course";J.pau=false;J.t=0;J.finT=0;ecr.hidden=true;hud(true);J.maj=null;taille();
   const n=o.vu||0;if(n<2)aider(J.tac!==false&&"ontouchstart"in window?"Glisse le ballon à gauche ou à droite pour tourner. Le kart avance tout seul !":"Tourne avec les flèches, dérape avec Espace, bonus avec Entrée. Le kart avance tout seul !");else if(n<8)aider("Astuce : garde DÉRAPE appuyé juste avant PARTEZ pour un départ canon !",3600);o.vu=n+1;o.parti&&o.parti()},CIRCUITS[ci].ico+" "+CIRCUITS[ci].nom)}
 function resultat(){J.e="fin";hud(false);aider("");son.muet();msg.classList.remove("on");const B=R.bilan(),m=R.moi,C=CIRCUITS[J.ci];let co=J.coupe;if(co){B.forEach((b,i)=>co.pts[b.k.i]=(co.pts[b.k.i]||0)+POINTS[i]);co.n++}
  const r=o.fin?o.fin({id:C.id,place:m.rang,temps:m.temps,pieces:m.total||0,niveau:J.niv}):{};ecr.hidden=false;
  ecr.innerHTML=`<div class="pan"><h2>${m.rang==1?"🏆 Victoire !":m.rang<=3?"🥳 Sur le podium !":m.rang<=5?"👏 Bien joué !":"🏁 Arrivée !"}</h2><p>${C.ico} ${C.nom} : tu finis <b>${eme(m.rang)}</b> en <b>${chrono(m.temps)}</b>.${r&&r.record?" <b>Nouveau record !</b>":""}</p><table>${B.map((b,i)=>`<tr class="${b.k.humain?"moi":""}"><td>${eme(i+1)}</td><td>${b.k.nom}</td><td>${co?"+"+POINTS[i]+" pts":chrono(b.temps)}</td></tr>`).join("")}</table>${r&&r.html?`<p style="margin-top:10px">${r.html}</p>`:""}${co?`<button class="cta2" type="button" data-a="suite">${co.n<CIRCUITS.length?"Voir le classement":"Voir le podium"}</button>`:`<button class="cta2" type="button" data-a="rejouer">Rejouer</button><button class="sec2" type="button" data-a="menu">Choisir un autre circuit</button>`}</div>`;ecr.scrollTop=0}
 function classementCoupe(){const co=J.coupe,L=R.karts.map(k=>({k,p:co.pts[k.i]||0})).sort((a,b)=>b.p-a.p||a.k.rang-b.k.rang),fin=co.n>=CIRCUITS.length,pl=L.findIndex(x=>x.k.humain)+1;let r={};if(fin){r=o.finCoupe?o.finCoupe({place:pl,points:L[pl-1].p,niveau:J.niv})||{}:{};if(pl<=3)son.joie(5)}
  ecr.innerHTML=`<div class="pan"><h2>${fin?pl==1?"🏆 Tu gagnes la Coupe Max !":pl<=3?"🥳 Sur le podium de la Coupe !":"🏁 Fin de la Coupe Max":"🏆 Coupe Max"}</h2><p>${fin?`Tu finis <b>${eme(pl)}</b> avec <b>${L[pl-1].p} points</b>.`:`Après ${co.n} course${co.n>1?"s":""} sur ${CIRCUITS.length} :`}</p><table>${L.map((x,i)=>`<tr class="${x.k.humain?"moi":""}"><td>${eme(i+1)}</td><td>${x.k.nom}</td><td>${x.p} pts</td></tr>`).join("")}</table>${r.html?`<p style="margin-top:10px">${r.html}</p>`:""}${fin?`<button class="cta2" type="button" data-a="coupe">Rejouer la Coupe</button><button class="sec2" type="button" data-a="menu">Retour au menu</button>`:`<button class="cta2" type="button" data-a="prochaine">Course suivante : ${CIRCUITS[co.n].ico} ${CIRCUITS[co.n].nom}</button>`}</div>`;ecr.scrollTop=0}
 function pause(){if(J.e=="menu")return finir();if(J.e=="fin")return fondu(menu);if(J.gele)return;if(J.pau){J.pau=false;ecr.hidden=true;bas.hidden=false;J.der=0;return}J.pau=true;son.muet();relache();bas.hidden=true;ecr.hidden=false;ecr.innerHTML=`<div class="pan"><h2>Pause</h2><button class="cta2" type="button" data-a="pause">Continuer</button><button class="sec2" type="button" data-a="son">${txtSon()}</button><button class="sec2" type="button" data-a="mus">${txtMus()}</button>${J.coupe?"":`<button class="sec2" type="button" data-a="rejouer">Recommencer la course</button>`}<button class="sec2" type="button" data-a="menu">Changer de circuit</button><button class="sec2" type="button" data-a="quitter">Quitter le jeu</button></div>`}
 const txtSon=()=>son.on?"🔊 Sons activés":"🔇 Sons coupés",txtMus=()=>son.mus?"🎵 Musique activée":"🎵 Musique coupée";

 /* ---- ce qui se passe pendant la course ---- */
 const FEU=["#ffd400","#ff8a1e","#ffffff"],CONF=["#ffd400","#e23b32","#ffffff","#2a9dff","#43c463","#ff6bd0"];
 function evenements(){const m=R.moi;for(const[n,k,a,b]of R.ev){const c=k&&k==m,pres=k&&m&&Math.hypot(k.x-m.x,k.z-m.z)<26;
   if(n=="compte"){dire(String(k),800,1);son.bip(0)}else if(n=="go"){if(m){dire("PARTEZ !",900);son.bip(1);aider("");if((o.vu||0)<=2)J.lec=1}}else if(n=="canon"){dire("Départ canon !",1100);son.turbo(2)}
   else if(n=="touche"){eclat(k.x,k.y+1,k.z,26,FEU,6,.7);if(c){son.touche();J.sec=.5;dire(b=="plot"?"Aïe, un plot !":b=="ballon"?"Touché !":b=="mobile"?"Boum !":"Bousculé !",1000)}else if(pres)son.choc(.3);if(a==m&&!c&&m){dire(b=="ballon"?`But sur ${k.nom} !`:`${k.nom} est touché !`,1100);son.recu()}}
   else if(n=="pare"){eclat(k.x,k.y+1,k.z,20,["#6fe3ff","#fff"],6,.6);if(c){son.pare();dire("Arrêt du gardien !",1000)}}
   else if(n=="turbo"){if(c){son.turbo(a);J.zoom=1}if(pres)eclat(k.x,k.y+.5,k.z,10,FEU,4,.4)}
   else if(n=="palier"&&c){son.etincelle(a)}
   else if(n=="mur"&&pres){eclat(k.x,k.y+.7,k.z,8,["#fff","#ffd400"],4,.4);if(c&&a>5){son.choc(.35);J.sec=.25}}else if(n=="choc"&&pres)son.choc(.25)
   else if(n=="saut"&&c)son.saut();else if(n=="figure"&&c){dire("Figure !",700);son.note(500,1200,.3,.14,"triangle")}
   else if(n=="piece"&&c){son.piece();eclat(a.x,k.y+1,a.z,6,["#ffd400","#fff3a0"],3,.4)}else if(n=="cadeau"){if(pres)eclat(a.x,k.y+1.2,a.z,16,["#17c97b","#ffd400","#ffffff"],5,.6);if(c)son.cadeau()}
   else if(n=="recu"&&c){son.recu();const[e,t]=OBJETS[a];if((o.vu||0)<=6)aider({ballon:"⚽ Tire le ballon sur le kart devant toi !",plot:"🚧 Pose le plot derrière toi !",boisson:"🥤 Bois un coup : turbo !",gants:"🧤 Les gants te protègent !",jaune:"🟨 Carton jaune : celui de devant ralentit !",rouge:"🟥 Carton rouge : tous ceux de devant ralentissent !",or:"🌟 Ballon d'or : tu files et personne ne peut te toucher !"}[a],3200)}
   else if(n=="objet"){if(a=="ballon"&&(c||pres))son.tir();if(a=="boisson"&&c)son.turbo(2);if(a=="or"&&c)son.joie(5);if(a=="gants"&&c)son.pare();if(a=="plot"&&c)son.choc(.2)}
   else if(n=="carton"){if(c){son.sifflet();dire(b=="jaune"?"Carton jaune !":"Carton rouge !",1300)}else if(a==m&&m){son.sifflet();if(b=="jaune")dire(`Carton jaune pour ${k.nom} !`,1200);else dire("Carton rouge pour tous !",1200)}}
   else if(n=="pouf")eclat(a.x||0,a.y+.6,a.z||0,8,["#ffffff","#d8d8d8"],4,.5);else if(n=="plot")eclat(a.x,a.y+.6,a.z,10,["#ff6a13","#fff"],5,.6);
   else if(n=="demitour"&&c)dire("Demi-tour !",1000);
   else if(n=="tour"&&c&&a>0){if(a==R.tours-1){dire("Dernier tour !",1500);son.joie(3);son.vite=1.16}else dire("Tour "+(a+1),1100);son.recu()}
   else if(n=="fin"&&c){dire(m.fin==1?"Victoire !":eme(m.fin)+" !",2400,m.fin!=1);son.joie(m.fin<=3?5:3);J.finT=.01;son.vite=1;relache();bas.hidden=true;aider("");for(let i=0;i<5;i++)eclat(k.x+(i-2)*2.5,k.y+4,k.z,30,CONF,8,2.4,3)}}
  R.ev.length=0}

 /* le volant et les touches donnent les ordres au kart du joueur */
 function ordres(){const m=R.moi;if(!m)return;const g=J.cl.g?1:0,d=J.cl.d?1:0;m.cmd.st=g||d?(d-g)*.9:J.st;m.cmd.dr=!!(J.cl.dr||J.dr)}
 const bonus=()=>{if(R&&R.moi&&J.e=="course"&&!J.pau&&R.t>0)R.utiliser(R.moi)};
 function relache(){J.st=0;J.dr=false;J.cl={};boule.style.transform="";bD.classList.remove("pr")}

 function avance(dt){J.t+=dt;ordres();J.ac=Math.min(.1,J.ac+dt);while(J.ac>=DT){J.ac-=DT;R.pas(DT)}evenements();if(J.finT&&J.e=="course"){J.finT+=dt;if(J.finT>3.4)resultat()}
  if(J.e=="menu"&&R.fini>=NB)courir(J.mci,true);
  if(J.lec&&R.moi){if(J.lec==1&&R.t>5){J.lec=2;aider("Dans les virages, garde DÉRAPE appuyé en tournant, puis lâche : turbo !",5200)}}
  const m=R.moi;if(m&&!J.pau&&J.e=="course"){son.moteur(m.fin?-1:m.v,m.boost>0,m.derive||m.tete>0);son.musique()}else if(J.e!="course")son.muet()}

 /* ---- images ---- */
 function placer(dt){const t=J.t;K.forEach((g,i)=>{const k=R.karts[i],u=g.userData,f=1-Math.exp(-dt*12);u.gl=lerp(u.gl||0,k.derive*(-.34-.12*k.sti*k.derive),f);u.pe=lerp(u.pe||0,k.air?-clamp(k.vy*.05,-.3,.35):-Math.atan2(R.P.sol(k.s+1.2,k.d)-R.P.sol(k.s-1.2,k.d),2.4),k.air?f*.5:f);
   const sp=k.tete>0?(1-k.tete/1.15)*TAU*2:0,fi=k.fig?Math.min(1,k.air*1.7)*TAU:0;g.position.set(k.x,k.y+.04,k.z);g.rotation.set(0,k.a+u.gl+sp,0);u.corps.rotation.set(u.pe,0,fi+k.sti*.07+(k.derive?k.derive*.06:0));u.corps.position.y=fi?Math.sin(fi/2)*.3:Math.abs(Math.sin(t*31+i))*.012*Math.min(1,k.v/10);for(const[p]of u.roues)p.rotation.x=0;
   u.ro=(u.ro||0)+k.v*dt/.33;u.roues.forEach(([p,w],j)=>{w.rotation.x=u.ro;if(j<2)p.rotation.y=-k.sti*.42});u.tete.rotation.y=-k.sti*.4-u.gl*.6;u.tete.rotation.z=k.sti*.1;
   const B=k.boost>0||k.or>0;u.flammes.forEach(q=>{q.visible=B;if(B)q.scale.set(1,1.1+Math.random()*.7,1)});u.mF.color.set(k.or>0?"#fff07a":"#ffb52e");u.bulle.visible=k.bouclier>0&&(k.bouclier>1.5||Math.sin(t*18)>0);u.bulle.scale.setScalar(1+Math.sin(t*5)*.03);
   if(k.or>0){u.matiere.emissive.setHSL((t*1.2)%1,.9,.32);if(Math.random()<.5)eclat(k.x,k.y+1,k.z,1,CONF,3,.5)}else if(u.matiere.emissive.r||u.matiere.emissive.g||u.matiere.emissive.b)u.matiere.emissive.set(0);
   for(const[c,q]of[["jaune",u.jaune],["rouge",u.rouge]]){q.visible=k.lent>0&&k.carton==c;q.rotation.y=t*4}
   g.visible=!(k.inv>0&&k.tete<=0&&k.humain&&Math.sin(t*34)>.55);
   const dd=Math.hypot(k.x-cam.position.x,k.z-cam.position.z);if(dt&&dd<45){const ar=s=>[k.x-Math.sin(g.rotation.y)*.95+Math.cos(g.rotation.y)*s,k.y+.15,k.z-Math.cos(g.rotation.y)*.95-Math.sin(g.rotation.y)*s];
    if(k.derive&&!k.air)for(const s of[-.72,.72])if(Math.random()<.75)eclat(...ar(s),1,k.palier==2?["#ff3d2e","#ffb52e"]:k.palier==1?["#2a9dff","#bfe6ff"]:["#d8d8d8"],k.palier?3.4:1.5,.35);
    if(k.hors&&k.v>8&&Math.random()<.6)eclat(...ar((Math.random()-.5)*1.4),1,[R.C.theme.sol[0],R.C.theme.sol[1]],3,.5)}});
  R.cadeaux.forEach((q,i)=>{const s=q.t>0?Math.max(0,1-q.t*4):1;O.position.set(q.x,q.y+1.15+Math.sin(t*2.4+i)*.12,q.z);O.rotation.set(0,t*1.9+i,.12);O.scale.setScalar(s||.0001);O.updateMatrix();V.cad.setMatrixAt(i,O.matrix)});V.cad.instanceMatrix.needsUpdate=true;
  R.pieces.forEach((q,i)=>{O.position.set(q.x,q.y+.75,q.z);O.rotation.set(0,t*3.2+i*.4,0);O.scale.setScalar(q.t>0?.0001:1);O.updateMatrix();V.pie.setMatrixAt(i,O.matrix)});V.pie.instanceMatrix.needsUpdate=true;
  const pool=(L,A,f)=>{while(A.length<L.length){const m=f();V.add(m);A.push(m)}A.forEach((m,i)=>m.visible=i<L.length)};
  pool(R.balles,V.balles,()=>{const b=ballon();b.scale.setScalar(.62);return b});R.balles.forEach((b,i)=>{const m=V.balles[i],p=R.P.pos(b.s,b.d,q3);b.x=p.x;b.z=p.z;m.position.set(p.x,R.P.sol(b.s,b.d)+.65,p.z);m.rotation.set(t*26,p.a,0,"YXZ")});
  pool(R.plots,V.plots,plot);R.plots.forEach((p,i)=>{V.plots[i].position.set(p.x,p.y,p.z);V.plots[i].scale.setScalar(1.15*Math.min(1,.3+p.t*4))});
  R.mobiles.forEach((m,i)=>{const p=R.P.pos(m.s,m.d,q3),g=V.mob[i],s=Math.sign(m.vd)||1;if(R.C.id=="stade"){g.position.set(p.x,p.y+1.6,p.z);g.rotation.set(0,p.a,m.d/1.6,"YXZ")}else{const cr=R.C.id=="plage";g.position.set(p.x,p.y+(cr?0:Math.abs(Math.sin(t*9))*.22),p.z);g.rotation.set(0,cr?p.a+Math.PI:p.a-s*Math.PI/2,Math.sin(t*(cr?16:9))*(cr?.06:.13))}})}
 function camera(dt){const m=R.moi;let k,dist,ht,av=5.5;if(J.e=="menu"){J.ch=(J.ch||0)+dt;k=R.ordre[Math.min(3,NB-1)];const a=k.a+Math.PI+Math.sin(J.ch*.23)*1.1;J.ca+=ang(a-J.ca)*Math.min(1,dt*2);const r=8.5;v3.set(k.x+Math.sin(J.ca)*r,k.y+3.6,k.z+Math.cos(J.ca)*r);if(!dt||J.cy==null){cam.position.copy(v3);J.cy=1}else cam.position.lerp(v3,1-Math.exp(-dt*7));cam.position.y=Math.max(cam.position.y,M.haut(cam.position.x,cam.position.z)+1);vL.set(k.x,k.y+(J.port?-1.6:.6),k.z);cam.fov=J.port?66:52}
  else{k=m;if(J.finT||J.e=="fin"){J.cf=(J.cf||0)+dt;const a=k.a+.7+J.cf*.35;v3.set(k.x+Math.sin(a)*6.4,k.y+2.6,k.z+Math.cos(a)*6.4);cam.position.lerp(v3,dt?1-Math.exp(-dt*3.4):1);cam.position.y=Math.max(cam.position.y,M.haut(cam.position.x,cam.position.z)+.8);vL.set(k.x,k.y+(J.e=="fin"&&J.port?-1.3:1),k.z);cam.fov+=((J.port?66:50)-cam.fov)*Math.min(1,dt*3)}
   else{J.cf=0;const di=k.derive*(-.13);J.ca+=ang(k.a+di-J.ca)*(dt?1-Math.exp(-dt*(k.tete>0?1:6.5)):1);dist=J.port?6.1:5.6;ht=J.port?3.15:2.55;if(R.t<-.4&&!calme){const e=clamp((R.t+3.6)/2.7),f=e*e*(3-2*e);dist+=(1-f)*7;ht+=(1-f)*4;J.ca=k.a+(1-f)*1.5}
    J.zoom=Math.max(0,(J.zoom||0)-dt*1.2);const bo=k.boost>0||k.or>0;J.bo=lerp(J.bo||0,bo?1:0,Math.min(1,dt*4));J.cy=J.cy==null||!dt?k.y:lerp(J.cy,k.y,1-Math.exp(-dt*(k.air?5:14)));const x=k.x-Math.sin(J.ca)*dist,z=k.z-Math.cos(J.ca)*dist;let y=Math.max(J.cy+ht,M.haut(x,z)+1);cam.position.set(x,y,z);
    J.sec=Math.max(0,J.sec-dt);if(J.sec&&!calme){cam.position.x+=(Math.random()-.5)*J.sec*.5;cam.position.y+=(Math.random()-.5)*J.sec*.5}vL.set(k.x+Math.sin(J.ca)*av,J.cy+(J.port?.35:.95),k.z+Math.cos(J.ca)*av);cam.fov=(J.port?74:58)+J.bo*(calme?3:11)}}
  cam.lookAt(vL);cam.updateProjectionMatrix();cam.updateMatrixWorld();const c=J.e=="menu"?k:m;M.ombres(c.x+Math.sin(J.ca)*(J.e=="course"&&!J.finT?20:0),c.y,c.z+Math.cos(J.ca)*(J.e=="course"&&!J.finT?20:0))}
 function flocons(dt){const N=M.neige;if(!N)return;const A=N.geometry.attributes.position,c=cam.position;for(let i=0;i<A.count;i++){let x=A.getX(i)+Math.sin(J.t+i)*dt*.8,y=A.getY(i)-dt*(2+i%5*.4),z=A.getZ(i);x=c.x-20+(((x-c.x+20)%40)+40)%40;y=c.y-14+(((y-c.y+14)%40)+40)%40;z=c.z-20+(((z-c.z+20)%40)+40)%40;A.setXYZ(i,x,y,z)}A.needsUpdate=true}
 function image(dt){camera(dt);placer(dt);eclats(dt);flocons(dt);M.avant(J.t,cam);ren.render(M.scene,cam);J.nf=(J.nf||0)+1;if(J.e=="course"&&R.moi)tableau()}
 function tableau(){const m=R.moi,to=clamp(m.tour+1,1,R.tours),h=J.maj||(J.maj={});const mis=(n,v,f)=>{if(h[n]!==v){h[n]=v;f(v)}};mis("to",to,v=>$(".tr").textContent=`Tour ${v}/${R.tours}`);mis("pc",m.pieces,v=>$(".pc").textContent=`🪙 ${v}`);
  mis("rg",m.rang,v=>{rang.innerHTML=v==1?"1<small>er</small>":v+"<small>e</small>";rang.classList.add("bouge");setTimeout(()=>rang.classList.remove("bouge"),160)});
  if(m.tirage>0){const L=Object.values(OBJETS);h.ob=null;bO.textContent=L[Math.floor(J.t*14)%L.length][0];bO.className="obj"}else mis("ob",m.objet||"",v=>{bO.textContent=v?OBJETS[v][0]:"";bO.className="obj "+(v?"pret":"vide");bO.setAttribute("aria-label",v?"Utiliser : "+OBJETS[v][1]:"Pas de bonus")});
  mis("pa",m.palier,v=>{bD.classList.toggle("p1",v==1);bD.classList.toggle("p2",v==2)});if(J.nf%3==0)planDes()}
 function boucle(ts){if(J.mort)return;J.raf=requestAnimationFrame(boucle);if(J.gele||!M||document.hidden||o.arret)return;const br=(ts-(J.der||ts-16))/1000;J.der=ts;if(J.pau)return;const dt=clamp(br,.001,.06);avance(dt);if(J.gele||J.mort)return;image(dt);
  /* si le téléphone rame, on baisse doucement la finesse de l'image */
  if(br<.2){J.fm=(J.fm||.016)*.96+br*.04;J.fn=(J.fn||0)+1;if(J.fn>60&&J.fm>.0225){J.fn=0;if(J.qi<J.q.length-1){J.qi++;taille()}else if(!J.leger){J.leger=true;o.lent&&o.lent();ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=true;ren.shadowMap.enabled=false;M.scene.traverse(q=>{if(q.material)q.material.needsUpdate=true})}}}}

 /* ---- doigts, souris, clavier ---- */
 let dV=null;const volant=e=>{const b=vol.getBoundingClientRect(),q=clamp((e.clientX-b.left-b.width/2)/(b.width*.32),-1,1);J.st=Math.abs(q)<.1?0:Math.sign(q)*Math.abs(q)**1.25;boule.style.transform=`translateX(${q*b.width*.32}px) rotate(${q*200}deg)`;if(!aide.hidden&&R&&R.t>0&&J.lec==1)aider("")};
 vol.addEventListener("pointerdown",e=>{e.preventDefault();dV=e.pointerId;try{vol.setPointerCapture(dV)}catch(_){}volant(e)});vol.addEventListener("pointermove",e=>{if(e.pointerId===dV)volant(e)});for(const n of["pointerup","pointercancel"])vol.addEventListener(n,e=>{if(e.pointerId!==dV)return;dV=null;J.st=0;boule.style.transform=""});
 const der=v=>{J.dr=v;bD.classList.toggle("pr",v);if(v)son.pret()};bD.addEventListener("pointerdown",e=>{e.preventDefault();try{bD.setPointerCapture(e.pointerId)}catch(_){}der(true)});for(const n of["pointerup","pointercancel"])bD.addEventListener(n,()=>der(false));
 bO.addEventListener("pointerdown",e=>{e.preventDefault();bonus()});el.addEventListener("contextmenu",e=>e.preventDefault());for(const n of["touchstart","touchmove"])bas.addEventListener(n,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b==bO||b==bD||J.gele)return;if(b.dataset.n!=null){J.niv=+b.dataset.n;o.surNiveau&&o.surNiveau(J.niv);const y=ecr.scrollTop;ecranMenu();ecr.scrollTop=y;ecr.querySelector(`[data-n="${J.niv}"]`).focus({preventScroll:true});return}
  if(b.dataset.c!=null){if(b.dataset.c=="coupe"){J.coupe={n:0,pts:{}};return lancer(0)}J.coupe=null;return lancer(+b.dataset.c)}const a=b.dataset.a;
  if(a=="pause")pause();else if(a=="quitter")finir();else if(a=="menu")fondu(menu);else if(a=="rejouer")lancer(J.ci);else if(a=="suite")classementCoupe();else if(a=="prochaine")lancer(J.coupe.n);else if(a=="coupe"){J.coupe={n:0,pts:{}};lancer(0)}
  else if(a=="son"){son.on=!son.on;if(son.on)son.pret();else son.dort();o.surSon&&o.surSon(son.on);b.textContent=txtSon()}else if(a=="mus"){son.mus=!son.mus;o.surMusique&&o.surMusique(son.mus);b.textContent=txtMus()}});
 const TO={ArrowLeft:"g",q:"g",a:"g",ArrowRight:"d",d:"d"," ":"dr"};
 function touche(e){if(e.key=="Escape"){e.preventDefault();return pause()}if(J.e!="course"||J.pau)return;const t=TO[e.key];if(t){e.preventDefault();J.cl[t]=1;if(aide.hidden==false&&t!="dr"&&J.lec==1)aider("")}else if((e.key=="Enter"||e.key=="ArrowUp")&&!e.repeat){e.preventDefault();bonus()}}
 function lache(e){const t=TO[e.key];if(t)J.cl[t]=0}
 function vis(){if(document.hidden){son.dort();if(J.e=="course"&&!J.pau&&!J.finT)pause()}else{J.der=0;if(son.on&&J.e!="menu")son.pret()}}
 addEventListener("keydown",touche);addEventListener("keyup",lache);document.addEventListener("visibilitychange",vis);
 setTimeout(()=>{if(J.mort)return;menu();image(0);voile.classList.remove("on");J.raf=requestAnimationFrame(boucle)},60);
 return{finir,J,test:{get M(){return M},get R(){return R},K:()=>K,avance,image,lancer,courir,menu,resultat,classementCoupe,hud,ecr,cam,ren,taille}}}
