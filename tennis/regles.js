/* Tennis foot : les règles, sans aucun dessin (on peut donc les essayer toutes seules).
   Repère : x à droite, y en haut. Toi (joueur 0) tu es en z > 0, l'adversaire (joueur 1) en z < 0, le filet est en z = 0.
   Le ballon suit des arcs simples (accélérations constantes) : on sait donc à l'avance où et quand il passe. */
export const L=8,W=3.7,FILET=1,RB=.15,G=9.81;/* demi-longueur, demi-largeur, hauteur du filet, rayon du ballon */
/* les effets. T = durée du vol, g = poids en l'air (plus lourd = plonge), a = courbe de côté, e = hauteur du rebond, k = vitesse gardée au rebond, s = saut de côté au rebond */
export const EFFETS={
 droit:{n:"Droit",T:1.12,g:9.81,a:0,e:.97,k:1,s:0},
 lifte:{n:"Lifté",T:1.02,g:14.5,a:0,e:.93,k:1.28,s:0},
 coupe:{n:"Coupé",T:1.32,g:6.8,a:0,e:.62,k:.5,s:0},
 gauche:{n:"Gauche",T:1.16,g:9.81,a:-6.4,e:.95,k:.95,s:-1.5},
 droite:{n:"Droite",T:1.16,g:9.81,a:6.4,e:.95,k:.95,s:1.5},
 lob:{n:"Lob",T:2.12,g:9.81,a:0,e:.88,k:.9,s:0}};
export const SOLS={gazon:{e:.94,k:.52},terre:{e:1.04,k:.43},dur:{e:1,k:.47}};
/* pas = vitesse à laquelle tu avances tout seul quand tu ne te déplaces pas toi-même */
/* les adversaires. v = vitesse, rate = part de frappes ratées, ruse = vise loin de toi, T = lenteur de ses tirs, lob = envie de lober, tol = temps que tu as pour bien frapper, attend = temps de réaction */
export const RIVAUX=[
 {v:2.8,rate:.22,ruse:.35,T:1.2,lob:.05,tol:.5,pas:3.4,attend:.34,ef:.25},
 {v:3.5,rate:.115,ruse:.6,T:1.07,lob:.05,tol:.37,pas:2.2,attend:.27,ef:.5},
 {v:4.2,rate:.07,ruse:.85,T:.96,lob:.06,tol:.29,pas:1.5,attend:.2,ef:.75}];
const VIT=6.4,PLONGE=1.5,TETE=1.85,PIED=.82,RETOURNE=2.12,JEUX=2,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;
/* où se placer par rapport au ballon pour chaque frappe : recul derrière le ballon, décalage de côté */
export const PLACE={pied:[.84,.1],tete:[.25,0],retourne:[-.02,.09],service:[.8,.1]};

