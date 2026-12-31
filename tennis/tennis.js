/* Tennis foot : le jeu (écran, doigts, caméra, sons, score). Les règles sont dans regles.js, le décor dans court.js, les gestes dans gestes.js.
   S'ouvre en plein écran par-dessus l'appli avec ouvrir({…}). */
import * as T from "../golf/three.min.js";
import{ballon}from"../golf/betes.js?v=3";
import{finition}from"../golf/post.js?v=2";
import{musique}from"../golf/musique.js?v=3";
import{partie,EFFETS,L,W,RB,nomPts}from"./regles.js?v=3";
import{construireCourt,imageCiel,COURTS}from"./court.js?v=3";
import{acteur}from"./gestes.js?v=2";
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;
export const MATCHS=[
 {id:"tom",nom:"Tom",ico:"🌱",sol:"gazon",lieu:"Le Court en Herbe",niv:"Facile",air:"lac",tenue:{maillot:"#d9252d",short:"#ffffff",encre:"#fff",cheveux:"#c98a3a",coupe:"court",peau:"#f3cfae",num:7}},
 {id:"nina",nom:"Nina",ico:"🌅",sol:"terre",lieu:"La Terre du Sud",niv:"Normal",air:"cote",tenue:{maillot:"#7b3fc4",short:"#1a1a2e",encre:"#fff",cheveux:"#3a2415",coupe:"long",peau:"#d8a278",num:9}},
 {id:"viktor",nom:"Viktor",ico:"🌆",sol:"dur",lieu:"Le Court des Champions",niv:"Champion",air:"foret",tenue:{maillot:"#15181f",short:"#d9252d",encre:"#ffd400",cheveux:"#d8d2c4",coupe:"crete",peau:"#e8b98f",num:1}}];
const ICO={droit:"M4 20 Q24 6 44 12",lifte:"M4 18 Q26 -6 36 20 L44 8",coupe:"M4 14 Q24 10 38 20 L45 17",gauche:"M34 23 Q44 10 16 4",droite:"M14 23 Q4 10 32 4",lob:"M4 22 Q24 -16 44 22"},POINTE={droit:[44,12,.3],lifte:[44,8,-1],coupe:[45,17,-.4],gauche:[16,4,3.3],droite:[32,4,-.2],lob:[44,22,1.1]};
const icone=k=>{const[x,y,a]=POINTE[k];return`<svg viewBox="0 0 48 26" width="36" height="20" aria-hidden="true"><path d="${ICO[k]}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-6-5L2 0-6 5" transform="translate(${x} ${y}) rotate(${a*57.3})" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`};
const POL='"Barlow Condensed","Arial Narrow",Arial,sans-serif';
const CSS=`.tf{position:fixed;inset:0;z-index:50;background:#0b2a1c;color:#fff;font-family:Arial,Helvetica,sans-serif;font-size:16px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow:hidden}
.tf *{box-sizing:border-box}.tf canvas.vue{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}.tf [hidden]{display:none!important}
.tf button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.tf button:focus-visible{outline:3px solid #ffd400;outline-offset:2px}
.tf .haut{position:absolute;z-index:2;left:0;right:0;top:0;padding:calc(10px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) 0 calc(12px + env(safe-area-inset-left,0px));display:flex;gap:10px;align-items:flex-start;pointer-events:none}.tf .haut>*{pointer-events:auto}
.tf .rd{width:46px;height:46px;border-radius:50%;background:#06291bcc;font-size:22px;flex:none;position:relative}.tf .mus{margin-left:auto}.tf .mus[aria-pressed=false]{opacity:.75}.tf .mus[aria-pressed=false]:after{content:"";position:absolute;left:8px;right:8px;top:21px;height:4px;border-radius:2px;background:#ff5a4d;transform:rotate(-45deg)}
.tf .sco{background:#06291be0;border-radius:12px;overflow:hidden;font:800 21px/1 ${POL};pointer-events:none;border-spacing:0;border-collapse:collapse}.tf .sco td{padding:6px 10px;text-align:center}.tf .sco td:first-child{text-align:left;min-width:82px}.tf .sco td:first-child i{display:inline-block;width:15px;font-style:normal;font-size:13px;vertical-align:2px}.tf .sco td:nth-child(2){background:#fff2}.tf .sco td:last-child{background:#ffd400;color:#12301f;min-width:46px}.tf .sco tr+tr td{border-top:1px solid #fff3}
.tf .bas{position:absolute;left:0;right:0;bottom:0;padding:22px calc(10px + env(safe-area-inset-right,0px)) calc(12px + env(safe-area-inset-bottom,0px)) calc(10px + env(safe-area-inset-left,0px));background:linear-gradient(#0000,#041a11b8 55%);pointer-events:none;transition:opacity .25s}.tf .bas.off{opacity:0}.tf .bas.off *{pointer-events:none!important}
.tf .eff{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;max-width:460px;margin:0 auto}.tf .eff button{pointer-events:auto;touch-action:manipulation;min-height:56px;border-radius:14px;background:#06291bd9;font:800 19px/1 ${POL};display:flex;align-items:center;justify-content:center;gap:7px;padding:4px}.tf .eff button[aria-pressed=true]{background:#ffd400;color:#12301f}
.tf .quoi{position:absolute;left:0;top:0;font:800 27px/1 ${POL};text-shadow:0 2px 0 #0009,0 0 12px #000c;pointer-events:none;white-space:nowrap;will-change:transform}
.tf .msg{position:absolute;left:50%;top:27%;transform:translate(-50%,-50%) scale(.9);opacity:0;transition:.18s;text-align:center;pointer-events:none;font:800 min(13vw,66px)/.95 ${POL};text-shadow:0 3px 0 #0b3a25,0 4px 22px #000a;width:94%}.tf .msg.on{opacity:1;transform:translate(-50%,-50%)}.tf .msg small{display:block;font:700 20px/1.3 Arial,sans-serif;margin-top:8px;text-shadow:0 1px 6px #000c}
.tf .note{position:absolute;left:50%;bottom:calc(178px + env(safe-area-inset-bottom,0px));transform:translate(-50%,8px);opacity:0;transition:.15s;font:800 32px/1 ${POL};text-shadow:0 2px 0 #0009,0 0 14px #000c;pointer-events:none;white-space:nowrap}.tf .note.on{opacity:1;transform:translate(-50%,0)}
.tf .aide{position:absolute;left:50%;transform:translateX(-50%);top:calc(92px + env(safe-area-inset-top,0px));background:#fff;color:#12301f;border-radius:14px;padding:10px 14px;font-weight:700;line-height:1.3;width:max-content;max-width:min(380px,calc(100% - 28px));text-align:center;pointer-events:none}
.tf .ecr{position:absolute;z-index:1;inset:0;display:flex;padding:calc(66px + env(safe-area-inset-top,0px)) 14px calc(16px + env(safe-area-inset-bottom,0px));background:linear-gradient(#0000 18%,#041a11d9 74%);overflow:auto;touch-action:pan-y}.tf .pan{width:100%;max-width:440px;margin:auto auto 0}.tf .pan h2{font:800 46px/1 ${POL};margin:0;text-shadow:0 2px 14px #000a}.tf .pan p{margin:8px 0 14px;line-height:1.4;text-shadow:0 1px 8px #000c}
.tf .par{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#fffffff2;color:#12301f;border-radius:18px;padding:12px 16px;margin-top:9px}.tf .par>span:first-child{font-size:36px;flex:none;width:44px;text-align:center}.tf .par b{display:block;font:800 25px/1.05 ${POL}}.tf .par small{font-size:15px;line-height:1.3;color:#3e5b4b}.tf .par i{margin-left:auto;font:800 20px/1.1 ${POL};text-align:center;white-space:nowrap}
.tf .cta2{width:100%;min-height:58px;border-radius:18px;background:#ffd400;color:#12301f;font:800 25px/1 ${POL};margin-top:10px}.tf .sec2{width:100%;min-height:50px;border-radius:16px;background:#06291bcc;font-weight:700;margin-top:9px}
.tf .bil{width:100%;border-collapse:collapse;background:#fffffff2;color:#12301f;border-radius:16px;overflow:hidden}.tf .bil td{padding:10px 14px;border-bottom:1px solid #12301f22}.tf .bil td+td{text-align:right;font:800 22px/1 ${POL}}.tf .bil tr:last-child td{border:0}
.tf .voile{position:absolute;z-index:3;inset:0;background:#07301f;display:flex;align-items:center;justify-content:center;font:800 26px ${POL};transition:opacity .4s;pointer-events:none;opacity:0}.tf .voile.on{opacity:1}
@media (max-height:560px){.tf .ecr{padding-top:12px}.tf .eff{grid-template-columns:repeat(6,1fr);max-width:760px}.tf .eff button{min-height:48px;font-size:18px;gap:4px}.tf .eff svg{width:32px}.tf .note{bottom:76px}.tf .aide{top:12px;left:auto;right:68px;transform:none;max-width:calc(100% - 330px)}.tf .msg{font-size:46px;top:34%}}`;

