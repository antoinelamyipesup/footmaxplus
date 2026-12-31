/* Duel au gardien : le jeu (déroulement, images, sons, boutons). S'ouvre en plein écran par-dessus l'appli avec ouvrir({…}).
   gestes.js = règles et réglages, corps.js = poses, objets.js = accessoires, stade.js = décor. On attaque vers −z, le but est en z = 0. */
import * as T from "../golf/three.min.js";
import{TEMPS}from"../golf/monde.js?v=5";
import{ballon}from"../golf/betes.js?v=3";
import{joueur}from"../golf/joueur.js?v=3";
import{finition}from"../golf/post.js?v=2";
import{FETE,REGARD}from"../kart/public.js?v=9";
import{stade,ciel}from"./stade.js?v=1";
import{A,G,applique,suite,mele,course,gants,clamp,lerp,dx}from"./corps.js?v=1";
import{banane,plume,disco,soucoupe,bonnet,etoiles,trainee}from"./objets.js?v=1";
import{GESTES,DROLES,POSTURES,GARDIENS,PAR_GARDIEN,BALLONS,dur,qualite,cercleT,marge,margeDrole,plongeon,posture,delai}from"./gestes.js?v=1";
const R=.125,TAU=Math.PI*2,PZ=13.5,KZ=10.4,CO=-1,pick=L=>L[Math.random()*L.length|0],BC='"Barlow Condensed","Arial Narrow",Arial,sans-serif';
const bosse=(x,l)=>Math.exp(-((x/l)**2));

const CSS=`.dg{position:fixed;inset:0;z-index:50;background:#0b2a1c;color:#fff;font-family:Arial,Helvetica,sans-serif;font-size:17px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow:hidden}
.dg *{box-sizing:border-box}.dg [hidden]{display:none!important}.dg canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.dg button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.dg button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.dg h2{font:800 46px/1 ${BC};margin:0;text-shadow:0 2px 14px #000a}
.dg .haut{position:absolute;z-index:2;left:0;right:0;top:0;padding:calc(10px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) 0 calc(12px + env(safe-area-inset-left,0px));display:flex;gap:10px;align-items:center;pointer-events:none}
.dg .rd{width:48px;height:48px;border-radius:50%;background:#06291bcc;font-size:22px;flex:none;pointer-events:auto}
.dg .sc{background:#06291bcc;border-radius:14px;padding:6px 14px;font:800 30px/1.1 ${BC};white-space:nowrap}.dg .vies{margin-left:auto;background:#06291bcc;border-radius:14px;padding:8px 12px;font-size:22px;letter-spacing:2px;white-space:nowrap}.dg .vies i{opacity:.22;font-style:normal}
.dg .msg{position:absolute;left:50%;top:21%;width:94%;transform:translate(-50%,-50%) scale(.8);opacity:0;transition:.18s;text-align:center;pointer-events:none;font:800 min(15vw,78px)/.95 ${BC};text-shadow:0 3px 0 #0b3a25,0 4px 22px #000a}.dg .msg.on{opacity:1;transform:translate(-50%,-50%)}.dg .msg small{display:block;font:700 20px/1.3 Arial,sans-serif;margin-top:8px;text-shadow:0 1px 6px #000c}
.dg .bul{position:absolute;left:0;top:0;background:#fff;color:#12301f;border-radius:18px;padding:9px 14px;font-weight:700;font-size:18px;line-height:1.2;max-width:230px;text-align:center;pointer-events:none;will-change:transform}.dg .bul:after{content:"";position:absolute;left:50%;top:100%;margin-left:-9px;border:9px solid #0000;border-top:12px solid #fff;border-bottom:0}
.dg .bas{position:absolute;left:0;right:0;bottom:0;padding:44px 14px calc(16px + env(safe-area-inset-bottom,0px));background:linear-gradient(#0000,#041a11cc 34%);display:flex;flex-direction:column;align-items:center;gap:10px}.dg .bas>*{width:100%;max-width:460px}
.dg .q{font:800 32px/1.02 ${BC};text-align:center;text-shadow:0 2px 10px #000c}.dg .ind{text-align:center;font-weight:700;line-height:1.3;text-shadow:0 1px 6px #000c}.dg .ind b{color:#ffd400}
.dg .tps{height:10px;border-radius:5px;background:#fff4;overflow:hidden}.dg .tps i{display:block;height:100%;background:#ffd400;transform-origin:0 0}
.dg .g2{display:grid;grid-template-columns:1fr 1fr;gap:9px}.dg .bt{min-height:62px;border-radius:17px;background:#fffffff5;color:#12301f;font:800 23px/1 ${BC};display:flex;align-items:center;justify-content:center;gap:9px;padding:6px 8px;text-align:left}.dg .bt span{font-size:29px;line-height:1}.dg .bt:active{transform:scale(.96)}.dg .bt.lg{grid-column:1/-1}
.dg .g2.gd .bt{min-height:112px;flex-direction:column;font-size:26px;text-align:center}.dg .g2.gd .bt span{font-size:46px}.dg .bt.j{background:#ffd400}.dg .bt.r{background:#ff8fc2}
.dg .ret{min-height:44px;font-weight:700;text-shadow:0 1px 6px #000c}
.dg .cer{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}.dg .cer i{position:absolute;border-radius:50%;left:0;top:0;transform:translate(-50%,-50%)}.dg .cer .ci{width:74px;height:74px;border:5px dashed #fff;box-shadow:0 0 0 3px #0006}.dg .cer .an{border:8px solid #fff;width:74px;height:74px;box-shadow:0 0 0 3px #0006,inset 0 0 0 3px #0006}.dg .cer.ok i{border-color:#4dff88}.dg .cer b{position:absolute;top:52px;left:0;transform:translateX(-50%);font:800 40px/1 ${BC};color:#4dff88;text-shadow:0 0 5px #000,0 2px 6px #000;white-space:nowrap}
.dg .ecr{position:absolute;z-index:3;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:calc(66px + env(safe-area-inset-top,0px)) 16px calc(18px + env(safe-area-inset-bottom,0px));background:linear-gradient(#0000 25%,#041a11e0 72%);overflow:auto;touch-action:pan-y}.dg .pan{width:100%;max-width:440px;margin:auto 0 0}.dg .pan p{margin:9px 0 12px;line-height:1.42;text-shadow:0 1px 8px #000c}.dg .nb{font:800 104px/.95 ${BC};color:#ffd400;text-shadow:0 3px 16px #000a}.dg .nb small{font-size:36px;color:#fff;margin-left:10px}
.dg .cta2{width:100%;min-height:60px;border-radius:18px;background:#ffd400;color:#12301f;font:800 27px/1 ${BC};margin-top:6px}.dg .sec2{width:100%;min-height:50px;border-radius:16px;background:#06291bcc;font-weight:700;margin-top:9px}
.dg .voile{position:absolute;z-index:4;inset:0;background:#07301f;display:flex;align-items:center;justify-content:center;font:800 28px ${BC};transition:opacity .4s;pointer-events:none;opacity:0}.dg .voile.on{opacity:1}
@media (max-height:560px){.dg .ind{background:#06291bcc;border-radius:12px;padding:5px 10px}.dg .bas{left:auto;width:min(440px,54%);padding:10px calc(14px + env(safe-area-inset-right,0px)) 12px 10px;gap:7px;background:none}.dg .bt{min-height:52px}.dg .g2.gd .bt{min-height:92px}.dg .q{font-size:26px}.dg .ecr{padding-top:12px}.dg .msg{font-size:56px}}`;