export function partie({niveau=0,sol="gazon",rnd=Math.random,ev=()=>{},jeux=JEUX}={}){
 const D=RIVAUX[niveau],S=SOLS[sol],b={x:0,y:1,z:0,vx:0,vy:0,vz:0,g:G,a:0,ef:"droit",reb:0,par:0,main:0,lob:false},
  A=[1,-1].map((s,i)=>({i,s,x:0,z:s*(L+.3),vx:0,vz:0,g:null,cx:0,cz:s*(L+.3),rate:false})),
  R={t:0,e:"service",b,A,pts:[0,0],jeux:[0,0],but:jeux,sert:0,balle:1,cote:1,plan:null,va:null,vise:false,arme:null,echange:0,long:0,parfaits:0,retournes:0,gagnants:0,sansLob:0,attente:0,fin:null};
 const g2=()=>(rnd()+rnd()+rnd())*2/3-1;

 /* le trajet à venir du ballon : rebond, puis les bons moments pour la tête (H), le pied (F) ou le retourné (R) */
 function apresRebond(o,ef,reb){const E=EFFETS[ef],r1=reb==0,n={vx:o.vx*(r1?S.k*1.15:.6)+(r1?E.s:0),vy:-o.vy*(r1?E.e*S.e:.62),vz:o.vz*(r1?S.k*E.k*(ef=="lob"?1.2:1):.6),g:G,a:0};
  /* on ne court jamais plus loin que les bâches : un ballon trop rapide est un peu freiné par le rebond */
  if(r1){const T=1.8*n.vy/G,f=(p,v,m)=>v*p>0?Math.sign(v)*Math.min(Math.abs(v),Math.max(.6,(m-Math.abs(p))/T)):v;if(ef!="lob")n.vz=f(o.z,n.vz,L+5);n.vx=f(o.x,n.vx,W+3.8)}return n}
 const a_=(o,t)=>({x:o.x+o.vx*t+.5*o.a*t*t,y:o.y+o.vy*t-.5*o.g*t*t,z:o.z+o.vz*t,vx:o.vx+o.a*t,vy:o.vy-o.g*t,vz:o.vz});
 const tombe=(o,y)=>{const d=o.vy*o.vy+2*o.g*(o.y-y);return d<0?null:(o.vy+Math.sqrt(d))/o.g};
 function prevoir(){const o={...b},tb=tombe(o,RB);if(tb==null)return null;const c=a_(o,tb),P={tb:R.t+tb,x:c.x,z:c.z,o,t0:R.t,bon:Math.abs(c.x)<=W+RB&&Math.abs(c.z)<=L+RB};
  if(b.lob){const t=tombe(o,RETOURNE);if(t!=null&&o.vy>0)P.R={t:R.t+t,...a_(o,t)};else b.lob=false}
  const n={x:c.x,y:RB,z:c.z,...apresRebond(c,b.ef,0)};P.n=n;P.t2=P.tb+2*n.vy/G;const ap=RB+n.vy*n.vy/(2*G),tp=n.vy/G;
  if(!b.lob&&ap>1.3){const t=ap>TETE?tombe(n,TETE):tp;P.H={t:P.tb+t,...a_(n,t)}}
  if(!b.lob){const t=ap>PIED?tombe(n,PIED):tp;P.F={t:P.tb+t,...a_(n,t)}}
  P.en=t=>t<P.tb?a_(o,t-P.t0):a_(n,t-P.tb);return P}
 const place=(a,p,k)=>[p.x-PLACE[k][1]*(a.cote||1),p.z+a.s*PLACE[k][0]];

 /* envoie le ballon vers (tx, tz) ; q = qualité de la frappe (0 à 1) */
 function envoyer(i,tx,tz,ef,q,k,lent=1){const E=EFFETS[ef],s=A[i].s;b.par=i;b.main=-1;b.reb=0;b.ef=ef;b.a=E.a;b.g=E.g;b.lob=ef=="lob";b.t0=R.t;b.serv=k=="service";b.q=q;
  const er=i==0?clamp((.62-q)/.62)**1.3:(1-q)**1.4;/* bien frappé, ton ballon va exactement là où tu vises */tx+=g2()*er*2.1;tz+=g2()*er*2.3;const d=Math.hypot(tx-b.x,tz-b.z);
  let T=E.T*Math.pow(Math.max(d,3)/13,b.lob?.18:.6)*lent*(b.lob?1:1.14-.24*q)*(k=="tete"?1.04:k=="retourne"&&!b.lob?(i==0?.5:.74):1);b.super=k=="retourne"&&i==0&&!b.lob;
  for(let n=0;n<40;n++){b.vz=(tz-b.z)/T;b.vx=(tx-b.x-.5*b.a*T*T)/T;b.vy=(RB-b.y+.5*b.g*T*T)/T;const tn=-b.z/b.vz;if(tn>T||tn<0||b.y+b.vy*tn-.5*b.g*tn*tn>FILET+RB+.16)break;T*=1.045}
  /* une frappe très ratée finit parfois dans le filet */
  if(!b.serv&&rnd()<(.34-q)*.9)b.vy*=.62;
  b.kmh=Math.round(Math.hypot(b.vx,b.vz)*5.2);R.plan=prevoir();R.arme=null;if(i==0)R.va=null;R.echange++;R.long=Math.max(R.long,R.echange);A[i].tir=R.t;
  if(i==1){R.sansLob=b.lob?0:R.sansLob+1;if(b.lob)ev("lob")}else reflechir()}

 /* ---- toi ---- */
 /* la reprise de volée : le ballon passe à ta portée avant le rebond */
 function volee(){const P=R.plan,a=A[0];if(!P||P.R||b.par!=1)return null;let m=null;for(let t=R.t+.02;t<P.tb-.03;t+=.02){const p=P.en(t);if(p.z<.4||p.y>2||p.y<.3)continue;const k=p.y>1.15?"tete":"pied",[x,z]=place(a,p,k),d=Math.hypot(x-a.x,z-a.z);if(d<1.15&&(!m||d<m.d))m={...p,k,t,d,volee:1}}return m}
 /* la prochaine frappe possible : retourné sur un lob, volée si tu es sur le passage, tête en haut du rebond, puis pied */
 function occasion(){const P=R.plan;if(!P||R.e!="jeu"||b.par!=1||R.arme)return null;if(P.R)return{k:"retourne",...P.R};const v=volee();if(v)return v;return P.H&&R.t+.1<(P.H.t+P.F.t)/2?{k:"tete",...P.H}:P.F?{k:"pied",...P.F}:null}
 /* appelé quand tu lâches l'écran. vis = {x, z} dans le camp d'en face, ef = effet */
 function frapper(vis,ef){vis={x:clamp(vis.x,-W+.35,W-.35),z:clamp(vis.z,-L+.45,-2.1)};
  if(R.e=="service"&&b.main==0&&!A[0].g){A[0].cote=1;A[0].g={k:"service",t:R.t+.5,vis,ef:ef=="lob"?"droit":ef,q:R.balle==2?.93:.86};b.lance=R.t;return"service"}
  const P=R.plan,o=occasion();if(!o||b.main>=0)return"";const k=o.k;
  const lead=k=="retourne"?.16:.1,tc=R.t+lead,d=tc-o.t,tol=D.tol*(k=="retourne"?.9:1);let q,t;
  if(d<-tol){q=.4;t=o.t}else{q=1-Math.abs(d)/tol*.72;t=Math.max(tc,o.t-(k=="pied"?.1:.05))}
  /* en retard : tant que le ballon n'a pas touché le sol, la frappe part quand même */
  const lim=k=="retourne"||o.volee?P.tb-.05:P.t2-.04;if(t>lim){if(R.t>lim-.03)return"tard";t=lim}
  armer(k,t,clamp(q,.2,1),vis,ef,d<-tol?"tot":d>tol*.5?"tard":"");return R.arme?k:"loin"}
 function armer(k,t,q,vis,ef,quand){const a=A[0],p=R.plan.en(t);a.cote=p.x>=a.x?1:-1;const[px,pz]=place(a,p,k),loin=Math.hypot(px-a.x,pz-a.z)-VIT*Math.max(0,t-R.t);if(loin>PLONGE)return;if(loin>.7)q*=.7;/* rattrapé de justesse */
  R.arme=a.g={k,t,q,vis,ef,quand}}

 /* ---- l'adversaire ---- */
 let ia=null;
 function reflechir(){const P=R.plan,a=A[1];ia=null;if(!P)return;const k=b.lob?"retourne":!P.H?"pied":rnd()<.5?"tete":"pied",o=k=="retourne"?P.R:k=="tete"?P.H:P.F;if(!o)return;
  ia={k,o,t:o.t,pret:R.t+D.attend*(.8+rnd()*.4)*(b.super?1.7:1),rate:rnd()<(b.super?.78+.16*b.q:0)||rnd()<D.rate*(k=="retourne"?3.2:1)*(b.ef=="droit"?.8:1.15)*(.8+.7*b.q)*(1+R.echange*.07)}}/* il se fatigue dans les longs échanges */
 function viser1(q){const me=A[0];let ef="droit";const r=rnd();if(rnd()<D.lob||R.sansLob>=16&&rnd()<.3)ef="lob";else if(r<D.ef)ef=["lifte","coupe","gauche","droite"][rnd()*4|0];
  const loin=me.x>0?-1:1,x=rnd()<D.ruse?loin*(1.5+rnd()*1.7):(rnd()*2-1)*3.1,z=ef=="lob"?5.7+rnd()*1.3:3+rnd()*4.2;/* loin de toi : à toi de courir */return{x,z,ef}}

 function bouger(a,dt,v){let dx=a.cx-a.x,dz=a.cz-a.z;const d=Math.hypot(dx,dz),vm=Math.min(v,d*7);dx=d>1e-3?dx/d*vm:0;dz=d>1e-3?dz/d*vm:0;const k=1-Math.exp(-dt*13);a.vx+=(dx-a.vx)*k;a.vz+=(dz-a.vz)*k;a.x+=a.vx*dt;a.z+=a.vz*dt}
 /* R.va = {x, z} : l'endroit du court que tu as touché, tu y cours et tu y restes ; sans rien toucher tu avances doucement vers le bon endroit */
 function mener(a,dt,seul){const v=R.va;if(v){a.cx=v.x;a.cz=v.z;bouger(a,dt,VIT)}else bouger(a,dt,seul);a.x=clamp(a.x,-W-4.2,W+4.2);a.z=clamp(a.z,.8,L+5.4)}
 const aller=(x,z)=>{R.va={x:clamp(x,-W-4,W+4),z:clamp(z,.9,L+5.3)}};
 const base=a=>{a.cx=0;a.cz=a.s*(L+.5)};

 function point(i,mot){if(R.e!="jeu")return;R.e="point";R.attente=2.1;R.gagne=i;ia=null;R.arme=null;const P=R.pts;R.dernier=mot;let jeu=false;
  if(i==0&&R.b.par==0&&mot=="gagnant")R.gagnants++;
  P[i]++;if(P[i]>=4){jeu=true;R.jeux[i]++;P[0]=P[1]=0}
  ev("point",{i,mot,jeu,echange:R.echange});if(jeu){R.sert=1-R.sert;R.attente=2.9;if(R.jeux[i]>=R.but){R.e="fini";R.fin=i;ev("fin",{i})}}R.balle=1}
 function faute(mot){if(b.serv&&R.balle==1){R.e="point";R.balle=2;R.attente=1.5;R.gagne=null;R.arme=null;ia=null;ev("faute",{i:b.par,mot});return}point(1-b.par,mot)}
 function servir(){R.e="service";R.va=null;R.echange=0;const i=R.sert,a=A[i];R.cote=(R.pts[0]+R.pts[1])%2?-1:1;b.main=i;b.reb=0;b.vx=b.vy=b.vz=0;b.lance=0;R.plan=null;ia=null;for(const q of A){q.g=null;q.vx=q.vz=0;q.x=0;q.z=q.s*(L+.5);base(q)}a.x=a.cx=a.s*R.cote*1.1;a.z=a.cz=a.s*(L+.5);R.pause=R.t+1.1;tenir();ev("service",{i})}
 function tenir(){const a=A[b.main],f=a.g&&a.g.k=="service"?clamp(1-(a.g.t-R.t)/.5):0;/* le ballon est lâché devant le pied */
  b.x=a.x+(-.18+.31*Math.min(1,f*1.4))*a.s*1;b.z=a.z-a.s*(.34+.38*Math.min(1,f*1.4));b.y=1.12+Math.sin(Math.min(1,f*1.5)*Math.PI)*.22-(f>.35?((f-.35)/.65)**2*.62:0)}

 function pas(dt){R.t+=dt;const[me,op]=A;
  if(R.e=="service"){const a=A[R.sert],me_=A[0];if(R.va&&!me_.g){mener(me_,dt,0);if(R.sert==0){me_.z=L+.5;me_.vz=0;me_.x=clamp(me_.x,-W+.3,W-.3)}}else me_.vx=me_.vz=0;if(R.sert==1&&!a.g&&R.t>R.pause){const v=viser1();a.cote=1;a.g={k:"service",t:R.t+.5,vis:{x:v.x*.8,z:v.z},ef:v.ef=="lob"||rnd()<.6?"droit":v.ef,q:.9}}
   tenir();if(a.g&&R.t>=a.g.t){const g=a.g;R.e="jeu";ev("frappe",{i:a.i,k:"pied",q:g.q,ef:g.ef,serv:1});envoyer(a.i,g.vis.x,g.vis.z,g.ef,g.q,"service",a.i?D.T:1.05);base(a)}return}
  /* le ballon */
  const z0=b.z,y0=b.y,x0=b.x;if(b.main<0){b.x+=b.vx*dt+.5*b.a*dt*dt;b.y+=b.vy*dt-.5*b.g*dt*dt;b.z+=b.vz*dt;b.vx+=b.a*dt;b.vy-=b.g*dt;
   if(z0*b.z<=0&&z0!=b.z){const f=z0/(z0-b.z),y=lerp(y0,b.y,f),x=lerp(x0,b.x,f);if(Math.abs(x)<W+.55&&y<FILET+RB*.6){b.z=z0>0?.12:-.12;b.vz*=-.1;b.vx*=.25;b.vy=Math.min(b.vy,0)*.3;b.a=0;b.g=G;b.filet=1;ev("filet",{});if(R.e=="jeu"){b.reb=9;faute("filet")}}}
   if(b.y<RB&&b.vy<0){b.y=RB;const v=-b.vy,n=apresRebond(b,b.ef,b.reb);b.vx=n.vx;b.vy=n.vy;b.vz=n.vz;b.g=G;b.a=0;if(b.vy<.7){b.vy=0;b.vx*=.97;b.vz*=.97}b.reb++;ev("rebond",{v,reb:b.reb,dedans:Math.abs(b.x)<=W+RB&&Math.abs(b.z)<=L+RB});
    if(R.e=="jeu"){const camp=b.z*A[b.par].s<0;if(b.reb==1&&(!camp||Math.abs(b.x)>W+RB||Math.abs(b.z)>L+RB))faute("dehors");else if(b.reb==2)point(b.par,"gagnant")}}
   /* le ballon finit contre les bâches */
   if(R.e!="jeu"&&Math.abs(b.z)>L+6.2&&b.z*b.vz>0){b.z=Math.sign(b.z)*(L+6.2);b.vz*=-.25}if(R.e!="jeu"&&Math.abs(b.x)>W+5.2&&b.x*b.vx>0){b.x=Math.sign(b.x)*(W+5.2);b.vx*=-.25}}
  if(R.e=="point"||R.e=="fini"){for(const a of A){if(a.g&&R.t>a.g.t+.7)a.g=null;a.cx=a.x;a.cz=a.z;bouger(a,dt,3)}if(R.e=="point"&&(R.attente-=dt)<=0)servir();return}
  if(R.e!="jeu")return;

  /* toi : tu cours tout seul vers le ballon */
  const P=R.plan;if(b.par==1&&P&&P.bon){let k,t;if(me.g&&R.arme){k=me.g.k;t=me.g.t}else if(P.R){k="retourne";t=P.R.t}else if(P.H&&R.t<P.H.t+.12){k="tete";t=Math.max(R.t,P.H.t)}else{k="pied";t=Math.max(R.t,P.F?P.F.t:R.t)}
    const p=P.en(Math.min(t,P.t2));if(!R.arme)me.cote=p.x>=me.x-.2?1:-1;[me.cx,me.cz]=place(me,p,k);
    if(R.vise&&niveau==0&&!R.arme){const o=P.R||P.F;if(R.t>o.t-.02&&R.t<P.t2-.1)armer(P.R?"retourne":"pied",R.t+.06,.38,R.vise,R.viseEf||"droit","tard")}}
   else if(b.par==0&&R.t>me.tir+.28)base(me);else if(b.par==1)base(me);
  if(me.g&&R.arme){const g=me.g,r=g.t-R.t;if(r<.16&&r>0){const p=P.en(g.t),[x,z]=place(me,p,g.k),f=Math.min(1,dt/r);me.x+=(x-me.x)*f;me.z+=(z-me.z)*f;me.vx*=.8;me.vz*=.8}else bouger(me,dt,VIT);
   if(r<=0){const p=P.en(R.t);b.x=p.x;b.y=p.y;b.z=p.z;if(g.q>.8)R.parfaits++;if(g.k=="retourne")R.retournes++;ev("frappe",{i:0,k:g.k,q:g.q,ef:g.ef,quand:g.quand});envoyer(0,g.vis.x,g.vis.z,g.ef,g.q,g.k)}}
  else if(me.g&&me.g.k=="retourne"&&R.t>=me.g.t)bouger(me,dt,.8);else mener(me,dt,D.pas);

  /* l'adversaire */
  if(ia&&b.par==0&&P.bon){const o=ia.o;op.cote=o.x>=op.x?-1:1;const[x,z]=[o.x+PLACE[ia.k][1]*op.cote,o.z+op.s*PLACE[ia.k][0]];if(R.t>ia.pret){op.cx=x;op.cz=z}const r=ia.t-R.t,d=Math.hypot(x-op.x,z-op.z);
    if(!op.g&&r<.16&&d<1.25)op.g={k:ia.k,t:ia.t};
    if(op.g&&r>0){const f=Math.min(1,dt/r);op.x+=(x-op.x)*f;op.z+=(z-op.z)*f}else bouger(op,dt,D.v);
    if(op.g&&r<=0){const v=viser1(),st=op.g;b.x=o.x;b.y=o.y;b.z=o.z;const q=ia.rate?.02:clamp(.74+rnd()*.26);ia=null;ev("frappe",{i:1,k:st.k,q,ef:v.ef});envoyer(1,v.x,v.z,v.ef,q,st.k,D.T);if(q<.1&&rnd()<.5)b.vy*=.6,R.plan=prevoir()}}
  else{if(b.par==1&&R.t>op.tir+.3||b.par==0&&!ia)base(op);bouger(op,dt,op.g&&op.g.k=="retourne"?.6:D.v*.8)}
  for(const a of A)if(a.g&&R.t>a.g.t+(a.g.k=="retourne"?.75:.45))a.g=null}
 servir();
 /* le chemin que prendrait une frappe parfaite partie du point p : n points [x, y, z], pour dessiner la visée */
 function chemin(p,vis,ef,n=24){const E=EFFETS[ef],tx=clamp(vis.x,-W+.35,W-.35),tz=clamp(vis.z,-L+.45,-2.1),d=Math.hypot(tx-p.x,tz-p.z);let T=E.T*Math.pow(Math.max(d,3)/13,ef=="lob"?.18:.6)*(ef=="lob"?1:.92),vx,vy,vz;
  for(let i=0;i<40;i++){vz=(tz-p.z)/T;vx=(tx-p.x-.5*E.a*T*T)/T;vy=(RB-p.y+.5*E.g*T*T)/T;const t=-p.z/vz;if(p.y+vy*t-.5*E.g*t*t>FILET+RB+.16)break;T*=1.045}
  return Array.from({length:n},(_,i)=>{const t=T*(i+1)/n;return[p.x+vx*t+.5*E.a*t*t,p.y+vy*t-.5*E.g*t*t,p.z+vz*t]})}
 return Object.assign(R,{pas,frapper,occasion,aller,prevoir,servir,chemin})}
export const nomPts=(a,b)=>["0","15","30","40"][a];