/* ---------- sons, tous fabriqués ici (rien de grave) ---------- */
function audio(on){let c=null,m=null,buf=null,mus=null;const A={on,mu:true,
 pret(){if(!A.on&&!A.mu)return false;try{if(!c){c=new(window.AudioContext||window.webkitAudioContext)();m=c.createGain();m.gain.value=.7;m.connect(c.destination);buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(c.state!="running")c.resume();return true}catch(e){return false}},
 note(f,f2,d,v,ty="sine",q=0){if(!c||!A.on)return;const t=c.currentTime+q,o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(m);o.start(t);o.stop(t+d+.03)},
 souffle(fr,d,v,ty="bandpass",Q=1,q=0,at=.005){if(!c||!A.on)return;const t=c.currentTime+q,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=buf;s.loop=true;f.type=ty;f.frequency.value=fr;f.Q.value=Q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(m);s.start(t,Math.random());s.stop(t+d+.03)},
 frappe(k,q){const v=.5+.5*q;if(k=="tete"){A.note(620,380,.07,.3*v,"triangle");A.souffle(1500,.05,.32*v,"lowpass")}else{A.note(430,250,.09,.38*v,"triangle");A.souffle(1100,.07,.5*v,"lowpass");if(k=="retourne")A.souffle(2400,.28,.3,"bandpass",.8,0,.02)}},
 rebond(v){A.note(360,260,.06,Math.min(.22,v*.035),"triangle");A.souffle(900,.05,Math.min(.25,v*.03),"lowpass")},filet(){A.souffle(2600,.22,.25,"bandpass",.7,0,.02)},
 parfait(){A.note(1047,1047,.16,.13);A.note(1568,1568,.24,.12,"sine",.07)},
 applaudir(f=1){for(let i=0;i<46*f;i++)A.souffle(1300+Math.random()*1300,.035,.05+.06*Math.random(),"bandpass",1.4,Math.random()*Math.random()*1.7);A.souffle(1500,1.4*f,.1*f,"bandpass",.5,0,.3)},
 oh(){A.souffle(760,.7,.2,"bandpass",2.2,0,.16)},joie(n){[523,659,784,1047,1319].slice(0,n).forEach((f,i)=>A.note(f,f,.38,.17,"triangle",.1+i*.12))},
 musique(k){if(!A.mu||!A.pret())return;mus=mus||musique(c,m);mus.lancer(k)},muette(){if(mus)mus.couper()},baisse(b){if(mus)mus.baisser(b)},
 dort(){if(c&&c.state=="running")c.suspend()},fin(){if(mus)mus.fin();mus=null;if(c){c.close().catch(()=>{});c=null}}};return A}

export function ouvrir(o={}){
 const st=document.createElement("style");st.textContent=CSS;document.head.append(st);const el=document.createElement("div");el.className="tf";el.setAttribute("role","dialog");el.setAttribute("aria-label","Tennis foot");
 el.innerHTML=`<canvas class="vue"></canvas><div class="quoi" hidden></div><div class="haut"><button class="rd" data-a="pause" type="button" aria-label="Menu">✕</button><table class="sco" hidden><tbody></tbody></table><button class="rd mus" data-a="note" type="button" hidden>🎵</button></div><div class="aide" hidden></div><div class="msg" aria-live="polite"></div><div class="note"></div>
 <div class="bas off"><div class="eff" role="group" aria-label="Choix de l'effet">${Object.keys(EFFETS).map(k=>`<button type="button" data-ef="${k}" aria-pressed="${k=="droit"}">${icone(k)}${EFFETS[k].n}</button>`).join("")}</div></div><div class="ecr" hidden></div><div class="voile on">🎾 Le court arrive…</div>`;document.body.append(el);
 const $=s=>el.querySelector(s),vue=$(".vue"),bas=$(".bas"),ecr=$(".ecr"),sco=$(".sco"),msg=$(".msg"),note=$(".note"),aide=$(".aide"),voile=$(".voile"),quoi=$(".quoi"),bMus=$(".mus"),ov=document.documentElement.style.overflow;document.documentElement.style.overflow="hidden";
 const son=audio(o.son!==false);son.mu=o.musique!==false;const calme=matchMedia("(prefers-reduced-motion:reduce)").matches;
 const J={n:0,e:"menu",tv:0,tps:1,ef:"droit",vis:{x:0,z:-5.6},dep:o.dep||0,vu:o.vu||0,lobs:o.lobs||0,q:[2,1.6,1.25,1],qi:0,leger:!!o.leger,rec:0};let ren,post=null,M=null,R=null,P=[],bal=null,vC=new T.Vector3(),vL=new T.Vector3(),raz=true;
 const finir=()=>{if(J.mort)return;J.mort=true;cancelAnimationFrame(J.raf);removeEventListener("resize",taille);removeEventListener("keydown",touche);document.removeEventListener("visibilitychange",vis);clearTimeout(J.tm);clearTimeout(J.tn);if(M)M.jeter();if(ren){if(post)post.jeter();ren.dispose();ren.forceContextLoss()}son.fin();el.remove();st.remove();document.documentElement.style.overflow=ov;o.ferme&&o.ferme()};
 try{ren=new T.WebGLRenderer({canvas:vue,antialias:true,powerPreference:"high-performance"})}catch(e){voile.textContent="Ton téléphone n'arrive pas à afficher la 3D.";voile.style.pointerEvents="auto";voile.onclick=finir;return{finir}}
 ren.toneMapping=T.NeutralToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;if(!J.leger)post=finition(ren,"#ffe2a8");
 const cam=new T.PerspectiveCamera(50,1,.1,900),v3=new T.Vector3();
 function taille(){const w=el.clientWidth,h=el.clientHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,J.q[J.qi]));ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 addEventListener("resize",taille);taille();
 const dire=(t,s="",d=1500)=>{msg.innerHTML=t+(s?`<small>${s}</small>`:"");msg.classList.add("on");clearTimeout(J.tm);J.tm=setTimeout(()=>msg.classList.remove("on"),d)};
 const noter=(t,c="#fff",d=750)=>{note.textContent=t;note.style.color=c;note.classList.add("on");clearTimeout(J.tn);J.tn=setTimeout(()=>note.classList.remove("on"),d)};
 const aider=t=>{aide.hidden=!t;if(t)aide.textContent=t};
 const noteMus=()=>{bMus.setAttribute("aria-pressed",son.mu);bMus.setAttribute("aria-label",son.mu?"Couper la musique":"Remettre la musique")};noteMus();
 function reglerMus(){son.mu=!son.mu;if(son.mu&&J.e!="menu")son.musique(MATCHS[J.n].air);else if(!son.mu)son.muette();noteMus();o.surMusique&&o.surMusique(son.mu)}

 /* ---------- la scène ---------- */
 let dest,cercle,cible,chemin,chute,part,ombre;
 const plat=(g,c,op=.95,dt=false)=>new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthTest:dt,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide}));
 function monter(n){const m=MATCHS[n];if(M)M.jeter();J.n=n;M=construireCourt(ren,m.sol,{leger:J.leger,img:J.img});ren.toneMappingExposure=COURTS[m.sol].expo;if(post)post.teinte(COURTS[m.sol].halo);const sc=M.scene;
  P=[acteur(o.joueur||{},1),acteur(m.tenue,-1)];P.forEach(p=>sc.add(p.g));bal=ballon();bal.scale.setScalar(RB);sc.add(bal);
  /* le cercle qui se referme sur le ballon : le bon moment pour frapper */
  cercle=plat(new T.RingGeometry(.9,1,48),"#ffd400");cercle.renderOrder=8;cercle.visible=false;sc.add(cercle);
  cible=new T.Group();cible.add(plat(new T.RingGeometry(.44,.56,40).rotateX(-Math.PI/2),"#ffd400"),plat(new T.CircleGeometry(.12,20).rotateX(-Math.PI/2),"#ffd400"));cible.children.forEach(c=>c.renderOrder=6);cible.visible=false;sc.add(cible);
  chute=plat(new T.RingGeometry(.34,.46,36).rotateX(-Math.PI/2),"#ffffff",.8,true);chute.position.y=.02;chute.visible=false;chute.renderOrder=3;sc.add(chute);
  dest=plat(new T.RingGeometry(.2,.3,30).rotateX(-Math.PI/2),"#6fd0ff",.95,true);dest.visible=false;dest.renderOrder=4;sc.add(dest);
  chemin=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:.85,depthWrite:false,fog:false,toneMapped:false}),24);chemin.frustumCulled=false;chemin.count=0;chemin.renderOrder=5;sc.add(chemin);
  ombre=plat(new T.CircleGeometry(.17,20).rotateX(-Math.PI/2),"#000000",.4,true);ombre.position.y=.012;ombre.renderOrder=2;sc.add(ombre);
  const N=300,g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(new Float32Array(N*3).fill(-99),3));g.setAttribute("color",new T.BufferAttribute(new Float32Array(N*3),3));part=new T.Points(g,new T.PointsMaterial({size:.12,vertexColors:true}));part.frustumCulled=false;part.userData={v:Array.from({length:N},()=>[0,0,0,0,0]),i:0};sc.add(part);raz=true}
 function eclat(x,y,z,n,cols,f,g=9,vie=1.2){const Q=part.geometry.attributes.position,C=part.geometry.attributes.color,c=new T.Color(),u=part.userData;for(let i=0;i<n;i++){const k=u.i=(u.i+1)%u.v.length,a=Math.random()*TAU,q=Math.random()*f*.6;Q.setXYZ(k,x,y,z);c.set(cols[i%cols.length]);C.setXYZ(k,c.r,c.g,c.b);u.v[k]=[Math.cos(a)*q,f*(.4+Math.random()*.7),Math.sin(a)*q,vie*(.6+Math.random()*.8),g]}C.needsUpdate=true}
 function eclats(dt){const Q=part.geometry.attributes.position,u=part.userData;let m=0;for(let k=0;k<u.v.length;k++){const v=u.v[k];if(v[3]<=0)continue;m=1;v[3]-=dt;v[1]-=v[4]*dt;if(v[4]<5)v[1]=Math.max(v[1],-1.3);Q.setXYZ(k,Q.getX(k)+v[0]*dt,v[3]<=0?-99:Math.max(.02,Q.getY(k)+v[1]*dt),Q.getZ(k)+v[2]*dt)}if(m)Q.needsUpdate=true}

 /* ---------- ce qui se passe pendant le match ---------- */
 const POUSSE={gazon:["#5f9a3a","#86b04e"],terre:["#d9834f","#b9582e"],dur:["#dfe8ff","#9fb6e6"]};
 function evt(n,d){const demo=J.e=="menu",b=R.b,m=MATCHS[J.n];
  if(n=="frappe"){if(R.A[d.i].g)R.A[d.i].g.y=b.y;if(demo)return;son.frappe(d.k,d.q);if(d.i==0){if(d.serv){aider("");o.servi=1}else{
     J.vu++;if(d.k=="retourne"){J.lobs++;o.lobVu&&o.lobVu(J.lobs)}else if(J.vu==3||J.vu==1)o.frappeVue&&o.frappeVue(J.vu);aider("");
     const nom=d.k=="retourne"?"RETOURNÉ":d.k=="tete"?"TÊTE":"PIED";if(d.q>.8){son.parfait();noter(d.k=="retourne"?"RETOURNÉ PARFAIT !":nom+" PARFAIT"+(d.k=="tete"?"E !":" !"),"#ffd400",d.k=="retourne"?1300:850);eclat(b.x,b.y,b.z,d.k=="retourne"?70:34,["#ffd400","#ffffff"],3.4,6,.6)}
     else if(d.quand=="tot")noter("Trop tôt !","#ffb08a");else if(d.quand=="tard")noter("Un peu tard !","#ffb08a");else noter(d.k=="retourne"?"RETOURNÉ !":"Bien !");if(d.k=="retourne"){M.fete(1);son.applaudir(.8);eclat(b.x,b.y,b.z,60,["#ff5a1f","#ffb01f","#fff0a0"],4,3,.8)}}}
   else if(d.k=="retourne"){noter("Retourné de "+m.nom+" !","#ffd0c2",1000)}}
  else if(n=="lob"){if(!demo)dire("LOB !","",700)}
  else if(n=="rebond"){if(!demo&&d.v>1)son.rebond(d.v);if(d.reb==1&&d.v>2)eclat(b.x,.05,b.z,9,POUSSE[m.sol],1.5,9,.35)}
  else if(n=="filet"){M.toucherFilet(b.x,b.y,1);if(!demo)son.filet()}
  else if(n=="faute"){if(demo)return;dire(d.mot=="filet"?"Filet !":"Dehors !","Deuxième balle",1100);M.oooh(.5)}
  else if(n=="point"){if(demo)return;const moi=d.i==0,mot=d.mot=="filet"?"Filet !":d.mot=="dehors"?"Dehors !":moi?"Gagné !":"Raté !";score();
   let s=d.jeu?`Jeu pour ${moi?"toi":m.nom} !`:moi?"Point pour toi":`Point pour ${m.nom}`;if(!d.jeu&&R.pts[0]==3&&R.pts[1]==3)s="40 à 40 : point décisif !";dire(moi&&d.echange>7?"QUEL POINT !":mot,s,1700);J.gagnePt=d.i;
   if(moi){son.applaudir(d.echange>5?1:.7);son.joie(d.jeu?4:2);M.fete(d.jeu?1:.75)}else{son.oh();M.oooh(.7);son.applaudir(.35)}}
  else if(n=="service"){J.gagnePt=null;if(demo)return;score();if(d.i==0){J.vis={x:0,z:-5.6};aider(!o.servi||R.jeux[0]+R.jeux[1]==0&&R.pts[0]+R.pts[1]==0?"À toi de servir ! Touche le côté d'en face, là où tu veux envoyer le ballon.":"")}else aider("");const bp=[0,1].find(i=>R.jeux[i]==R.but-1&&R.pts[i]==3);if(bp!=null&&!(R.pts[0]==3&&R.pts[1]==3))dire("BALLE DE MATCH",bp==0?"pour toi !":"pour "+m.nom,1200)}
  else if(n=="fin"){if(demo)return;J.e="fini";J.fin=2.6;bas.classList.add("off");aider("");if(d.i==0){J.fete=1;son.joie(5);son.applaudir(1);dire("VICTOIRE !","",2300)}else dire("Match perdu","",2000)}}
 function score(){const m=MATCHS[J.n],[a,b]=R.pts;sco.firstElementChild.innerHTML=[["Toi",0,a],[m.nom,1,b]].map(([n,i,p])=>`<tr><td><i>${R.sert==i?"⚽":""}</i> ${n}</td><td>${R.jeux[i]}</td><td>${nomPts(p)}</td></tr>`).join("")}

 /* ---------- écrans ---------- */
 function fondu(f,k){voile.classList.add("on");J.gele=true;const at=k?imageCiel(k):Promise.resolve(J.img);setTimeout(async()=>{J.img=await Promise.race([at,new Promise(ok=>setTimeout(()=>ok(null),7000))]);if(J.mort)return;f();ren.compile(M.scene,cam);J.gele=false;J.der=0;requestAnimationFrame(()=>voile.classList.remove("on"))},420)}
 function nouvelle(demo){R=partie({niveau:demo?1:J.n,sol:MATCHS[J.n].sol,ev:(n,d)=>{if(R||n!="service")evt(n,d)}});J.bot=null;J.fete=0;J.gagnePt=null;J.tps=1}
 function menu(){J.e="menu";J.pau=false;nouvelle(true);bMus.hidden=sco.hidden=true;bas.classList.add("off");aider("");msg.classList.remove("on");ecr.hidden=false;const S=o.records||{};
  ecr.innerHTML=`<div class="pan"><h2>🎾 Tennis foot</h2><p>Du tennis sans raquette : touche ton côté pour courir, et le côté d'en face pour tirer. Choisis ton adversaire, le premier à 2 jeux gagne.</p>${MATCHS.map((p,i)=>`<button class="par" type="button" data-p="${i}"><span>${p.ico}</span><span><b>${p.nom}</b><small>${p.lieu}</small></span><i>${S[p.id]?"🏆 ":""}${p.niv}</i></button>`).join("")}</div>`}
 function lancer(n){J.n=n;son.pret();fondu(()=>{ecr.hidden=true;monter(n);J.e="jeu";J.pau=false;J.t0=J.tv;nouvelle(false);bMus.hidden=sco.hidden=false;bas.classList.remove("off");score();evt("service",{i:0});dire(MATCHS[n].lieu,"Toi contre "+MATCHS[n].nom,1900);son.musique(MATCHS[n].air);o.parti&&o.parti()},MATCHS[n].sol)}
 function resultat(){const w=R.fin==0,m=MATCHS[J.n],r=o.fin?o.fin({id:m.id,n:J.n,gagne:w,jeux:R.jeux.slice(),parfaits:R.parfaits,retournes:R.retournes,long:R.long}):{};J.e="bilan";sco.hidden=true;ecr.hidden=false;
  ecr.innerHTML=`<div class="pan"><h2>${w?"🏆 Tu as battu "+m.nom+" !":m.nom+" a gagné"}</h2><p>${w?J.n<2?"Bravo ! Essaie maintenant contre "+MATCHS[J.n+1].nom+".":"Tu es le champion du tennis foot !":"Cours jusqu'au rond, puis tire quand le cercle touche le ballon."}</p><table class="bil"><tr><td>Score</td><td>${R.jeux[0]} à ${R.jeux[1]}</td></tr><tr><td>Frappes parfaites</td><td>${R.parfaits}</td></tr><tr><td>Retournés</td><td>${R.retournes}</td></tr><tr><td>Plus long échange</td><td>${R.long} frappes</td></tr></table>${r&&r.html?`<p style="margin-top:12px">${r.html}</p>`:""}${w&&J.n<2?`<button class="cta2" type="button" data-p="${J.n+1}">Jouer contre ${MATCHS[J.n+1].nom}</button><button class="sec2" type="button" data-p="${J.n}">Rejouer</button>`:`<button class="cta2" type="button" data-p="${J.n}">Rejouer</button>`}<button class="sec2" type="button" data-a="menu">Choisir un autre adversaire</button><button class="sec2" type="button" data-a="quitter">Retour à l'appli</button></div>`;ecr.scrollTop=0}
 function pause(){if(J.e=="menu"||J.e=="bilan")return finir();if(J.e=="fini")return;if(J.pau){J.pau=false;J.der=0;son.baisse(false);ecr.hidden=true;return}J.pau=true;lever(true);son.baisse(true);ecr.hidden=false;ecr.innerHTML=`<div class="pan"><h2>Pause</h2><button class="cta2" type="button" data-a="pause">Continuer</button><button class="sec2" type="button" data-a="son">${son.on?"🔊 Sons activés":"🔇 Sons coupés"}</button><button class="sec2" type="button" data-a="menu">Changer d'adversaire</button><button class="sec2" type="button" data-a="quitter">Quitter le jeu</button><p style="font-size:14px;margin:12px 0 0;opacity:.8">Musique jouée avec les instruments de tonejs-instruments (CC BY 3.0).</p></div>`}

 /* ---------- la caméra : derrière toi, assez haut pour voir tout le court ---------- */
 const aC=new T.Vector3(),aL=new T.Vector3();
 function camera(dt){const me=R.A[0],b=R.b,po=cam.aspect<1;let k=3.4,fov=po?56:42;
  if(J.e=="menu"){const a=Math.sin(J.tv*.09)*.75;aC.set(Math.sin(a)*(po?17:15),4.6+Math.sin(J.tv*.13),Math.cos(a)*(po?17:15));aL.set(0,po?-1.9:.2,-1);if(!po)aL.x=0}
  else if(J.e=="fini"||J.e=="bilan"){const w=R.A[R.fin||0],a=J.tv*.25+(R.fin?Math.PI:0);aC.set(w.x+Math.sin(a)*5,1.9,w.z+Math.cos(a)*5);aL.set(w.x,J.e=="bilan"?.1:1,w.z);k=2.2}
  else{const mz=Math.max(me.z,L-1.2),haut=Math.max(0,b.y-2.6),recul=po?7.4:6.6;aC.set(me.x*(po?.86:.72),(po?5.0:4.1)+haut*.16,mz+recul);aL.set(me.x*(po?.62:.45)+b.x*.1,(po?.35:.75)+haut*.42,(po?-1.6:-1.2)+(mz-L-.5)*.95);
   if(J.zoom>0){aC.set(me.x+(po?2.7:2.6),1.7,me.z+(po?4.4:3.6));aL.set(me.x+.1,po?1.35:1.6,me.z-(po?.35:.9));k=7}
   if(J.tv-J.t0<1.7&&!calme){const f=clamp((J.tv-J.t0)/1.7);aC.lerp(v3.set(7,8,4),(1-f)**2)}}
  if(raz){vC.copy(aC);vL.copy(aL);raz=false}else{const m=1-Math.exp(-dt*k);vC.lerp(aC,m);vL.lerp(aL,m*1.05)}/* on remonte l'image pour bien voir (et toucher) l'arrière de ton camp au-dessus des boutons */
  {const w=el.clientWidth,h=el.clientHeight;cam.setViewOffset(w,h,0,h*(J.e=="jeu"?po?.115:.085:0),w,h)}cam.position.copy(vC);cam.lookAt(vL);if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}cam.updateMatrixWorld()}

 /* pendant le menu, les deux joueurs jouent tout seuls */
 function robot(){if(R.e=="fini")return nouvelle(true);if(R.e=="service"&&R.sert==0&&!R.A[0].g&&R.t>R.pause)R.frapper({x:Math.random()*4-2,z:-5.5},"droit");if(R.e=="jeu"&&R.b.par==1&&R.plan&&R.plan!=J.bot&&!R.arme){const p=R.plan,x=p.R||(p.H&&p.tb%1<.5?p.H:p.F);if(x&&R.t>x.t-(p.R?.17:.11)){J.bot=p;R.frapper({x:Math.random()*5-2.5,z:-4.5-Math.random()*2.5},Object.keys(EFFETS)[Math.random()*6|0])}}}

 /* ---------- une image ---------- */
 let bx=0,by=1,bz=0;
 function avance(dt){J.tv+=dt;const b=R.b,me=R.A[0],pl=R.plan,vient=R.e=="jeu"&&b.par==1&&pl&&pl.bon;
  /* le bon moment à venir : tête d'abord si le ballon rebondit haut, sinon pied ; retourné sur un lob */
  const oc=vient?R.occasion():null,but=oc&&R.t<oc.t+.12?oc:null,quel=but?but.k:"";
  /* ralenti : pendant ton retourné, et pour apprendre les premières fois */
  let tps=1;J.zoom=0;if(J.e=="jeu"&&me.g&&me.g.k=="retourne"&&!calme){const u=R.t-me.g.t;if(u>-.2&&u<.16)tps=.34;if(u>-.2&&u<.42)J.zoom=1}else if(J.e=="jeu"&&but&&but.t-R.t<.75&&(quel=="retourne"?J.lobs<2:J.vu<3))tps=.55;
  J.tps+=(tps-J.tps)*(1-Math.exp(-dt*(tps<J.tps?22:9)));const dj=dt*J.tps;if(J.e=="menu")robot();R.vise=J.doigt?J.vis:false;R.viseEf=J.ef;const n=Math.max(1,Math.ceil(dj*120));for(let i=0;i<n;i++)R.pas(dj/n);
  const lob=i=>R.e=="jeu"&&R.b.par==1-i&&R.plan&&R.plan.R&&R.plan.bon?R.plan.R.t:null;
  P.forEach((p,i)=>p.bouge(R.A[i],R.t,dj,{lob:lob(i),porte:R.e=="service"&&b.main==i&&!R.A[i].g,joie:(J.fete&&i==0||J.e!="menu"&&R.fin==1&&i==1||J.gagnePt==i&&R.e=="point"&&R.attente<1.75)?1:0,triste:J.gagnePt!=null&&J.gagnePt!=i&&R.e!="service"}));
  /* le ballon roule et tourne selon l'effet */
  {const dx=b.x-bx,dz=b.z-bz,l=Math.hypot(dx,dz);if(l>1e-4&&l<1.5){const f=b.y<=RB+.02?1:b.ef=="lifte"?1.1:b.ef=="coupe"?-.8:.35;bal.rotateOnWorldAxis(v3.set(dz/l,0,-dx/l),l/RB*f);if(b.a)bal.rotateOnWorldAxis(v3.set(0,1,0),-Math.sign(b.a)*dj*16)}bx=b.x;by=b.y;bz=b.z;bal.position.set(bx,by,bz)}
  ombre.position.x=bx;ombre.position.z=bz;{const s=1+by*.16;ombre.scale.setScalar(s);ombre.material.opacity=.42/s}
  const cl=J.e=="jeu"&&!J.pau;
  /* le cercle qui se referme */
  const re=but?but.t-(quel=="retourne"?.16:.1)-R.t:9,CO={tete:"#ffd400",pied:"#5dff9b",retourne:"#ff8a3c"};cercle.visible=cl&&!!but&&re<.85&&re>-.2;if(cercle.visible){const s=RB*1.35+1.15*Math.max(0,re/.85);cercle.position.copy(bal.position);cercle.quaternion.copy(cam.quaternion);cercle.scale.setScalar(s);cercle.material.color.set(Math.abs(re)<.075?"#ffffff":CO[quel]);cercle.material.opacity=clamp((.85-re)*5)}
  quoi.hidden=!cercle.visible;if(!quoi.hidden){quoi.textContent=quel=="retourne"?"RETOURNÉ":quel=="tete"?"TÊTE":"PIED";quoi.style.color=CO[quel];v3.copy(bal.position).project(cam);const w=el.clientWidth;quoi.style.transform=`translate(${clamp((v3.x*.5+.5)*w,70,w-70)}px,${Math.max(100,(-v3.y*.5+.5)*el.clientHeight-46)}px) translate(-50%,-100%)`}
  /* où le ballon va tomber chez toi */
  const la=vient&&!R.arme?pl.R||(but&&!but.volee?but:pl.H&&R.t<pl.H.t?pl.H:pl.F):null;chute.visible=!!(cl&&la);if(chute.visible){chute.position.x=la.x;chute.position.z=la.z+(pl.R?0:la===pl.F||quel=="pied"?.8:.25);const pres=Math.hypot(chute.position.x-me.x,chute.position.z-me.z)<1.3;chute.material.color.set(pres?"#5dff9b":pl.R?"#ff8a3c":"#ffffff");chute.scale.setScalar((pres?1.25:1.7)+.14*Math.sin(J.tv*9))}
  dest.visible=!!(cl&&R.va&&Math.hypot(R.va.x-me.x,R.va.z-me.z)>.35);if(dest.visible){dest.position.set(R.va.x,.025,R.va.z);dest.scale.setScalar(1+.9*Math.max(0,.25-(J.tv-J.va))*4)}
  /* un retourné réussi met le feu au ballon */
  if(b.super&&b.reb<2&&b.main<0&&R.t-b.t0<1.6)eclat(b.x,b.y,b.z,Math.max(2,Math.round(dj*260)),["#ff5a1f","#ffb01f","#fff0a0"],.7,-.6,.35)
  /* ta visée, avec la courbe que fera le ballon */
  const sert=R.e=="service"&&b.main==0&&!me.g,vise=!!(cl&&(J.doigt||J.clav)&&(sert||vient&&!R.arme));cible.visible=vise;chemin.count=0;if(vise){cible.position.set(J.vis.x,.03,J.vis.z);const p=sert?{x:me.x,y:.82,z:me.z-.8}:but||pl.R||pl.H||pl.F;if(p){const L_=R.chemin(p,J.vis,sert&&J.ef=="lob"?"droit":J.ef),m=new T.Matrix4();L_.forEach((q,i)=>{const s=.035+.0042*v3.set(...q).distanceTo(cam.position);chemin.setMatrixAt(i,m.makeScale(s,s,s).setPosition(...q))});chemin.count=L_.length-1;chemin.instanceMatrix.needsUpdate=true}}
  /* les conseils des premières parties */
  if(cl&&vient&&!R.arme){if(pl.R&&J.lobs<2)aider("C'est un lob ! Cours sous le ballon, puis touche le côté d'en face pour faire un retourné.");else if(!pl.R&&(J.dep<3||J.vu<3))aider(J.dep<3&&!(but&&but.t-R.t<.6&&but.d!=null)&&Math.hypot(chute.position.x-me.x,chute.position.z-me.z)>1.3?"Touche ton côté du court pour courir jusqu'au rond.":"Quand le cercle touche le ballon, touche le côté d'en face, là où tu veux tirer !");else aider("")}
  if(J.e=="fini"){J.fin-=dt;if(J.fete&&Math.random()<dt*5){const w=R.A[0];eclat(w.x+(Math.random()-.5)*4,3.4,w.z+(Math.random()-.5)*4,26,["#ffd400","#e0262f","#ffffff","#2a7de0","#43c463"],3,3,2)}if(J.fin<=0)resultat()}
  eclats(dj);M.vie(dt,J.tv,bal.position)}
 function image(dt){camera(dt);M.vue(cam);if(post&&!J.leger)post.rendre(M.scene,cam,M.soleil);else ren.render(M.scene,cam)}
 function boucle(ts){if(J.mort)return;J.raf=requestAnimationFrame(boucle);if(J.gele||!M||document.hidden||o.arret)return;const br=(ts-(J.der||ts-16))/1000;J.der=ts;const dt=clamp(br,.001,.05);if(J.pau)return;avance(dt);image(dt);
  /* si le téléphone rame, on baisse doucement la finesse de l'image */
  if(br<.2){J.fm=(J.fm||.016)*.96+br*.04;J.fn=(J.fn||0)+1;if(J.fn>90&&J.fm>.0385){J.fn=0;if(J.qi<J.q.length-1&&J.q[J.qi+1]<(devicePixelRatio||1)+.6){J.qi++;taille()}else if(!J.leger){J.leger=true;o.lent&&o.lent()}}}}

 /* ---------- doigts, souris, clavier ---------- */
 const frappe=()=>{if(J.e!="jeu"||J.pau)return;const r=R.frapper(J.vis,J.ef);if(r=="tard")noter("Trop tard !","#ffb08a");else if(r=="loin")noter("Trop loin, cours !","#ffb08a");return r};
 /* toucher ton côté du court = courir là ; toucher le côté d'en face = envoyer le ballon là (au moment où on lâche) */
 const dir=new T.Vector3();
 const lieu=e=>{const q=vue.getBoundingClientRect();dir.set((e.clientX-q.left)/q.width*2-1,1-(e.clientY-q.top)/q.height*2,.5).unproject(cam).sub(cam.position).normalize();const k=dir.y<-.02?-cam.position.y/dir.y:60;return{x:cam.position.x+dir.x*k,z:cam.position.z+dir.z*k}};
 const viser=l=>{J.vis={x:clamp(l.x,-W+.35,W-.35),z:clamp(l.z,-L+.45,-2.1)}},courir=l=>{R.aller(l.x,l.z);J.va=J.tv};
 vue.addEventListener("pointerdown",e=>{if(J.e!="jeu"||J.pau)return;const l=lieu(e);son.pret();vue.setPointerCapture&&vue.setPointerCapture(e.pointerId);if(l.z>0){J.pied=e.pointerId;courir(l);if(J.dep<4){J.dep++;o.depVu&&o.depVu(J.dep)}}else if(!J.doigt){J.doigt={id:e.pointerId};viser(l)}});
 vue.addEventListener("pointermove",e=>{if(J.e!="jeu"||J.pau)return;if(J.doigt&&e.pointerId==J.doigt.id)viser(lieu(e));else if(e.pointerId==J.pied&&e.buttons){const l=lieu(e);l.z=Math.max(.9,l.z);courir(l)}});
 const lever=non=>{const d=J.doigt;J.doigt=null;J.pied=null;if(d&&!non)frappe()};
 vue.addEventListener("pointerup",e=>{if(J.doigt&&e.pointerId==J.doigt.id)lever();else if(e.pointerId==J.pied)J.pied=null});vue.addEventListener("pointercancel",e=>{if(J.doigt&&e.pointerId==J.doigt.id)lever(true);else if(e.pointerId==J.pied)J.pied=null});
 const effet=k=>{J.ef=k;el.querySelectorAll("[data-ef]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.ef==k))};
 /* l'effet se choisit dès que le doigt se pose, même pendant que l'autre doigt vise */
 bas.addEventListener("pointerdown",e=>{const b=e.target.closest("[data-ef]");if(b){son.pret();effet(b.dataset.ef)}});
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.ef)return effet(b.dataset.ef);if(b.dataset.p!=null)return lancer(+b.dataset.p);const a=b.dataset.a;
  if(a=="pause")pause();else if(a=="quitter")finir();else if(a=="son"){son.on=!son.on;if(son.on)son.pret();o.surSon&&o.surSon(son.on);b.textContent=son.on?"🔊 Sons activés":"🔇 Sons coupés"}else if(a=="note"){reglerMus();b.blur()}else if(a=="menu"){son.muette();fondu(()=>{monter(0);menu()},"gazon")}});
 function touche(e){if(e.key=="Escape"){e.preventDefault();return pause()}if(J.e!="jeu"||J.pau)return;const d={ArrowLeft:[-.9,0],ArrowRight:[.9,0],ArrowUp:[0,-.9],ArrowDown:[0,.9]}[e.key];if(d){e.preventDefault();J.clav=true;J.vis={x:clamp(J.vis.x+d[0],-W+.35,W-.35),z:clamp(J.vis.z+d[1],-L+.45,-2.1)}}else if((e.key==" "||e.key=="Enter")&&!e.repeat&&!e.target.closest?.("button")){e.preventDefault();son.pret();frappe()}else if(+e.key>=1&&+e.key<=6)effet(Object.keys(EFFETS)[+e.key-1])}
 function vis(){if(document.hidden){son.dort();lever(true);if(J.e=="jeu"&&!J.pau)pause()}else{J.der=0;if(J.e!="menu")son.pret()}}
 addEventListener("keydown",touche);document.addEventListener("visibilitychange",vis);
 imageCiel("gazon").then(i=>{if(J.mort)return;J.img=i;monter(0);menu();ren.compile(M.scene,cam);voile.classList.remove("on");J.raf=requestAnimationFrame(boucle)});
 return{finir,J,test:{R:()=>R,M:()=>M,ren,cam,avance,image,lancer,menu,effet,frappe,resultat,pause,P:()=>P}}}