/* ---------- sons doux : souffle de la foule, clochettes de marimba, frappe du ballon ---------- */
function audio(on){let c=null,m=null,buf=null;const S={on,
 pret(){if(!S.on)return false;try{if(!c){c=new(window.AudioContext||window.webkitAudioContext)();m=c.createGain();m.gain.value=.7;m.connect(c.destination);buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(c.state!="running")c.resume();return true}catch(e){return false}},
 note(f,d=.4,v=.18,q=0,f2=f){if(!c||!S.on)return;const t=c.currentTime+q,o=c.createOscillator(),g=c.createGain();o.type="triangle";o.frequency.setValueAtTime(f,t);if(f2!=f)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(m);o.start(t);o.stop(t+d+.03)},
 souffle(fr,d,v,q=0,at=.005,Q=.7){if(!c||!S.on)return;const t=c.currentTime+q,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=buf;s.loop=true;f.type="bandpass";f.frequency.value=fr;f.Q.value=Q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(m);s.start(t,Math.random());s.stop(t+d+.03)},
 air(L,p=.12,v=.17,q=0){L.forEach((f,i)=>f&&S.note(f,.42,v,q+i*p))},
 clic(){S.note(784,.14,.12)},touche(){S.souffle(1100,.07,.5);S.note(330,.09,.16,0,250)},tir(){S.souffle(900,.12,.9);S.note(300,.14,.3,0,240)},
 but(){S.souffle(950,2.8,.42,.05,.22,.5);S.souffle(1900,2.1,.2,.1,.3,.5);S.air([523,659,784,1047,1319],.1,.2,.12)},ooh(){S.souffle(620,1.3,.36,0,.25,1.1);S.air([440,392,349],.17,.14,.1)},
 filet(){S.souffle(3200,.3,.24)},dort(){if(c&&c.state=="running")c.suspend()},fin(){if(c){c.close().catch(()=>{});c=null}}};return S}

export function ouvrir(o={}){
 const st=document.createElement("style");st.textContent=CSS;document.head.append(st);const el=document.createElement("div");el.className="dg";el.setAttribute("role","dialog");el.setAttribute("aria-label","Duel au gardien");
 el.innerHTML=`<canvas></canvas><div class="bul" data-b="j" hidden></div><div class="bul" data-b="g" hidden></div><div class="cer" hidden><i class="ci"></i><i class="an"></i><b hidden>TOUCHE !</b></div><div class="msg" aria-live="polite"></div><div class="haut"><button class="rd" data-a="pause" type="button" aria-label="Menu">✕</button><div class="sc" hidden></div><div class="vies" hidden></div></div><div class="bas" hidden></div><div class="ecr" hidden></div><div class="voile on">🧤 Le gardien enfile ses gants…</div>`;document.body.append(el);
 const $=s=>el.querySelector(s),vue=$("canvas"),bas=$(".bas"),ecr=$(".ecr"),msg=$(".msg"),cer=$(".cer"),an=$(".cer .an"),voile=$(".voile"),ov=document.documentElement.style.overflow;document.documentElement.style.overflow="hidden";
 const son=audio(o.son!==false),J={e:"menu",t:0,tv:0,n:0,vies:BALLONS,hist:[],faits:{},q:[2,1.6,1.25,1],qi:0,leger:!!o.leger,ap:[]};let ren,M=null,bal=null,moi=null,kp=null,post=null,part=null,xDisco=null;
 const finir=()=>{if(J.mort)return;J.mort=true;cancelAnimationFrame(J.raf);removeEventListener("resize",taille);removeEventListener("keydown",touche);document.removeEventListener("visibilitychange",vis);clearTimeout(J.tm);FETE.value.set(0,0);if(M)M.jeter();if(post)post.jeter();if(ren){ren.dispose();ren.forceContextLoss()}son.fin();el.remove();st.remove();document.documentElement.style.overflow=ov;o.ferme&&o.ferme()};
 try{ren=new T.WebGLRenderer({canvas:vue,antialias:true,powerPreference:"high-performance"})}catch(e){voile.textContent="Ton téléphone n'arrive pas à afficher la 3D.";voile.style.pointerEvents="auto";voile.onclick=finir;return{finir}}
 ren.toneMapping=T.NeutralToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;if(!J.leger)post=finition(ren,"#ffe2a8");
 const cam=new T.PerspectiveCamera(60,1,.1,400),vC=new T.Vector3(0,3,20),vL=new T.Vector3(0,1,10),aC=new T.Vector3(),aL=new T.Vector3(),v3=new T.Vector3(),v4=new T.Vector3();
 function taille(){const w=el.clientWidth,h=el.clientHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,J.q[J.qi]));ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?60:46;J.k=w<h?1.5:1.05;cam.updateProjectionMatrix()}addEventListener("resize",taille);taille();
 const dire=(t,s="",d=1500)=>{msg.innerHTML=t+(s?`<small>${s}</small>`:"");msg.classList.add("on");clearTimeout(J.tm);J.tm=setTimeout(()=>msg.classList.remove("on"),d)};
 const bul={j:$('[data-b="j"]'),g:$('[data-b="g"]')},parle=(q,t,d=1.6)=>{bul[q].textContent=t;bul[q].hidden=!t;J["b"+q]=J.tv+d;if(t)bul[q=="j"?"g":"j"].hidden=true};
 const plus=(d,f)=>J.ap.push([J.tv+d,f]);
 const hud=()=>{$(".sc").hidden=$(".vies").hidden=J.e=="menu"||J.e=="fin";$(".sc").textContent=`${J.n} but${J.n>1?"s":""}`;$(".vies").innerHTML=[0,1,2].map(i=>i<J.vies?"⚽":"<i>⚽</i>").join("");$(".vies").setAttribute("aria-label",J.vies+" ballons")};

 /* ---- les personnages : p = position, ry = direction, rx/rz = couché, y = hauteur ---- */
 const perso=g=>({g,x:0,y:0,z:0,ry:0,rx:0,rz:0,ph:0,pose:A.pose});
 const pose=(p)=>{applique(p.g,p.pose);p.g.rotation.order="YXZ";p.g.rotation.set(p.rx,p.ry,p.rz);p.g.position.set(p.x,p.y+Math.max(Math.abs(Math.sin(p.rx)),Math.abs(Math.sin(p.rz)))*.13,p.z)};
 const mainDe=(p,i,O)=>p.g.userData.os.bras[i][1].localToWorld(O.set(0,-.36,.0)),teteDe=(p,O)=>p.g.userData.os.tete.localToWorld(O.set(0,0,0));
 const KP={};function gardien(i){i%=GARDIENS.length;if(!KP[i]){const q=GARDIENS[i],g=joueur({peau:q.pe,maillot:q.ma,short:q.sh,cheveux:q.ch,coupe:q.co,num:1,nom:q.nom.toUpperCase(),casquette:false,uni:true,encre:q.ma=="#f0f0ea"||q.ma=="#a6e02a"?"#12301f":"#fff"});g.scale.setScalar(q.t);gants(g,q.ma=="#f0f0ea"?"#ffb800":q.ma);M.scene.add(g);KP[i]=perso(g)}for(const k in KP)KP[k].g.visible=k==i;kp=KP[i];kp.i=i;return kp}

 /* ---- confettis ---- */
 const eclat=(x,y,z,n,cols,f,g=3.4)=>{const P=part.geometry.attributes.position,C=part.geometry.attributes.color,c=new T.Color(),u=part.userData;for(let i=0;i<n;i++){const k=u.i=(u.i+1)%u.v.length,a=Math.random()*TAU,q=Math.random()*f*.6;P.setXYZ(k,x,y,z);c.set(cols[i%cols.length]);C.setXYZ(k,c.r,c.g,c.b);u.v[k]=[Math.cos(a)*q,f*(.45+Math.random()*.65),Math.sin(a)*q,1.6+Math.random()*1.6,g]}C.needsUpdate=true};
 const eclats=dt=>{const P=part.geometry.attributes.position,u=part.userData;let m=0;for(let k=0;k<u.v.length;k++){const v=u.v[k];if(v[3]<=0)continue;m=1;v[3]-=dt;v[1]=Math.max(v[1]-v[4]*dt,v[4]<5?-1.4:-20);v[0]*=1-dt;v[2]*=1-dt;P.setXYZ(k,P.getX(k)+v[0]*dt,v[3]<=0?-99:Math.max(.02,P.getY(k)+v[1]*dt),P.getZ(k)+v[2]*dt)}if(m)P.needsUpdate=true};

 /* ---- accessoires, ajoutés à l'image seulement quand ils servent ---- */
 const X={},acc=(k,f)=>{if(!X[k]){X[k]=f();M.scene.add(X[k])}X[k].visible=true;return X[k]},cache=()=>{for(const k in X)X[k].visible=false;if(xDisco)xDisco.g.visible=xDisco.sp.visible=xDisco.ra.visible=false;if(J.tr){M.scene.remove(J.tr.g);J.tr.g.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});J.tr=null}if(J.bon){J.bon.removeFromParent();J.bon=null}};
 const trace=(f,c,w,p)=>{J.tr=trainee(f,c,w,p);J.tr.avance(0);M.scene.add(J.tr.g)};
 const roule=(x,y,z)=>{v3.set(x-bal.position.x,0,z-bal.position.z);const l=v3.length();if(l>1e-4&&l<2)bal.rotateOnWorldAxis(v4.set(v3.z/l,0,-v3.x/l),l/R*(y>R+.02?.4:1));bal.position.set(x,y,z)};
 /* fait courir un personnage jusqu'à (x, z) : foulée et direction calculées avec le chemin parcouru */
 const cours=(p,x,z,dt,k=1)=>{const a=x-p.x,b=z-p.z,l=Math.hypot(a,b);p.x=x;p.z=z;p.ph+=l*2.5;const v=dt>0?l/dt:0;if(v>.4){const c=Math.atan2(a,b);p.ry+=Math.atan2(Math.sin(c-p.ry),Math.cos(c-p.ry))*Math.min(1,dt*12)}return course(p.ph,clamp(v/6)*k)};

 /* ================= le déroulement ================= */
 function menu(){J.e="menu";J.t=0;bas.hidden=true;hud();cache();gardien(0);ecr.hidden=false;ecr.innerHTML=`<div class="pan"><h2>🧤 Duel au gardien</h2><p>Tu es seul face au gardien ! Choisis : lui faire un truc drôle, ou le faire danser avec tes gestes. Regarde bien comment il se place, puis touche l'écran quand le cercle devient vert.</p>${o.record?`<p>Ton record : <b>${o.record} but${o.record>1?"s":""}</b></p>`:""}<button class="cta2" type="button" data-a="jouer">Jouer</button></div>`}
 function jouer(){son.pret();son.clic();Object.assign(J,{n:0,vies:BALLONS,hist:[],faits:{},rec:o.record||0,bat:false,post:null,ap:[]});ecr.hidden=true;approche(true)}
 /* les deux courent l'un vers l'autre */
 function approche(neuf){cache();J.e="approche";J.t=0;J.net=true;bas.hidden=cer.hidden=true;parle("j","");parle("g","");msg.classList.remove("on");M.filet.k.value=0;const i=Math.floor(J.n/PAR_GARDIEN);neuf=neuf||i!=J.ig;J.ig=i;gardien(i);J.post=posture(J.n,Math.random,J.post);J.cote=Math.random()<.5?-1:1;J.va=J.n>=6&&Math.random()<.3;
  Object.assign(moi,{x:0,z:24,y:0,ry:Math.PI,rx:0,rz:0,ph:0});Object.assign(kp,{x:0,z:3,y:0,ry:0,rx:0,rz:0,ph:0});bal.visible=true;bal.position.set(0,R,23.4);const q=GARDIENS[kp.i];M.ecran(`${J.n} but${J.n>1?"s":""}`,q.nom+" "+q.sur);if(neuf)dire(q.nom+" "+q.sur,J.n?"Nouveau gardien !":"C'est ton premier gardien",1700);hud()}
 const poseK=()=>J.post=="penche"?(J.cote<0?G.pencheG:G.pencheD):G[J.post];
 /* 1re question : drôle ou danse ? */
 function choix(){msg.classList.remove("on");J.e="choix";J.t=0;J.del=delai(J.n);J.pan=0;panneau()}
 function panneau(){const p=J.pan,P_=POSTURES[J.post],aide=(o.vu||0)<2&&J.n<4||J.n<2;bas.hidden=false;const bt=(k,q,c="")=>`<button class="bt ${c}" type="button" data-g="${k}"><span>${q.i}</span>${q.n}</button>`;
  bas.innerHTML=(p==0?`<div class="q">Que fais-tu au gardien ?</div>`:p==1?`<div class="ind"><b>${P_.t}</b>${aide?" "+P_.a:""}</div>`:"")+`<div class="tps"${J.del?"":" hidden"}><i></i></div>`+(p==0?`<div class="g2 gd"><button class="bt r" type="button" data-p="2"><span>😂</span>Un truc drôle</button><button class="bt j" type="button" data-p="1"><span>🕺</span>Le faire danser</button></div>`:p==1?`<div class="g2">${["arc","som","vir","pont"].map(k=>bt(k,GESTES[k])).join("")}${bt("tir",GESTES.tir,"lg j")}</div>`:`<div class="g2">${["ban","cha","ovni","dis"].map(k=>bt(k,DROLES[k])).join("")}${bt("dod",DROLES.dod,"lg r")}</div>`)+(p?`<button class="ret" type="button" data-p="0">‹ Changer d'idée</button>`:"");J.barre=$(".tps i")}
 /* le geste est choisi : on vise (frappe) ou on attend le bon moment (cercle) */
 function choisir(g){if(J.e!="choix")return;son.clic();J.g=g;bas.hidden=true;J.drole=!!DROLES[g];J.deja=J.hist.filter(x=>x==g).length;J.ql=J.drole?1:qualite(g,J.post,J.hist);J.t=0;if(!J.drole&&J.hist.slice(-2).includes(g))parle("g","Celui-là, je le connais !",1.5);
  if(g=="tir"){J.e="viser";dire("Touche le but !",J.post=="penche"?"Vise le côté qu'il laisse libre":"Là où le gardien n'est pas",2600);return}
  J.e="cercle";J.T=cercleT(J.n);J.m=J.drole?margeDrole(J.deja,J.n):marge(J.ql,J.n);cer.hidden=false;cer.classList.remove("ok")}
 function taper(){if(J.e!="cercle"||J.t<.12)return;const d=J.t-J.T;cer.hidden=true;resultat(Math.abs(d)<=J.m,d<0?"Trop tôt !":"Trop tard !")}
 function resultat(ok,pq){J.hist.push(J.g);J.ok=ok;J.pq=pq;J.e="action";J.t=0;J.fait={};J.s=ok?(J.drole?DR[J.g]:GE[J.g])():echec();if(ok&&J.s.d)J.s.d()}
 function tirer(X,Y){if(J.e!="viser")return;msg.classList.remove("on");J.hist.push("tir");const q=J.ql,er=.12+.2*dur(J.n),x=X+(Math.random()*2-1)*er,y=Math.max(.2,Y+(Math.random()*2-1)*er*.5),r=plongeon(x,y,kp.x,q,J.n,J.post=="penche"?J.cote:0);J.e="action";J.t=0;J.fait={};J.ok=r.r=="but";J.pq=r.r=="dehors"?"À côté !":r.r=="poteau"?"Poteau !":"Arrêté !";J.s=GE.tir(x,y,r)}

 const une=(k,t,f)=>{if(J.t>=t&&!J.fait[k]){J.fait[k]=1;f()}};
 function but(){J.n++;const s=J.drole?DROLES[J.g]:GESTES[J.g];J.faits[J.g]=(J.faits[J.g]||0)+1;son.filet();son.but();J.fete=1;o.but&&o.but({g:J.g,drole:J.drole});M.ecran("BUUUT !",`${J.n} but${J.n>1?"s":""}`,"#d9252d");hud();let p="";if(J.rec&&J.n>J.rec&&!J.bat){J.bat=true;p="Nouveau record !"}else if(J.n%10==0&&J.vies<BALLONS){J.vies++;p="Un ballon de plus !";hud()}dire("BUUUT !",p||s.cri,1900);eclat(bal.position.x,1.4,1,170,["#ffd400","#e0262f","#ffffff","#2a7de0","#43c463"],6.5)}
 function rate(){J.vies--;hud();son.ooh();J.ooh=1;dire(J.pq,J.vies?`Encore ${J.vies} ballon${J.vies>1?"s":""}`:"C'était ton dernier ballon",1800);M.ecran(J.pq)}
 function suivant(){if(J.vies<=0)return bilan();approche()}
 function bilan(){J.e="fin";J.t=0;parle("j","");parle("g","");msg.classList.remove("on");hud();const L=Object.keys(J.faits).map(k=>`${(DROLES[k]||GESTES[k]).i} ${J.faits[k]}`),r=o.fin?o.fin({score:J.n,faits:J.faits}):{};if(J.n>(o.record||0))o.record=J.n;ecr.hidden=false;
  ecr.innerHTML=`<div class="pan"><h2>${r&&r.record?"🏆 Nouveau record !":J.n>=10?"👏 Quel dribbleur !":J.n>=4?"👏 Bien joué !":"Fin du duel !"}</h2><div class="nb">${J.n}<small>but${J.n>1?"s":""}</small></div>${L.length?`<p style="font-size:21px">${L.join(" &nbsp; ")}</p>`:""}<p>${r&&r.record?"":`Ton record : <b>${o.record||0}</b>. `}${r&&r.html||""}</p><button class="cta2" type="button" data-a="jouer">Rejouer</button><button class="sec2" type="button" data-a="quitter">Retour aux jeux</button></div>`;ecr.scrollTop=0}

 /* ================= les scènes =================
    Chaque scène : S = moment du tir dans le but vide, f(t, dt) = tout bouger, L = ralenti [début, fin]. */
 const but0=()=>[(Math.random()<.5?-1:1)*(1.4+Math.random()*1.7),.35+Math.random()*1.5];
 /* l'attaquant contourne le gardien, arrive au ballon à z = 5.6 au moment S, tire, puis fait la fête */
 function passe(t,dt,t0,S,q){const z1=5.55,k=clamp((t-t0)/(S-t0)),z=lerp(PZ,z1,k*k*.35+k*.65),x=CO*1.2*bosse(z-KZ,1.7)+(q.fx||0)*dx((KZ-z)/4);
  if(t<S){moi.pose=cours(moi,x,z,dt);return}const u=t-S;if(u<.75){moi.x+=Math.sin(moi.ry)*dt*.9;moi.z+=Math.cos(moi.ry)*dt*.9;moi.pose=suite(u,[[0,A.arme],[.13,A.frappe],[.4,A.frappe],[.75,A.joie]])}
  else{const v=u-.75;if(q.fun)moi.pose=mele(A.joie,A.danse(t*9),dx(v*3));else if(v<.75){moi.pose=A.glisse;moi.z=lerp(moi.z,3.4,dt*4);moi.rx=0}else moi.pose=mele(A.glisse,A.joie,dx((v-.75)*3));const c=q.vers;moi.ry+=Math.atan2(Math.sin(c-moi.ry),Math.cos(c-moi.ry))*Math.min(1,dt*7)}}
 function dansLeBut(t,S,b0,c){const u=(t-S-.12)/.34;if(u<0)return false;une("tir",S+.12,()=>{son.tir();J.b0=bal.position.clone()});const B=J.b0;if(u<1.12){const k=Math.min(1.12,u);roule(lerp(B.x,c[0],k),lerp(B.y,c[1],Math.min(1,k))+.35*Math.sin(Math.PI*Math.min(1,k)),lerp(B.z,0,k))}
  else{une("but",S+.5,()=>{M.filet.b.value.set(c[0],c[1],-1.9);but()});const w=t-S-.12-.38,d=Math.exp(-w*3.2)*(1-Math.exp(-w*16));M.filet.k.value=d*1.5;const y=Math.max(R,c[1]-Math.max(0,w-.12)**2*4.9);roule(c[0]*(1),y,-1.45-.5*d)}return true}
 /* le gardien est tout étourdi : il tourne sur lui-même puis tombe sur les fesses, des étoiles autour de la tête */
 const etourdi=(t,t0,de)=>{const u=t-t0;if(u<0)return;const k=dx(u/1.1);kp.ry=TAU*1.25*k*(1-0)-.0;kp.y=u>.85?.22*Math.max(0,Math.sin((u-.85)/.35*Math.PI))*(u<1.2):0;kp.pose=suite(u,[[0,de],[.3,G.ecarte],[.85,G.ecarte],[1.2,G.assis]]);if(u>1.2){const e=acc("eto",etoiles);teteDe(kp,v3);e.position.set(v3.x,v3.y+.26,v3.z);e.userData.maj(t);kp.pose=mele(G.assis,G.assis,0).slice();kp.pose[21]=.2*Math.sin(t*3)}};
 const pied=(q,t,a,b)=>suite(t,[[0,A.pose],[a,q],[b,q],[b+.25,A.pose]]);
 function dribble(m){/* m : S = tir, e = le ballon arrive au sol derrière, b(t) = ballon, g(t) = gardien, a(t) = geste, t0 = départ de la course */
  const c=but0(),q={vers:Math.PI-.2};return{S:m.S,L:m.L,cam:m.cam,d:m.d,f(t,dt){if(t<m.t0)moi.pose=m.a(t);passe(t,dt,m.t0,m.S,q);if(t<m.t0){moi.pose=m.a(t)}m.g(t,dt);if(!dansLeBut(t,m.S,0,c)){if(t<m.e)roule(...m.b(t));else{const w=clamp((t-m.e)/(m.S+.12-m.e)),B=m.b(m.e);roule(lerp(B[0],moi.x*.5,w),R+Math.abs(Math.sin(w*7))*.22*(1-w),lerp(B[2],4.85,1-(1-w)**1.7))}}m.x&&m.x(t)}}}
 const GE={
  /* petit pont : le ballon passe entre les jambes, le gardien le cherche en dessous de lui */
  pont:()=>dribble({S:2.0,t0:.42,e:1.1,L:[.3,.75],a:t=>suite(t,[[0,A.pose],[.12,A.int],[.3,A.ext],[.42,A.pose]]),
   b:t=>t<.2?[0,R,PZ-.42]:t<.55?[0,R,lerp(PZ-.42,KZ,(t-.2)/.35)]:[0,R,lerp(KZ,6.8,1-(1-(t-.55)/.55)**1.6)],
   g:t=>{une("k",.2,()=>son.touche());une("p",.5,()=>{parle("g","Hé ! Il est passé où ?",1.5);son.air([988,1319],.09)});if(t<1.5)kp.pose=suite(t,[[0,poseK()],[.25,G.ecarte],[.6,G.ecarte],[.95,G.regardeEntre]]);else{kp.pose=suite(t,[[1.5,G.regardeEntre],[2.2,G.assis]]);kp.rx=0;const u=clamp((t-1.5)/.7);kp.y=.18*Math.sin(Math.PI*u)}}}),
  /* sombrero : une cloche au-dessus du gardien, qui saute pour rien */
  som:()=>dribble({S:2.15,t0:.5,e:1.45,L:[.55,1.05],a:t=>suite(t,[[0,A.pose],[.18,A.pince],[.34,A.pique],[.5,A.pose]]),cam:1.12,
   b:t=>{if(t<.28)return[0,R,PZ-.42];const k=(t-.28)/1.17;return[0,R+4*k*(1-k)*2.95,lerp(PZ-.42,7.0,k)]},
   g:t=>{une("k",.28,()=>{son.touche();son.air([659,784,988,1175],.07,.12,.1)});if(t<1.35){kp.pose=suite(t,[[0,poseK()],[.35,G.pret],[.6,G.saute],[1.0,G.saute],[1.35,G.cherche]]);kp.y=t>.5&&t<1.0?.5*Math.sin((t-.5)/.5*Math.PI):0}else etourdi(t,1.35,G.cherche)}}),
  /* arc-en-ciel : le ballon monte derrière l'attaquant et passe par-dessus les deux */
  arc:()=>{const f=k=>[0,R+4*k*(1-k)*3.35,lerp(PZ+.5,6.9,k)];return dribble({S:2.6,t0:.95,e:1.95,L:[.85,1.45],cam:1.22,a:t=>suite(t,[[0,A.pose],[.3,A.pince],[.5,A.pince],[.72,A.talon],[.95,A.pose]]),d(){trace(f,["#ff4d5e","#ff9f1a","#ffe03d","#4dd97a","#3fa9ff","#9a5bff"],.075,false)},
   b:t=>t<.55?[0,R,lerp(PZ-.42,PZ+.42,dx(t/.55))]:t<.65?[0,R+(t-.55)*1.2,PZ+.46]:f((t-.65)/1.3),
   g:t=>{une("k",.6,()=>{son.touche();son.air([523,587,659,784,880,1047,1175],.09,.13,.05)});if(t<1.75){kp.pose=suite(t,[[0,poseK()],[.7,G.pret],[.95,G.cherche],[1.3,G.saute],[1.75,G.cherche]]);kp.y=t>1.1&&t<1.6?.4*Math.sin((t-1.1)/.5*Math.PI):0}else etourdi(t,1.75,G.cherche)},
   x:t=>J.tr&&J.tr.avance((t-.65)/1.3,clamp((3.6-t)/.8))})},
  /* virgule : dehors, dedans ! Le gardien part du mauvais côté */
  vir:()=>{const f=k=>k<.3?[lerp(0,.85,dx(k/.3)),.03,lerp(PZ-.42,PZ-.95,k/.3)]:k<.62?[lerp(.85,-1.0,dx((k-.3)/.32)),.03,lerp(PZ-.95,PZ-1.5,(k-.3)/.32)]:[lerp(-1.0,-.35,dx((k-.62)/.38)),.03,lerp(PZ-1.5,7.0,(k-.62)/.38)];return dribble({S:2.05,t0:.5,e:1.25,L:[.25,.75],a:t=>suite(t,[[0,A.pose],[.16,A.ext],[.32,A.ext],[.46,A.int],[.5,A.int]]),d(){trace(f,["#ffffff","#ffd400"],.09,true)},
   b:t=>{const q=f(clamp((t-.08)/1.17));q[1]=R;return q},
   g:t=>{une("k",.1,()=>son.touche());une("k2",.42,()=>{son.touche();son.air([784,1175],.08,.14)});if(t<.95){kp.x=1.15*dx((t-.2)/.5);kp.pose=suite(t,[[0,poseK()],[.25,G.fonce],[.6,G.pencheD],[.95,G.pencheD]])}else etourdi(t,.95,G.pencheD)},
   x:t=>J.tr&&J.tr.avance((t-.08)/1.17,clamp((2.4-t)/.8))})},
  /* frappe : le ballon part vers l'endroit touché, le gardien plonge */
  tir:(X,Y,r)=>{const kx=kp.x,kz=kp.z,s=Math.sign(r.x-kx)||1,de=Math.abs(r.x-kx),plat=de>.45,k0=kp.pose,arr=r.r=="arret",V_=.62;return{S:.28,tir:1,L:J.ok?[.5,.78]:null,f(t,dt){
   moi.pose=suite(t,[[0,A.pose],[.16,A.arme],[.3,A.frappe],[.6,A.frappe],[.95,J.ok?A.joie:t>1.1?A.main:A.pose]]);if(J.ok&&t>1.2)moi.pose=mele(A.joie,A.danse(t*8),dx((t-1.2)*3));if(!J.ok&&t>.95)moi.pose=mele(A.pose,A.main,dx((t-1)*3));
   une("k",.28,()=>{son.tir()});const u=(t-.28)/V_;
   /* le plongeon */const p=clamp((t-.42)/.5);if(plat){kp.x=lerp(kx,r.x-s*1.15,dx(p));kp.rz=-s*1.45*dx(p*1.15);kp.y=Math.max(0,Math.sin(Math.PI*clamp((t-.42)/.62)))*clamp(Y*.45,.12,.8);kp.pose=suite(t,[[.3,k0],[.55,G.plonge]])}else{kp.x=lerp(kx,r.x,dx(p));kp.pose=suite(t,[[.3,k0],[.6,arr?G.attrape:G.saute]])}
   if(u<0)roule(0,R,PZ-.42);else if(u<1)roule(lerp(0,X,u)+Math.sin(u*Math.PI)*.35*s,lerp(R,Y,u)+Math.sin(u*Math.PI)*.45,lerp(PZ-.42,arr?kz:0,u));
   else if(J.ok){const w=t-.28-V_,d=Math.exp(-w*3.2)*(1-Math.exp(-w*16));une("but",.92,()=>{M.filet.b.value.set(X,Y,-1.9);but()});M.filet.k.value=d*1.7;roule(X,Math.max(R,Y-Math.max(0,w-.12)**2*4.9),-Math.min(1.45,w*9)-.5*d)}
   else if(arr){une("r",.92,()=>{rate();son.touche();parle("g",pick(["À moi !","Je l'ai !","Trop facile !"]),2)});pose(kp);mainDe(kp,0,v3);mainDe(kp,1,v4);v3.add(v4).multiplyScalar(.5);bal.position.copy(v3)}
   else if(r.r=="poteau"){une("r",.9,()=>{rate();son.air([1450,2210],.02,.2)});const w=t-.9;roule(X-Math.sign(X)*w*1.6,Math.max(R,Y+w*1.2-4.9*w*w),Math.min(9,w*6))}
   else{une("r",.9,()=>{rate();parle("g","Merci !",2)});const w=t-.9;roule(X+X*.08*w*6,Math.max(R,Y+w*.6-4.9*w*w),-Math.min(4.6,w*13))}}}}};

 /* ---- les trucs drôles : g(t) = ce qui arrive au gardien, t0 = moment où l'attaquant repart avec le ballon ---- */
 function farce(m){const c=but0(),q={fun:1,vers:Math.PI-.2};return{S:m.t0+1.75,cam:m.cam||1,d:m.d,L:m.L,f(t,dt){const S=m.t0+1.75;if(t>=m.t0)passe(t,dt,m.t0,S,q);else moi.pose=m.a(t);m.g(t,dt);if(!dansLeBut(t,S,0,c)){if(t<m.t0)roule(0,R,PZ-.42);else roule(moi.x+Math.sin(moi.ry)*.5,R,moi.z+Math.cos(moi.ry)*(.5+.12*Math.sin(moi.ph)))}}}}
 const DR={
  /* il glisse, fait un tour en l'air et atterrit sur le dos */
  ban:()=>farce({t0:1.7,L:[1.05,1.45],a:t=>suite(t,[[0,A.pose],[.2,A.lance],[.5,A.lance],[.8,A.pose],[1.2,A.joie]]),g:(t,dt)=>{const b=acc("ban",banane);une("l",.18,()=>son.souffle(1500,.3,.2,0,.08));const u=clamp((t-.2)/.45);if(t<1.0){b.position.set(.25*(1-u),.02+1.1*(1-u)+1.3*Math.sin(u*Math.PI),lerp(PZ-.3,KZ+.75,u));b.rotation.set(0,u*9,(1-u)*3)}else{const w=t-1;b.position.set(-w*2.2*(w<.9)-(w>=.9)*2,Math.max(.02,3*w-4.9*w*w),KZ+.75+Math.min(w,.9)*.8);b.rotation.y+=dt*9*(w<.9)}
   if(t<1){kp.pose=t<.7?mele(poseK(),G.pret,dx(t/.4)):cours(kp,0,lerp(KZ,KZ+.7,dx((t-.7)/.3)),dt,.6);if(t<.72)kp.ry=0}else{une("g",1,()=>{son.air([1175,988,784,659,523],.08,.16);parle("g","Ouaaah !",.9)});const w=clamp((t-1)/.75);kp.z=KZ+.7+.5*w;kp.y=1.15*Math.sin(Math.PI*w);kp.rx=-lerp(0,TAU+Math.PI/2,dx(w));kp.pose=suite(t,[[1,G.pret],[1.15,G.ecarte],[1.6,G.ecarte],[1.85,G.couche]]);une("b",1.74,()=>{son.souffle(420,.18,.6);eclat(kp.x,.05,kp.z-.6,26,["#7fbf4f","#5a9a3a","#b8dc80"],2.4,9);parle("g","Aïe, mes fesses !",1.7)});if(t>2){const e=acc("eto",etoiles);teteDe(kp,v3);e.position.set(v3.x,v3.y+.28,v3.z);e.userData.maj(t)}}}}),
  /* une plume géante le chatouille, il rit tellement qu'il se roule par terre */
  cha:()=>farce({t0:1.9,a:t=>suite(t,[[0,A.pose],[.25,A.doigt],[1.2,A.doigt],[1.7,A.joie]]),g:t=>{const p=acc("plu",plume),k=dx(t/.5),w=t*17;p.position.set(lerp(1.6,.42,k)+.05*Math.sin(w),lerp(2.6,t<1.35?1.15:.62,dx(t<1.35?t/.5:(t-1.35)*3+.0)),KZ+.24+(t>1.35?.25:0));if(t>=.5&&t<1.35)p.position.y=1.15+.09*Math.sin(w*.7);p.rotation.set(.35+.4*Math.sin(w),Math.PI/2-.35,.5);p.scale.setScalar(.95);for(let i=0;i<6;i++)une("h"+i,.45+i*.27,()=>son.air([[880,1047],[988,1175],[784,988]][i%3],.07,.11));une("p",.5,()=>parle("g","Hi hi ! Arrête !",1.5));une("p2",2.05,()=>parle("g","Ha ha ha ha !",2.6));
   const s=.05*Math.sin(t*34);if(t<1.45){kp.pose=suite(t,[[0,poseK()],[.5,G.rit],[1.1,G.rit],[1.45,G.assis]]).slice();kp.pose[16]+=s*2;kp.pose[18]+=s;kp.x=s*.5}else{const u=dx((t-1.45)/.5);kp.rx=-1.5*u;kp.pose=mele(G.assis,G.rit,u).slice();kp.pose[16]=.35;kp.pose[8]=-1.3+.5*Math.sin(t*15);kp.pose[12]=-1.3-.5*Math.sin(t*15);kp.pose[10]=kp.pose[14]=1.2;kp.rz=.35*Math.sin(t*5)*u}}}),
  /* une vraie soucoupe passe dans le ciel : il se retourne pour la regarder */
  ovni:()=>farce({t0:1.25,a:t=>suite(t,[[0,A.pose],[.25,A.doigt],[1.0,A.doigt],[1.25,A.pose]]),g:t=>{const p=acc("ovn",soucoupe);p.position.set(lerp(-4.2,6,clamp(t/6)),4.3+.35*Math.sin(t*2.6),-1.2);p.rotation.set(.12*Math.sin(t*2),t*.9,.1*Math.sin(t*3));une("p",.12,()=>parle("j","Oh ! Une soucoupe volante !",1.3));une("s",.5,()=>son.air([1319,1175,1319,1175,1319],.13,.09));une("g",1.0,()=>parle("g","Où ça ? Waouh !",1.7));une("g2",3.7,()=>parle("g","Et le ballon ?!",1.6));kp.ry=Math.PI*dx((t-.45)/.5)*.98;kp.pose=suite(t,[[.2,poseK()],[.8,G.cherche],[3.4,G.cherche],[3.8,G.triste]]);if(t>3.4)kp.ry=lerp(3.08,1.2,dx((t-3.4)/.5))}}),
  /* la boule disco descend : il ne peut plus s'arrêter de danser */
  dis:()=>farce({t0:2.0,cam:1.12,a:t=>t<.5?mele(A.pose,A.joie,dx(t*2)):mele(A.joie,A.danse(t*9),dx((t-.5)*3)),d(){if(!xDisco){xDisco=disco();M.scene.add(xDisco.g,xDisco.sp,xDisco.ra)}xDisco.g.visible=xDisco.sp.visible=xDisco.ra.visible=true},g:t=>{const y=lerp(9,2.95,dx(t/.8));xDisco.maj(t,0,y,KZ+.05,clamp((t-.6)*2));une("m",.45,()=>{for(let b=0;b<4;b++){son.air([523,659,784,659,880,784,659,587],.13,.13,b*1.04);for(let i=0;i<4;i++)son.souffle(4200,.05,.12,b*1.04+.13+i*.26)}});une("p",.75,()=>parle("g","J'adore cette chanson !",1.7));kp.pose=t<.8?suite(t,[[0,poseK()],[.8,G.cherche]]):mele(G.cherche,A.danse(t*9+1),dx((t-.8)*4));if(t>1){kp.x=.25*Math.sin(t*4.5);kp.y=.06*Math.abs(Math.sin(t*9));kp.ry=t>2.2&&t<2.9?TAU*dx((t-2.2)/.7):0}}}),
  /* berceuse : bonnet de nuit et gros dodo */
  dod:()=>farce({t0:2.2,a:t=>{const v=mele(A.pose,A.main,0);return suite(t,[[0,A.pose],[.4,A.joie.map((a,i)=>i==1||i==5?1.5:a)],[1.9,A.joie.map((a,i)=>i==1||i==5?1.2:a)],[2.2,A.pose]])},g:t=>{une("m",.1,()=>{son.air([659,0,523,659,0,523,784,0,698,659,0,587],.17,.13);parle("j","Dodo, gardien, do…",1.6)});if(!J.bon&&t>.9){J.bon=bonnet();J.bon.position.set(0,.085,-.005);J.bon.rotation.x=-.16;J.bon.scale.setScalar(1.12);kp.g.userData.os.tete.add(J.bon)}une("z",1.7,()=>parle("g","Zzz… Zzz…",5));kp.pose=suite(t,[[0,poseK()],[.6,G.pret],[1.2,G.dort],[1.7,G.dort],[2.3,G.couche]]).slice();kp.rz=.07*Math.sin(t*3)*(t<1.7)*(t>.8);if(t>1.7){const w=dx((t-1.7)/.7);kp.rx=-1.55*w;kp.pose[16]+=.035*Math.sin(t*2.4)}}})};
 /* raté : le gardien prend le ballon et se moque gentiment */
 function echec(){return{f(t,dt){moi.pose=suite(t,[[0,A.pose],[.18,A.int],[.35,A.ext],[.8,A.pose],[1.2,A.main]]);if(t<.3)roule(0,R,PZ-.42);une("k",.3,()=>son.touche());kp.pose=suite(t,[[0,poseK()],[.5,G.attrape],[1.15,G.attrape],[1.45,G.montre]]);kp.y=t>1.4?.14*Math.abs(Math.sin((t-1.4)*7))*(t<2.8):0;pose(kp);mainDe(kp,0,v3);mainDe(kp,1,v4);
   const h=t<1.15?v3.clone().add(v4).multiplyScalar(.5).add(new T.Vector3(0,.05,.06)):v4.clone().add(new T.Vector3(0,.1,0));if(t>=.3){const k=clamp((t-.3)/.3);if(k<1)roule(lerp(0,h.x,k),lerp(R,h.y,k)+.25*Math.sin(Math.PI*k),lerp(PZ-.42,h.z,k));else{const q=dx((t-1.1)/.25);bal.position.lerp(h,t<1.1?1:Math.max(.2,q))}}
   une("r",.62,()=>{rate();son.touche();parle("g",J.drole?pick(["Même pas drôle !","Je ne ris jamais !","Bien essayé !"]):pick(["À moi !","Trop facile !","Je t'ai vu venir !","Hé hé, raté !"]),2.2)})}}}

 /* ================= image par image ================= */
 function avance(dtR){J.tv+=dtR;if(J.ap.length){const L=J.ap.filter(a=>a[0]<=J.tv);if(L.length){J.ap=J.ap.filter(a=>a[0]>J.tv);L.forEach(a=>a[1]())}}
  let dt=dtR;const e=J.e;if(e=="action"&&J.s.L&&J.t>J.s.L[0]&&J.t<J.s.L[1])dt*=.42;J.t+=e=="choix"||e=="cercle"||e=="viser"?dtR:dt;TEMPS.value=J.tv;M.filet.t.value=J.tv;
  if(e=="menu"){moi.z=PZ;moi.x=0;moi.ry=Math.PI;moi.pose=A.pose;kp.x=0;kp.z=KZ;kp.ry=0;kp.rx=kp.rz=kp.y=0;kp.pose=A.danse(J.tv*5);bal.position.set(0,R,PZ-.42)}
  if(e=="approche"){const k=clamp(J.t/1.75),z=lerp(24,PZ,k<.8?k:.8+(1-(1-(k-.8)/.2)**2)*.2);moi.pose=cours(moi,0,z,dt);roule(0,R,z-.5-.14*Math.sin(moi.ph));kp.pose=mele(cours(kp,0,lerp(3,KZ,dx(k)),dt,.8),poseK(),dx((k-.78)/.22));if(k>.99){moi.pose=A.pose;choix()}}
  if(e=="choix"){/* tout le monde respire, le gardien sautille */moi.pose=mele(A.pose,A.pince,.15+.15*Math.sin(J.tv*2.4));moi.z=lerp(moi.z,PZ,.1);bal.position.z=lerp(bal.position.z,PZ-.42,.12);bal.position.y=R;kp.pose=mele(kp.pose,poseK(),Math.min(1,dtR*9));kp.y=J.post=="fonce"?0:.035*Math.abs(Math.sin(J.tv*4.2));kp.x=.06*Math.sin(J.tv*2.1);if(J.post=="fonce")kp.z=KZ+.12*Math.sin(J.tv*5);
   if(J.va&&J.t>1.7){J.va=false;J.post=posture(J.n,Math.random,J.post);son.note(988,.12,.12);if(J.pan==1)panneau();else parle("g","Et hop, je change !",1.2)}
   if(J.del){J.barre.style.transform=`scaleX(${Math.max(0,1-J.t/J.del)})`;if(J.t>J.del){bas.hidden=true;J.g="arc";J.drole=false;J.hist.push("-");J.ok=false;J.pq="Trop lent !";J.e="action";J.t=0;J.fait={};J.s=echec()}}}
  if(e=="cercle"){moi.pose=mele(A.pose,A.arme,.25*dx(J.t/J.T));kp.pose=mele(kp.pose,poseK(),.2);kp.x*=.9;kp.y=0;kp.z=lerp(kp.z,KZ,.1);bal.position.set(0,R,PZ-.42);if(J.t>J.T+J.m)taper()}
  if(e=="viser"){kp.x=J.post=="penche"?lerp(kp.x,J.cote*1.15,dtR*3):lerp(kp.x,1.2*Math.sin(J.t*lerp(1.7,2.8,dur(J.n))),dtR*6);kp.z=lerp(kp.z,.75,dtR*3.4);kp.y=.04*Math.abs(Math.sin(J.tv*8));kp.pose=mele(kp.pose,J.post=="penche"?poseK():G.pret,Math.min(1,dtR*8));kp.ry=0;moi.pose=mele(A.pose,A.arme,.25);if(J.t>6)tirer(kp.x*.6,1)}
  if(e=="action"){J.s.f(J.t,dt);const F=J.s.tir?.92:J.ok?J.s.S+.5:.62;if(J.t>F+(J.ok?2.9:2.3))suivant()}
  if(e=="fin"){kp.y=.12*Math.abs(Math.sin(J.tv*6));moi.rx=moi.rz=0}
  J.fete=Math.max(0,(J.fete||0)-dtR/3.2);J.ooh=Math.max(0,(J.ooh||0)-dtR/1.6);FETE.value.set(clamp(J.fete*3),clamp(J.ooh*2)*.9);REGARD.value.set(bal.position.x,bal.position.z);pose(moi);pose(kp);eclats(dtR)}

 function camera(k,net){const K=J.k,e=J.e,pr=cam.aspect<1;let vz=0,hz=0;const coupe=()=>{if(!J.fait.coupe){J.fait.coupe=1;net=true}};/* changement de plan net, comme à la télé */
  if(e=="menu"){const a=.5+.25*Math.sin(J.tv*.3);aC.set(Math.sin(a)*4.6*K,1.7,11.6+Math.cos(a)*4.4*K);aL.set(0,.95,11.6);vz=pr?.17:0;hz=pr?0:.0}
  else if(e=="approche"){aC.set(1.1,2.1,moi.z+3.4*K);aL.set(0,1.05,Math.min(moi.z-3,11))}
  else if(e=="choix"){aC.set(1.35,1.75,PZ+2.15*K);aL.set(.12,1.0,KZ);vz=pr?.2:0;hz=pr?0:.2}
  else if(e=="cercle"){aC.set(2.9*K,1.35,PZ+1.5*K);aL.set(0,.75,12.2)}
  else if(e=="viser"){aC.set(.55,2.3,PZ+3*K);aL.set(0,1.0,2)}
  else if(e=="fin"){const a=J.tv*.12;aC.set(Math.sin(a)*4.4*K,1.9,kp.z+Math.cos(a)*4.4*K);aL.set(kp.x,.95,kp.z);vz=pr?.2:0}
  else{const t=J.t,s=J.s;if(s.tir){if(t<1.9||!J.ok){aC.set(1.9,1.9,lerp(PZ+3*K,(J.ok?4.6:3.6)*K+1,dx((t-.35)/.7)));aL.set((J.ok?bal.position.x:kp.x)*.7,1.05,0)}else{coupe();aC.set(1.3,1.6,PZ-3.3*K);aL.set(moi.x,1.1,moi.z)}}
   else if(!J.ok){aC.set(1.9,1.5,KZ+3.1*K);aL.set(0,1.15,KZ+.4)}
   else if(t<s.S-.75&&J.g=="ovni"&&t<1.7){aC.set(2.3,1.5,PZ+1.5*K);aL.set(-.4,1.9,4)}
   else if(J.drole&&t<(s.S-1.6)){aC.set(3.5*K*(s.cam||1),1.5,KZ+1.9);aL.set(0,s.cam>1?1.35:.8,KZ+.55)}
   else if(t<s.S-.75){const q=(s.cam||1)*K;aC.set(5.1*q,1.75+.35*(q-1),12.6);aL.set(0,1.05+(s.cam>1?.75:0),lerp(12,10.9,dx(t)))}
   else if(t<s.S+.72){aC.set(1.5,2.0,moi.z+3.5*K);aL.set(bal.position.x*.35,1.0,Math.min(2,bal.position.z))}
   else{coupe();aC.set(-1.9,1.55,moi.z-3.5*K);aL.set(.1,.95,moi.z+.9)}}
  if(net){vC.copy(aC);vL.copy(aL)}else{vC.lerp(aC,k);vL.lerp(aL,Math.min(1,k*1.2))}J.vz=net?vz:lerp(J.vz||0,vz,k);J.hz=net?hz:lerp(J.hz||0,hz,k);const w=el.clientWidth,h=el.clientHeight;cam.setViewOffset(w,h,w*J.hz,h*J.vz,w,h);cam.position.copy(vC);cam.lookAt(vL);cam.updateMatrixWorld()}
 const ecran=(v)=>{v.project(cam);return[(v.x*.5+.5)*el.clientWidth,(-v.y*.5+.5)*el.clientHeight,v.z<1]};
 function image(dt){const e=J.e,v=e=="action"?4.6:e=="approche"?6:4.2;camera(1-Math.exp(-dt*v),J.net);J.net=false;M.ombres(e=="viser"||J.s&&J.s.tir&&e=="action"?6:clamp(vL.z,3,13));M.public.vue(cam);
  for(const q of["j","g"]){const b=bul[q];if(b.hidden)continue;if(J.tv>J["b"+q]){b.hidden=true;continue}teteDe(q=="j"?moi:kp,v3);v3.y+=q=="g"&&e=="action"&&!J.ok&&!J.s.tir?.75:.3;const[x,y,d]=ecran(v3),w=b.offsetWidth/2+8;b.style.visibility=d&&x>-20&&x<el.clientWidth+20&&y<el.clientHeight*.85?"":"hidden";b.style.transform=`translate(${clamp(x,w,el.clientWidth-w)}px,${Math.max(126,y)}px) translate(-50%,-100%) translateY(-14px)`}
  if(e=="cercle"){const[x,y]=ecran(v3.copy(bal.position)),r=J.T-J.t,ok=Math.abs(r)<=J.m;cer.style.transform=`translate(${x}px,${y}px)`;const D=74+Math.max(-.12,r)*230;an.style.width=an.style.height=D+"px";cer.classList.toggle("ok",ok);$(".cer b").hidden=!ok||J.n>4}
  if(post&&!J.leger)post.rendre(M.scene,cam,M.soleil);else ren.render(M.scene,cam)}
 function boucle(ts){if(J.mort)return;J.raf=requestAnimationFrame(boucle);if(document.hidden||o.arret)return;const br=(ts-(J.der||ts-16))/1000;J.der=ts;if(J.pau)return;const dt=Math.min(.05,Math.max(.001,br));avance(dt);image(dt);
  if(br<.2){J.fm=(J.fm||.016)*.96+br*.04;J.fn=(J.fn||0)+1;if(J.fn>90&&J.fm>.0385){J.fn=0;if(J.qi<J.q.length-1&&J.q[J.qi+1]<(devicePixelRatio||1)+.6){J.qi++;taille()}else if(!J.leger){J.leger=true;o.lent&&o.lent()}}}}

 /* ---- doigts et clavier ---- */
 function pause(){if(J.e=="menu"||J.e=="fin")return finir();if(J.pau){J.pau=false;J.der=0;ecr.hidden=true;return}J.pau=true;ecr.hidden=false;ecr.innerHTML=`<div class="pan"><h2>Pause</h2><button class="cta2" type="button" data-a="pause">Continuer</button><button class="sec2" type="button" data-a="son">${son.on?"🔊 Sons activés":"🔇 Sons coupés"}</button><button class="sec2" type="button" data-a="quitter">Quitter le jeu</button></div>`}
 const passer=()=>{if(J.e=="action"&&J.t>(J.s.tir?.92:J.ok?J.s.S+.5:.62)+1)suivant()};
 el.addEventListener("pointerdown",e=>{if(J.pau||e.target.closest("button,.ecr"))return;son.pret();if(J.e=="cercle")return taper();if(J.e=="viser"&&J.t>.35){const r=el.getBoundingClientRect(),w=r.width,h=r.height;cam.updateMatrixWorld();v3.set((e.clientX-r.left)/w*2-1,-((e.clientY-r.top)/h*2-1),.5).unproject(cam).sub(cam.position);const k=-cam.position.z/v3.z;return tirer(cam.position.x+v3.x*k,cam.position.y+v3.y*k)}passer()});
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.g)return choisir(b.dataset.g);if(b.dataset.p!=null){son.pret();son.clic();J.pan=+b.dataset.p;return panneau()}const a=b.dataset.a;if(a=="pause")pause();else if(a=="quitter")finir();else if(a=="jouer")jouer();else if(a=="son"){son.on=!son.on;if(son.on)son.pret();else son.dort();o.surSon&&o.surSon(son.on);b.textContent=son.on?"🔊 Sons activés":"🔇 Sons coupés"}});
 function touche(e){if(e.key=="Escape"){e.preventDefault();return pause()}if(J.pau||e.repeat||e.key!=" "&&e.key!="Enter"||e.target.closest?.("button"))return;e.preventDefault();if(J.e=="cercle")taper();else if(J.e=="viser")tirer((kp.x>0?-1:1)*2.6,1.1);else passer()}
 function vis(){if(document.hidden){son.dort();if(!J.pau&&J.e!="menu"&&J.e!="fin")pause()}else{J.der=0;son.on&&J.e!="menu"&&son.pret()}}
 addEventListener("keydown",touche);document.addEventListener("visibilitychange",vis);

 function monter(img){M=stade(J.leger);if(img)M.scene.add(ciel(img));bal=ballon();bal.scale.setScalar(R);M.scene.add(bal);moi=perso(joueur({...(o.joueur||{}),casquette:false,uni:true}));M.scene.add(moi.g);
  const N=320,g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(new Float32Array(N*3).fill(-99),3));g.setAttribute("color",new T.BufferAttribute(new Float32Array(N*3),3));part=new T.Points(g,new T.PointsMaterial({size:.11,vertexColors:true}));part.frustumCulled=false;part.userData={v:Array.from({length:N},()=>[0,0,0,0,0]),i:0};M.scene.add(part);
  M.ecran("FOOT MAX +","Duel au gardien");menu();avance(.016);camera(1,true);ren.compile(M.scene,cam)}
 const i=new Image();let ok=false;const pret=v=>{if(ok||J.mort)return;ok=true;monter(v);voile.classList.remove("on");J.raf=requestAnimationFrame(boucle)};i.onload=()=>pret(i);i.onerror=()=>pret(null);i.src=new URL("../golf/ciels/lac.webp?v=2",import.meta.url);setTimeout(()=>pret(null),7000);
 return{finir,J,test:{avance,image,choisir,taper,tirer,approche,jouer,bilan,choix,get kp(){return kp},get moi(){return moi},ren,bal:()=>bal}}}
