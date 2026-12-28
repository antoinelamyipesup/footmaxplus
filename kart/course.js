/* Foot Kart : les règles de la course (conduite, adversaires, bonus). Aucun dessin ici : on peut donc la tester sans écran. */
import{piste,MARGE}from"./piste.js?v=3";
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,TAU=Math.PI*2,ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* ---- réglages ---- */
export const VMAX=34.5,PES=30,TOURS=3,NB=8;
const VIRAGE=1.5,GLISSE=[1.12,.78],/* virage normal ; en dérapage : base et effet du volant */PALIERS=[.75,1.7],TURBO=[.8,1.6];
/* v = vitesse des adversaires, el = élastique (ils attendent / rattrapent), aide = aide au volant, mech = envie de viser le joueur */
export const NIVEAUX=[{nom:"Facile",v:.79,el:[.26,0],aide:2.1,mech:.25},{nom:"Normal",v:.865,el:[.13,.04],aide:1.1,mech:.7},{nom:"Champion",v:.95,el:[.06,.06],aide:.25,mech:1}];
export const OBJETS={ballon:["⚽","Ballon"],boisson:["🥤","Turbo"],fusee:["🚀","Super turbo"],gants:["🧤","Gants"],jaune:["🟨","Carton jaune"],rouge:["🟥","Carton rouge"],or:["🌟","Ballon d'or"]};
/* chances d'avoir chaque bonus selon la place */
const TIRAGE=[{boisson:55,gants:45},{ballon:29,boisson:33,fusee:16,gants:12,jaune:10},{ballon:22,boisson:28,fusee:22,jaune:15,gants:3,or:10},{boisson:22,fusee:30,or:24,rouge:10,ballon:14}];

