/* Foot Kart : les règles de la course (conduite, adversaires, bonus). Aucun dessin ici : on peut donc la tester sans écran. */
import{piste,MARGE,ELAN}from"./piste.js?v=9";
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,TAU=Math.PI*2,ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* ---- réglages ---- */
export const VMAX=40,PES=30,TOURS=3,NB=8;
const VIRAGE=1.68,GLISSE=[1.25,.85],/* virage normal ; en dérapage : base et effet du volant */PALIERS=[.75,1.7],TURBO=[1.1,2.1];
/* nitro : recharge = secondes pour une réserve, max = réserves gardées, duree = secondes de feu, force = vitesse */
export const NITRO={recharge:5,max:2,duree:2.3,force:1.42};
/* place visée par chaque adversaire autour du joueur, en mètres : ça les éparpille sur la piste */
const PLACE=[0,95,-70,58,-30,130,24,-115];
/* v = vitesse des adversaires, el = élastique (ils attendent / rattrapent), aide = aide au volant, mech = envie de viser le joueur */
export const NIVEAUX=[{nom:"Facile",v:.77,el:[.26,0],aide:2.6,mech:.25},{nom:"Normal",v:.828,el:[.13,.04],aide:1.7,mech:.5},{nom:"Champion",v:.9,el:[.06,.06],aide:.7,mech:1}];
/* bonus : [dessin, nom, mot écrit sur le bouton, explication] */
export const OBJETS={ballon:["⚽","Ballon","TIRE !","tire sur le kart le plus proche !"],trio:["⚽⚽⚽","3 ballons","TIRE ×3","ils tournent autour de toi, puis touchent 3 karts !"],gants:["🛡️","Bouclier","BOUCLIER","le prochain ballon ou choc ne te fait rien !"],jaune:["🟨","Carton jaune","RALENTIS 1 KART","le kart devant toi ralentit !"],rouge:["🟥","Carton rouge","RALENTIS TOUS","tous les karts devant toi ralentissent !"],or:["🌟","Ballon d'or","INVINCIBLE","tu files et personne ne peut te toucher !"]};
/* durée des effets, en secondes. subi = quand c'est le joueur qui est ralenti : moins long, pour ne pas l'énerver */
export const DUREE={trio:1.25,gants:16,or:9,jaune:2.6,rouge:3.1,subi:1.9,sol:1.25};
/* chances d'avoir chaque bonus selon la place (1er, 2e-3e, 4e-5e, 6e-8e). Pas de turbo ici : la vitesse, c'est la nitro. Le ballon de foot est le bonus roi. */
const TIRAGE=[{ballon:42,gants:46,trio:12},{ballon:46,trio:16,gants:14,jaune:14,or:10},{ballon:38,trio:20,jaune:14,or:20,gants:4,rouge:4},{ballon:26,trio:22,or:36,rouge:16}];