export function course(C,{niveau=1,joueur=0,rnd=Math.random,tours=TOURS}={}){
 const P=piste(C),L=P.L,hw=C.larg,bord=hw+MARGE,N=NIVEAUX[niveau],R={P,C,t:-3.6,tours,ev:[],karts:[],balles:[],cadeaux:[],pieces:[],mobiles:[],ordre:[],fini:0,niveau},ev=(...a)=>R.ev.push(a),o={};
 for(const f of C.cadeaux)for(const d of[-.7,-.24,.24,.7])R.cadeaux.push({s:f*L,d:d*hw,t:0});
 for(const[f,d,n]of C.pieces)for(let i=0;i<n;i++)R.pieces.push({s:f*L+i*4,d:d*hw,t:0});
 for(const q of[...R.cadeaux,...R.pieces])P.pos(q.s,q.d,q);
 R.turbos=C.turbos.map(([f,d])=>({s:f*L+3,d:d*hw*.65}));
 R.mobiles=C.mobiles.map(([f,v],i)=>({s:f*L,v,ph:i*1.7,d:0,vd:0}));
 /* la grille de départ : le joueur part au milieu du peloton */
 const place=[5,0,1,2,3,4,6,7];
 for(let i=0;i<NB;i++){const g=place[i],s=-5-g*4.6,k={i,humain:i==joueur,s,d:(g%2?-1:1)*hw*.42,v:0,vy:0,sti:0,air:0,prog:s,boost:0,tete:0,inv:0,lent:0,or:0,bouclier:0,objet:null,tirage:0,pieces:0,derive:0,charge:0,palier:0,asp:0,mur:0,sens:0,cmd:{st:0,dr:false},fac:i==joueur?1:.975+.007*((i*5)%8),ligne:((i*3)%7/6-.5)*hw*.7,at:0,fig:0,tour:0,temps:0};P.pos(s,k.d,k);k.ma=k.a;P.lieu(k.x,k.z,null,o);k.idx=o.i;k.s=o.s;R.karts.push(k)}
 R.moi=joueur>=0?R.karts[joueur]:null;

 /* ---- bonus ---- */
 function tirer(k){const r=k.rang<=1?0:k.rang<=3?1:k.rang<=5?2:3,T=TIRAGE[r];let q=rnd()*Object.values(T).reduce((a,b)=>a+b);for(const n in T)if((q-=T[n])<0)return n;return"boisson"}
 const devant=k=>{let b=null;for(const a of R.karts)if(a!=k&&!a.fin&&a.prog>k.prog&&(!b||a.prog<b.prog))b=a;return b};
 function toucher(k,par,quoi){if(k.inv>0||k.or>0||k.fin)return false;if(k.bouclier>0){k.bouclier=0;k.inv=.8;ev("pare",k,par);return false}k.tete=1.05;k.inv=k.tete+1.6;k.boost=0;k.derive=0;k.charge=0;k.palier=0;k.pieces=Math.max(0,k.pieces-2);ev("touche",k,par,quoi);return true}
 R.toucher=toucher;
 function utiliser(k){const q=k.objet;if(!q||k.tete>0||k.tirage>0)return;k.objet=null;ev("objet",k,q);
  if(q=="ballon")R.balles.push({s:k.s+2.5,d:k.d,de:k,t:0,y:k.y});
  else if(q=="boisson")k.boost=Math.max(k.boost,1.8);else if(q=="fusee"){k.boost=Math.max(k.boost,3.2);k.fusee=3.2}else if(q=="gants")k.bouclier=10;else if(q=="or"){k.or=6.5;k.lent=0}
  else{const L_=q=="jaune"?[devant(k)]:R.karts.filter(a=>a!=k&&a.prog>k.prog);for(const a of L_)if(a&&!a.fin){if(a.or>0||a.inv>0)continue;if(a.bouclier>0){a.bouclier=0;ev("pare",a,k);continue}a.lent=q=="jaune"?1.7:2.1;a.carton=q;ev("carton",a,k,q)}}}
 R.utiliser=utiliser;

 /* ---- le pilote automatique ---- */
 function pilote(k,dt){const c=k.cmd,v=k.v,la=7+v*.4;let kk=0;for(let q=6;q<=30;q+=6)kk+=P.k[P.m(k.idx+q)]/5;
  let td=clamp(kk*105,-.6*hw,.6*hw)+k.ligne*(1-Math.min(1,Math.abs(kk)*22));
  if(!k.objet&&k.tirage<=0){let b=null,bd=30;for(const q of R.cadeaux){const e=P.ecart(q.s,k.s);if(q.t<=0&&e>4&&e<bd+3&&Math.abs(q.d-td)<hw*.8){const w=e+Math.abs(q.d-k.d)*2;if(w<bd+6){bd=w-6;b=q}}}if(b)td=b.d}
  /* on se décale pour doubler au lieu de pousser */
  for(const a of R.karts){if(a==k)continue;const e=P.ecart(a.s,k.s);if(e>1&&e<9&&a.v<v+1&&Math.abs(a.d-k.d)<2.3){td=a.d+(a.d>td?-2.9:2.9);break}}
  for(const m of R.mobiles){const e=P.ecart(m.s,k.s);if(e>1&&e<26){const D=m.d+m.vd*e/Math.max(8,v);if(Math.abs(D-td)<3)td=D+(D>0?-4:4)}}
  td=clamp(td,-hw*.86,hw*.86);P.pos(k.s+la,td,o);const w=-ang(Math.atan2(o.x-k.x,o.z-k.z)-k.a)*3.1;
  if(!k.derive)c.dr=Math.abs(kk)>.026&&v>20&&w*kk>0&&Math.abs(w)>.55&&k.t2<=0;else if(w*k.derive<.25||k.palier>=2){c.dr=false;k.t2=.7}k.t2=Math.max(0,(k.t2||0)-dt);
  c.st=clamp(k.derive?(w*k.derive-GLISSE[0])/GLISSE[1]*k.derive:w/VIRAGE,-1,1);
  if(k.objet&&k.tirage<=0&&!k.fin){k.at-=dt;if(k.at<=0){const m=R.moi,q=k.objet,a=devant(k),vise=(q=="ballon"||q=="jaune")&&a&&a==m;if(q=="ballon"&&(!a||P.ecart(a.s,k.s)>45)&&k.at>-6)return;if(vise&&rnd()>N.mech){k.at=2+rnd()*3;return}if((q=="boisson"||q=="or"||q=="fusee")&&Math.abs(kk)>.02&&k.at>-3)return;utiliser(k)}}}

 /* ---- la conduite ---- */
 function avance(k,dt){const c=k.cmd,gl=P.glace(k.s);if(!k.humain||k.fin)pilote(k,dt);
  for(const n of["boost","inv","lent","or","bouclier","mur"])k[n]=Math.max(0,k[n]-dt);k.fusee=Math.max(0,(k.fusee||0)-dt);
  if(k.tirage>0){k.tirage-=dt;if(k.tirage<=0){k.objet=tirer(k);k.at=1.2+rnd()*4.5;ev("recu",k,k.objet)}}
  let vm=VMAX*k.fac*(1+.005*Math.min(10,k.pieces));
  /* chacun a ses moments de forme : ça fait des dépassements */
  if(!k.humain){const m=R.moi;vm*=N.v*(C.ia||1)*(1+.05*Math.sin(R.t*(.3+k.i*.021)+k.i*2.4)+.03*Math.sin(R.t*.83+k.i*1.3));if(m&&!m.fin&&!k.fin){const e=clamp((m.prog-k.prog)/90,-1,1);vm*=1+(e<0?e*N.el[0]:e*N.el[1])}if(!m)vm*=1.05}
  /* aspiration : juste derrière un kart, on va plus vite */
  {let a=false;if(!k.fin&&!k.air&&k.tete<=0)for(const q of R.karts)if(q!=k&&Math.abs(q.d-k.d)<1.7){const e=P.ecart(q.s,k.s);if(e>2.5&&e<17){a=true;break}}const av=k.asp;k.asp=clamp(k.asp+(a?dt*.9:-dt*1.6),0,1.6);if(av<.8&&k.asp>=.8)ev("aspire",k);vm*=1+.13*clamp((k.asp-.4)/.6)}
  if(k.fin)vm*=.8;const hors=Math.abs(k.d)>hw+.7&&!k.air;k.hors=hors;if(hors&&k.boost<=0&&k.or<=0)vm*=.62;if(k.or>0)vm*=1.24;if(k.boost>0)vm=Math.max(vm,VMAX*(k.fusee>0?1.48:1.34));if(k.lent>0)vm*=.5;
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
  P.lieu(k.x,k.z,k.idx,o);const ta=Math.atan2(P.tx[o.i],P.tz[o.i]);
  /* aide au volant : la voiture se remet doucement dans le sens de la route */
  if(k.humain&&!k.fin&&Math.abs(st)<.12&&!k.derive&&k.tete<=0){const e=ang(ta-k.a);if(Math.abs(e)<1.2)k.a+=e*Math.min(1,dt*N.aide)}
  /* et elle évite les panneaux : plus on est au bord en allant dehors, plus elle redresse */
  if(k.humain&&!k.fin&&k.tete<=0){const e=ang(ta-k.a),q=clamp((Math.abs(o.d)-hw*.55)/(hw*.6));if(e*o.d>0&&Math.abs(e)<1.3)k.a+=e*Math.min(1,dt*N.aide*2.4*q)}
  {const e=ang(ta-k.a);if(Math.abs(e)>1.9){k.sens+=dt;if(k.sens>.6){k.a+=Math.sign(e)*2.6*dt;k.ma=k.a;if(k.humain&&!k.dt){k.dt=1;ev("demitour",k)}}}else{k.sens=0;k.dt=0}}
  k.ma+=ang(k.a-k.ma)*Math.min(1,dt*(gl?2.6:k.derive?5.5:12));k.x+=Math.sin(k.ma)*k.v*dt;k.z+=Math.cos(k.ma)*k.v*dt;
  P.lieu(k.x,k.z,k.idx,o);const lim=bord-1.75;if(Math.abs(o.d)>lim){const sg=Math.sign(o.d),i=o.i,de=o.d-sg*lim;k.x+=P.tz[i]*de;k.z-=P.tx[i]*de;const t=Math.atan2(P.tx[i],P.tz[i]),e=ang(k.ma-t),dehors=-e*sg;if(dehors>0&&Math.abs(e)<1.9){if(k.mur<=0){ev("mur",k,Math.sin(Math.min(1.57,dehors))*k.v);k.v*=1-.45*Math.sin(Math.min(1.57,dehors))}k.mur=.35;k.ma=t+e*.15;k.a+=ang(t-k.a)*Math.min(1,dt*9+.12)}P.lieu(k.x,k.z,i,o)}
  const s0=k.s;k.idx=o.i;k.s=o.s;k.d=o.d;k.prog+=P.ecart(o.s,s0);
  /* hauteur : on suit la route, ou on s'envole */
  const h=P.sol(k.s,k.d);if(k.air){k.vy-=PES*dt;k.y+=k.vy*dt;k.air+=dt;if(k.y<=h){if(k.air>.25)ev("pose",k,k.air);k.y=h;k.vy=0;if(k.fig&&k.air>.3){k.boost=Math.max(k.boost,.9);ev("turbo",k,1)}k.air=0;k.fig=0}}
  else{const vy=(h-k.y)/dt;if(vy<k.vy-PES*dt-.5&&k.vy>3){k.air=dt;k.vy=Math.min(k.vy,9.4);k.y+=k.vy*dt;ev("saut",k)}else{k.vy=Math.abs(h-k.y)>.45?0:clamp(vy,-11,11);k.y=h}}
  /* pièces, pochettes, turbos au sol, obstacles */
  const bas=k.y-P.haut(k.s)<1.9;if(bas&&!k.fin){for(const q of R.pieces)if(q.t<=0&&Math.abs(q.d-k.d)<1.35&&Math.abs(P.ecart(q.s,k.s))<1.3){q.t=7;k.pieces++;k.total=(k.total||0)+1;ev("piece",k,q)}
   for(const q of R.cadeaux)if(q.t<=0&&Math.abs(q.d-k.d)<1.5&&Math.abs(P.ecart(q.s,k.s))<1.4){q.t=3.5;ev("cadeau",k,q);if(!k.objet&&k.tirage<=0)k.tirage=k.humain?1.1:.8}}
  if(!k.air){for(const q of R.turbos)if(Math.abs(q.d-k.d)<2.5&&Math.abs(P.ecart(q.s,k.s))<3.2){if(k.boost<.5)ev("turbo",k,0);k.boost=Math.max(k.boost,.95)}}
  if(k.y-P.haut(k.s)<2.2)for(const m of R.mobiles)if(Math.abs(m.d-k.d)<2.1&&Math.abs(P.ecart(m.s,k.s))<2)toucher(k,null,"mobile");
  /* les tours */
  const to=Math.floor(k.prog/L);if(to>k.tour&&!k.fin){k.tour=to;k.tT=k.tT||[];k.tT.push(R.t);if(to>=tours){k.fin=++R.fini;k.temps=R.t;k.objet=null;ev("fin",k)}else ev("tour",k,to)}}

 R.pas=dt=>{const av=R.t;R.t+=dt;for(const n of[3,2,1])if(av<-n&&R.t>=-n)ev("compte",n);
  if(av<0&&R.t>=0){ev("go");const m=R.moi;if(m&&m.cmd.dr&&m.tenu<.75){m.boost=1.1;ev("canon",m)}}
  const m=R.moi;if(m)m.tenu=m.cmd.dr?(m.tenu||0)+dt:0;
  for(const q of R.mobiles){const a=Math.sin(R.t*q.v+q.ph)*(hw+1.5);q.vd=(a-q.d)/dt;q.d=a}
  R.classer();if(R.t<0)return;
  for(const k of R.karts)avance(k,dt);
  for(const q of R.cadeaux)q.t-=dt;for(const q of R.pieces)q.t-=dt;
  for(let i=R.balles.length-1;i>=0;i--){const b=R.balles[i];b.t+=dt;b.s+=64*dt;let c=null,cd=42;for(const k of R.karts){const e=P.ecart(k.s,b.s);if((k!=b.de||b.t>1.5)&&e>-1.5&&e<cd&&!k.fin){cd=e;c=k}}if(c)b.d+=clamp(c.d-b.d,-10*dt,10*dt);b.y=P.haut(b.s);let f=b.t>4.5;if(c&&cd<1.7&&Math.abs(c.d-b.d)<1.5&&c.y-b.y<2){toucher(c,b.de,"ballon");f=true}
   if(f){ev("pouf",null,b);R.balles.splice(i,1)}}
  /* les karts se poussent */
  for(let i=0;i<NB;i++)for(let j=i+1;j<NB;j++){const a=R.karts[i],b=R.karts[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01;if(d<1.75&&Math.abs(a.y-b.y)<1.3){const p=(1.75-d)/2,u=dx/d,v=dz/d;a.x-=u*p;a.z-=v*p;b.x+=u*p;b.z+=v*p;if(a.or>0&&b.or<=0)toucher(b,a,"or");else if(b.or>0&&a.or<=0)toucher(a,b,"or");const q=(b.v-a.v)*.12;a.v+=q;b.v-=q;if((a.humain||b.humain)&&!(R.choc>R.t)){R.choc=R.t+.4;ev("choc",a,b)}}}};
 R.classer=()=>{R.ordre=R.karts.slice().sort((a,b)=>(a.fin||99)-(b.fin||99)||b.prog-a.prog);R.ordre.forEach((k,i)=>{if(k.rang&&k.rang!=i+1&&R.t>3)k.chg=(k.chg||0)+1;k.rang=i+1})};R.classer();
 /* classement final : ceux qui roulent encore reçoivent un temps estimé */
 R.bilan=()=>R.ordre.map(k=>({k,temps:k.fin?k.temps:R.t+(tours*L-k.prog)/(VMAX*.9)}));
 return R}