export function course(C,{niveau=1,joueur=0,rnd=Math.random,tours=TOURS}={}){
 const P=piste(C),L=P.L,hw=C.larg,bord=hw+MARGE,N=NIVEAUX[niveau],R={P,C,t:-3.6,tours,ev:[],karts:[],balles:[],cadeaux:[],pieces:[],mobiles:[],ordre:[],fini:0,niveau},ev=(...a)=>R.ev.push(a),o={};
 for(const f of C.cadeaux)for(const d of[-.7,-.24,.24,.7])R.cadeaux.push({s:f*L,d:P.frac(f*L,d),t:0});
 for(const[f,d,n]of C.pieces)for(let i=0;i<n;i++)R.pieces.push({s:f*L+i*4,d:P.frac(f*L+i*4,d),t:0});
 for(const q of[...R.cadeaux,...R.pieces])P.pos(q.s,q.d,q);for(const q of R.pieces){const v=P.trou(q.s);if(v){q.y=P.vol(v,q.s)-.5;q.vol=1}}
 R.turbos=C.turbos.map(([f,d])=>({s:f*L+3,d:P.frac(f*L+3,P.fourche(f*L)?d*.78:d*.65)}));
 R.mobiles=C.mobiles.map(([f,v],i)=>({s:f*L,v,ph:i*1.7,d:0,vd:0}));
 /* la grille de départ : le joueur part au milieu du peloton */
 const place=[5,0,1,2,3,4,6,7];
 for(let i=0;i<NB;i++){const g=place[i],s=-5-g*7.5,k={i,humain:i==joueur,s,d:(g%2?-1:1)*hw*.42,v:0,vy:0,sti:0,air:0,prog:s,boost:0,tete:0,inv:0,lent:0,or:0,bouclier:0,objet:null,tirage:0,pieces:0,derive:0,charge:0,palier:0,asp:0,mur:0,sens:0,nit:1,nitro:0,cmd:{st:0,dr:false,ni:false},fac:i==joueur?1:.965+.01*((i*5)%8),ligne:((i*3)%7/6-.5)*hw*.7,at:0,fig:0,tour:0,temps:0};P.pos(s,k.d,k);k.ma=k.a;P.lieu(k.x,k.z,null,o);k.idx=o.i;k.s=o.s;R.karts.push(k)}
 R.moi=joueur>=0?R.karts[joueur]:null;

 /* ---- bonus ---- */
 function tirer(k){const r=k.rang<=1?0:k.rang<=3?1:k.rang<=5?2:3,T=TIRAGE[r];let q=rnd()*Object.values(T).reduce((a,b)=>a+b);/* les adversaires tirent moins souvent que le joueur : sinon on se fait toucher sans arrêt */for(const n in T)if((q-=T[n])<0)return!k.humain&&(n=="ballon"||n=="trio")&&rnd()<.5?(r>1?"or":"gants"):n;return"ballon"}
 const devant=k=>{let b=null;for(const a of R.karts)if(a!=k&&!a.fin&&a.prog>k.prog&&(!b||a.prog<b.prog))b=a;return b};
 function toucher(k,par,quoi){if(k.inv>0||k.or>0||k.fin)return false;if(k.bouclier>0){k.bouclier=0;k.inv=.8;ev("pare",k,par);return false}k.tete=1.05;k.inv=k.tete+1.6;k.boost=0;k.derive=0;k.charge=0;k.palier=0;k.pieces=Math.max(0,k.pieces-2);ev("touche",k,par,quoi);return true}
 R.toucher=toucher;
 function utiliser(k){const q=k.objet;if(!q||k.tete>0||k.tirage>0)return;k.objet=null;ev("objet",k,q);
  /* le ballon part vers le kart de devant ; quand on est premier, il part vers l'arrière */
  if(q=="ballon"){const g=devant(k)?1:-1;R.balles.push({s:k.s+2.5*g,d:k.d,de:k,t:0,y:k.y,sens:g})}
  /* 3 ballons : ils tournent autour du kart, puis chacun file vers un kart ennemi (d'abord ceux de devant, sinon ceux de derrière) */
  else if(q=="trio"){const c=R.karts.filter(a=>a!=k&&!a.fin&&!(a.humain&&!k.humain&&rnd()>N.mech)).map(a=>({a,e:P.ecart(a.s,k.s)})).filter(x=>x.e>-70&&x.e<170).sort((x,y)=>(x.e<0)-(y.e<0)||Math.abs(x.e)-Math.abs(y.e));
   for(let i=0;i<3;i++)R.balles.push({s:k.s,d:k.d,de:k,t:0,y:k.y,sens:1,orb:DUREE.trio,ph:i*2.0944,cible:c[i]?c[i].a:null,n:i})}
  else if(q=="gants")k.bouclier=DUREE.gants;else if(q=="or"){k.or=DUREE.or;k.lent=0}
  else{const L_=q=="jaune"?[devant(k)]:R.karts.filter(a=>a!=k&&a.prog>k.prog);for(const a of L_)if(a&&!a.fin){if(a.or>0||a.inv>0)continue;if(a.bouclier>0){a.bouclier=0;ev("pare",a,k);continue}a.lent=a.humain?DUREE.subi:DUREE[q];a.carton=q;ev("carton",a,k,q)}}}
 R.utiliser=utiliser;
 /* qui serait touché si ce kart utilisait son bonus maintenant (le jeu montre un viseur au-dessus de ces karts : on comprend sans lire un mot) */
 R.cibles=k=>{const q=k.objet;if(!q||k.tirage>0)return[];
  if(q=="ballon"){const a=devant(k);if(a)return a.prog-k.prog<150?[a]:[];let b=null;for(const x of R.karts)if(x!=k&&!x.fin&&(!b||x.prog>b.prog))b=x;return b&&k.prog-b.prog<70?[b]:[]}
  if(q=="trio")return R.karts.filter(a=>a!=k&&!a.fin).map(a=>({a,e:P.ecart(a.s,k.s)})).filter(x=>x.e>-70&&x.e<170).sort((x,y)=>(x.e<0)-(y.e<0)||Math.abs(x.e)-Math.abs(y.e)).slice(0,3).map(x=>x.a);
  if(q=="jaune"){const a=devant(k);return a?[a]:[]}if(q=="rouge")return R.karts.filter(a=>a!=k&&!a.fin&&a.prog>k.prog);return[]};

 /* ---- le pilote automatique ---- */
 function pilote(k,dt){const c=k.cmd,v=k.v,la=7+v*.4,V=P.bords(k.s+la);let kk=0;for(let q=6;q<=30;q+=6)kk+=P.k[P.m(k.idx+q)]/5;
  let td=clamp(kk*105,-.6*hw,.6*hw)+k.ligne*(1-Math.min(1,Math.abs(kk)*22));
  if(!k.objet&&k.tirage<=0){let b=null,bd=30;for(const q of R.cadeaux){const e=P.ecart(q.s,k.s);if(q.t<=0&&e>4&&e<bd+3&&Math.abs(q.d-td)<hw*.8){const w=e+Math.abs(q.d-k.d)*2;if(w<bd+6){bd=w-6;b=q}}}if(b)td=b.d}
  /* on se décale pour doubler au lieu de pousser */
  for(const a of R.karts){if(a==k)continue;const e=P.ecart(a.s,k.s);if(e>1&&e<9&&a.v<v+1&&Math.abs(a.d-k.d)<2.3){td=a.d+(a.d>td?-2.9:2.9);break}}
  for(const m of R.mobiles){const e=P.ecart(m.s,k.s);if(e>1&&e<26){const D=m.d+m.vd*e/Math.max(8,v);if(Math.abs(D-td)<3)td=D+(D>0?-4:4)}}
  /* fourche en vue : chacun choisit son chemin au hasard, puis roule au milieu de sa voie */
  const f=P.fourche(k.s+45);if(f!=k.fo){k.fo=f;k.voie=rnd()<.5?-1:1}
  if(f){const cv=V.i>1?(k.fx=Math.abs(k.d)>1?Math.sign(k.d):k.voie):k.voie,m=(V.i+V.e)/2,w=(V.e-V.i)/2-1.1;td=cv*m+clamp(V.i>1&&Math.abs(td)>V.i?td-cv*m:k.ligne*.5,-w,w)}
  else td=clamp(td,-hw*.86,hw*.86);P.pos(k.s+la,td,o);const w=-ang(Math.atan2(o.x-k.x,o.z-k.z)-k.a)*3.1;
  if(!k.derive)c.dr=Math.abs(kk)>.026&&v>20&&w*kk>0&&Math.abs(w)>.55&&k.t2<=0;else if(w*k.derive<.25||k.palier>=2){c.dr=false;k.t2=.7}k.t2=Math.max(0,(k.t2||0)-dt);
  /* les adversaires ont aussi la nitro : ils la gardent pour les lignes droites */
  c.ni=false;if(k.nit>=1&&Math.abs(kk)<.012&&!k.boost&&!k.fin){k.tn=(k.tn??1+rnd()*5)-dt;if(k.tn<=0){c.ni=true;k.tn=null}}
  c.st=clamp(k.derive?(w*k.derive-GLISSE[0])/GLISSE[1]*k.derive:w/VIRAGE,-1,1);
  if(k.objet&&k.tirage<=0&&!k.fin){k.at-=dt;if(k.at<=0){const m=R.moi,q=k.objet,a=devant(k);let ci=a;if(q=="ballon"&&!a){/* premier : le ballon partira vers l'arrière */ci=null;let be=40;for(const x of R.karts){const e=P.ecart(k.s,x.s);if(x!=k&&!x.fin&&e>0&&e<be){be=e;ci=x}}if(!ci&&k.at>-8)return}else if(q=="ballon"&&P.ecart(a.s,k.s)>45&&k.at>-6)return;if(q=="trio"&&!R.karts.some(x=>x!=k&&!x.fin&&Math.abs(P.ecart(x.s,k.s))<60)&&k.at>-6)return;const vise=(q=="ballon"||q=="jaune")&&ci&&ci==m;if(vise&&rnd()>N.mech){k.at=2+rnd()*3;return}if(q=="or"&&Math.abs(kk)>.02&&k.at>-3)return;utiliser(k)}}}

 /* ---- la conduite ---- */
 function avance(k,dt){const c=k.cmd,gl=P.glace(k.s);if(!k.humain||k.fin)pilote(k,dt);
  for(const n of["nitro","boost","inv","lent","or","bouclier","mur"])k[n]=Math.max(0,k[n]-dt);k.fusee=Math.max(0,(k.fusee||0)-dt);
  /* la nitro se recharge toute seule, deux fois plus vite en dérapant */
  if(k.nitro<=0&&!k.fin){const n0=Math.floor(k.nit);k.nit=Math.min(NITRO.max,k.nit+dt/NITRO.recharge*(k.derive?2:1));if(Math.floor(k.nit)>n0)ev("plein",k)}
  if(c.ni&&!k.niA&&k.nit>=1&&k.nitro<=0&&k.tete<=0&&!k.fin){k.nit--;k.nitro=NITRO.duree;k.boost=Math.max(k.boost,NITRO.duree);ev("nitro",k)}k.niA=c.ni;
  if(k.tirage>0){k.tirage-=dt;if(k.tirage<=0){k.objet=tirer(k);k.at=1.2+rnd()*4.5;ev("recu",k,k.objet)}}
  let vm=VMAX*k.fac*(1+.005*Math.min(10,k.pieces));
  /* chacun a ses moments de forme : ça fait des dépassements */
  if(!k.humain){const m=R.moi;vm*=N.v*(C.ia||1)*(1+.05*Math.sin(R.t*(.3+k.i*.021)+k.i*2.4)+.03*Math.sin(R.t*.83+k.i*1.3));if(m&&!m.fin&&!k.fin){const e=clamp((m.prog+PLACE[k.i]-[45,22,0][niveau]+34*Math.sin(R.t*.11+k.i*2.4)-k.prog)/80,-1,1);vm*=1+(e<0?e*N.el[0]:e*N.el[1])}if(!m)vm*=1.05}
  /* aspiration : juste derrière un kart, on va plus vite */
  {let a=false;if(!k.fin&&!k.air&&k.tete<=0)for(const q of R.karts)if(q!=k&&Math.abs(q.d-k.d)<1.7){const e=P.ecart(q.s,k.s);if(e>2.5&&e<17){a=true;break}}const av=k.asp;k.asp=clamp(k.asp+(a?dt*.9:-dt*1.6),0,1.6);if(av<.8&&k.asp>=.8)ev("aspire",k);vm*=1+.13*clamp((k.asp-.4)/.6)}
  if(k.fin)vm*=.8;const Bo=P.bords(k.s),hors=(Math.abs(k.d)>Bo.e+.7||Math.abs(k.d)<Bo.i-.7)&&!k.air;k.hors=hors;if(hors&&k.boost<=0&&k.or<=0)vm*=.62;if(k.or>0)vm*=1.24;if(k.boost>0)vm=Math.max(vm,VMAX*(k.fusee>0?1.5:k.nitro>0?NITRO.force:1.34)*(k.humain||!R.moi?1:.9+.1*N.v));if(k.lent>0)vm*=.5;
  vm*=1-.07*Math.abs(k.sti)*(k.derive?.6:1);let st=clamp(c.st,-1,1);
  if(k.tete>0){k.tete-=dt;vm=4;st=0;k.derive=0}
  const dv=vm-k.v;k.v+=clamp(dv*(dv>0?1.25:k.tete>0?4:k.lent>0?2.6:1.5),-60,k.boost>0?62:k.v<17?21:16)*dt;
  k.sti+=(st-k.sti)*Math.min(1,dt*(gl?4.5:10));
  /* dérapage : on garde appuyé en tournant, on lâche pour avoir le turbo */
  if(k.air){if(c.dr&&!k.drA&&!k.fig){k.fig=1;ev("figure",k)}}
  else if(c.dr&&!k.derive&&k.tete<=0){/* le bouton réagit toujours : petit saut, puis dérapage du côté du volant ; volant droit : du côté du virage qui arrive */
   if(!k.drA)ev("hop",k);let se=Math.abs(st)>.08?Math.sign(st):0;if(!se&&k.humain){let q=0;for(let j=2;j<=26;j+=4)q+=P.k[P.m(k.idx+j)]/7;if(Math.abs(q)>.011)se=Math.sign(q)}
   if(se&&k.v>7){k.derive=se;k.charge=0;k.palier=0;ev("derape",k)}}
  if(k.derive&&(!c.dr||k.v<6)){if(k.palier&&k.tete<=0&&!c.dr){k.boost=Math.max(k.boost,TURBO[k.palier-1]);ev("turbo",k,k.palier)}k.derive=0;k.charge=0;k.palier=0}
  if(k.derive&&!k.air){k.charge+=dt*(1+.35*st*k.derive);const p=k.charge>PALIERS[1]?2:k.charge>PALIERS[0]?1:0;if(p>k.palier){k.palier=p;ev("palier",k,p)}}
  k.drA=c.dr;
  const w=(k.derive?k.derive*(GLISSE[0]+GLISSE[1]*k.sti*k.derive):k.sti*VIRAGE)*Math.min(1,k.v/11)*(k.air?.35:1);k.a-=w*dt;
  P.lieu(k.x,k.z,k.idx,o);const ta=P.cap(o.i,o.d),vo=P.voie(o.s,o.d),dv_=o.d-vo.c;
  /* aide au volant : la voiture se remet doucement dans le sens de la route */
  if(k.humain&&!k.fin&&Math.abs(st)<.12&&!k.derive&&k.tete<=0){const e=ang(ta-k.a);if(Math.abs(e)<1.2)k.a+=e*Math.min(1,dt*N.aide)}
  /* et elle évite les panneaux : plus on est au bord en allant dehors, plus elle redresse */
  if(k.humain&&!k.fin&&k.tete<=0){const e=ang(ta-k.a),q=clamp((Math.abs(dv_)-vo.w*.55)/(vo.w*.6));if(e*dv_>0&&Math.abs(e)<1.3)k.a+=e*Math.min(1,dt*N.aide*2.4*q)}
  {const e=ang(ta-k.a);if(Math.abs(e)>1.9){k.sens+=dt;if(k.sens>.6){k.a+=Math.sign(e)*2.6*dt;k.ma=k.a;if(k.humain&&!k.dt){k.dt=1;ev("demitour",k)}}}else{k.sens=0;k.dt=0}}
  k.ma+=ang(k.a-k.ma)*Math.min(1,dt*(gl?2.6:k.derive?5.5:12));k.x+=Math.sin(k.ma)*k.v*dt;k.z+=Math.cos(k.ma)*k.v*dt;
  P.lieu(k.x,k.z,k.idx,o);const b2=P.bords(o.s),ad=Math.abs(o.d),lim=b2.e+MARGE-1.75,lin=b2.i-1.9;if(ad>lim||ad<lin){/* panneau du bord, ou panneau au milieu d'une fourche */
   const dd=ad<lin,cd=k.d<0?-1:1,sg=dd?-cd:Math.sign(o.d),i=o.i,de=o.d-(dd?cd*lin:sg*lim);k.x+=P.tz[i]*de;k.z-=P.tx[i]*de;const t=P.cap(i,k.d),e=ang(k.ma-t),dehors=-e*sg;if(dehors>0&&Math.abs(e)<1.9){if(k.mur<=0){ev("mur",k,Math.sin(Math.min(1.57,dehors))*k.v);k.v*=1-.45*Math.sin(Math.min(1.57,dehors))}k.mur=.35;k.ma=t+e*.15;k.a+=ang(t-k.a)*Math.min(1,dt*9+.12)}P.lieu(k.x,k.z,i,o)}
  const s0=k.s;k.idx=o.i;k.s=o.s;k.d=o.d;k.prog+=P.ecart(o.s,s0);
  /* hauteur : on suit la route, ou on s'envole */
  /* au-dessus d'un ravin : le kart suit la grande courbe du saut, il arrive toujours de l'autre côté */
  const rv=k.vol||P.trou(k.s);if(rv){if(!k.vol){k.vol=rv;k.air=k.air||dt;ev("envol",k,rv)}const u=P.ecart(k.s,rv.s0)/rv.port;
   if(u>=1||u<-.03){k.vol=null;k.y=P.sol(k.s,k.d);k.vy=0;ev("pose",k,k.air);if(k.fig){k.boost=Math.max(k.boost,1.2);ev("turbo",k,1)}k.air=0;k.fig=0}
   else{const y=P.vol(rv,k.s);k.vy=(y-k.y)/dt;k.y=y;k.air+=dt;k.v=Math.max(k.v,ELAN.v)}}
  else{const h=P.sol(k.s,k.d);if(k.air){k.vy-=PES*dt;k.y+=k.vy*dt;k.air+=dt;if(k.y<=h){if(k.air>.25)ev("pose",k,k.air);k.y=h;k.vy=0;if(k.fig&&k.air>.3){k.boost=Math.max(k.boost,.9);ev("turbo",k,1)}k.air=0;k.fig=0}}
  else{const vy=(h-k.y)/dt;if(vy<k.vy-PES*dt-.5&&k.vy>3){k.air=dt;k.vy=Math.min(k.vy,12.5);k.y+=k.vy*dt;ev("saut",k)}else{k.vy=Math.abs(h-k.y)>.45?0:clamp(vy,-14,14);k.y=h}}}
  /* pièces, pochettes, turbos au sol, obstacles */
  const bas=k.y-P.haut(k.s,k.d)<1.9;if(!k.fin){for(const q of R.pieces)if(q.t<=0&&(q.vol?!!k.vol:bas)&&Math.abs(q.d-k.d)<1.35&&Math.abs(P.ecart(q.s,k.s))<1.3){q.t=7;k.pieces++;k.total=(k.total||0)+1;ev("piece",k,q)}
   if(bas)for(const q of R.cadeaux)if(q.t<=0&&Math.abs(q.d-k.d)<1.5&&Math.abs(P.ecart(q.s,k.s))<1.4){q.t=3.5;ev("cadeau",k,q);if(!k.objet&&k.tirage<=0)k.tirage=k.humain?1.1:.8}}
  if(!k.air){for(const q of R.turbos)if(Math.abs(q.d-k.d)<2.5&&Math.abs(P.ecart(q.s,k.s))<3.2){if(k.boost<.5)ev("turbo",k,0);k.boost=Math.max(k.boost,DUREE.sol)}}
  if(k.y-P.haut(k.s,k.d)<2.2)for(const m of R.mobiles)if(Math.abs(m.d-k.d)<2.1&&Math.abs(P.ecart(m.s,k.s))<2)toucher(k,null,"mobile");
  /* les tours */
  const to=Math.floor(k.prog/L);if(to>k.tour&&!k.fin){k.tour=to;k.tT=k.tT||[];k.tT.push(R.t);if(to>=tours){k.fin=++R.fini;k.temps=R.t;k.objet=null;ev("fin",k)}else ev("tour",k,to)}}

 R.pas=dt=>{const av=R.t;R.t+=dt;for(const n of[3,2,1])if(av<-n&&R.t>=-n)ev("compte",n);
  if(av<0&&R.t>=0){ev("go");const m=R.moi;if(m&&m.cmd.dr&&m.tenu<.75){m.boost=1.1;ev("canon",m)}}
  const m=R.moi;if(m)m.tenu=m.cmd.dr?(m.tenu||0)+dt:0;
  for(const q of R.mobiles){const a=Math.sin(R.t*q.v+q.ph)*(hw+1.5);q.vd=(a-q.d)/dt;q.d=a}
  R.classer();if(R.t<0)return;
  for(const k of R.karts)avance(k,dt);
  for(const q of R.cadeaux)q.t-=dt;for(const q of R.pieces)q.t-=dt;
  for(let i=R.balles.length-1;i>=0;i--){const b=R.balles[i];b.t+=dt;
   if(b.orb>0){b.orb-=dt;const k=b.de,a=b.ph+b.t*8.5,ra=1.9;b.s=k.s+Math.cos(a)*ra;b.d=k.d+Math.sin(a)*ra;b.y=k.y;b.tourne=1;if(b.orb<=0||k.fin){b.orb=0;b.tourne=0;b.t=0;b.sens=b.cible&&P.ecart(b.cible.s,k.s)<0?-1:1;if(!b.n)ev("part",k,b)}continue}
   const g=b.sens||1,vl=b.cible?17:10;b.s+=(g>0?64:-28)*dt;let c=null,cd=42;
   if(b.cible){if(!b.cible.fin){c=b.cible;cd=g*P.ecart(c.s,b.s)}}else for(const k of R.karts){const e=g*P.ecart(k.s,b.s);if((k!=b.de||b.t>1.5)&&e>-1.5&&e<cd&&!k.fin){cd=e;c=k}}
   if(c)b.d+=clamp(c.d-b.d,-vl*dt,vl*dt);{const q=P.bords(b.s);if(q.i>.5)b.d=Math.sign(b.d||1)*clamp(Math.abs(b.d),q.i+.8,q.e-.8)}b.y=P.haut(b.s,b.d);let f=b.t>(b.cible?7:4.5)||b.cible&&(!c||cd<-4);if(c&&cd<1.7&&cd>-2.5&&Math.abs(c.d-b.d)<1.5&&c.y-b.y<2){toucher(c,b.de,"ballon");f=true}
   if(f){ev("pouf",null,b);R.balles.splice(i,1)}}
  /* les karts se poussent */
  for(let i=0;i<NB;i++)for(let j=i+1;j<NB;j++){const a=R.karts[i],b=R.karts[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01;if(d<1.75&&Math.abs(a.y-b.y)<1.3){const p=(1.75-d)/2,u=dx/d,v=dz/d;a.x-=u*p;a.z-=v*p;b.x+=u*p;b.z+=v*p;if(a.or>0&&b.or<=0)toucher(b,a,"or");else if(b.or>0&&a.or<=0)toucher(a,b,"or");const q=(b.v-a.v)*.12;a.v+=q;b.v-=q;if((a.humain||b.humain)&&!(R.choc>R.t)){R.choc=R.t+.4;ev("choc",a,b)}}}};
 R.classer=()=>{R.ordre=R.karts.slice().sort((a,b)=>(a.fin||99)-(b.fin||99)||b.prog-a.prog);R.ordre.forEach((k,i)=>{if(k.rang&&k.rang!=i+1&&R.t>3)k.chg=(k.chg||0)+1;k.rang=i+1})};R.classer();
 /* classement final : ceux qui roulent encore reçoivent un temps estimé */
 R.bilan=()=>R.ordre.map(k=>({k,temps:k.fin?k.temps:R.t+(tours*L-k.prog)/(VMAX*.9)}));
 return R}
