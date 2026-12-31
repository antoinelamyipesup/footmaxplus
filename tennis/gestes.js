/* Tennis foot : les gestes des joueurs (attendre, courir, frapper du pied, de la tête, faire un retourné, fêter).
   Chaque pose est une liste d'angles ; le corps glisse d'une pose à l'autre pour que rien ne saute. */
import{joueur}from"../golf/joueur.js?v=3";
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,doux=t=>{t=clamp(t);return t*t*(3-2*t)};
export function acteur(opts,s){
 const g=joueur(opts),{hip,tor,tete,bras,jam}=g.userData.os,N=[hip,tor,tete,...bras.flatMap(m=>[m[0],m[1]]),...jam.flatMap(m=>[m[0],m[1]])];
 const HIP=0,TOR=1,TET=2,BA=c=>3+(c>0?2:0),JA=c=>7+(c>0?2:0),V=new Float32Array(34),C=new Float32Array(34);V[33]=C[33]=.92;let phase=0,cap=s>0?Math.PI:0,geste=null,tourne=0,libre=1;
 const met=(i,x=0,y=0,z=0)=>{C[i*3]=x;C[i*3+1]=y;C[i*3+2]=z};
 /* a = joueur des règles, t = heure du jeu, dt = temps passé, x : {lob: moment du retourné à venir, joie, triste, porte} */
 function bouge(a,t,dt,x={}){C.fill(0);C[33]=.92;let vite=11,saut=0;const face=s>0?Math.PI:0;let but=face;
  if(a.g&&a.g!==geste)geste=a.g;if(geste&&(t>geste.t+(geste.k=="retourne"?1.05:.5)||t<geste.t-2))geste=null;
  const v=Math.hypot(a.vx,a.vz),av=-a.vz*s,co=-a.vx*s;/* av = vitesse vers le filet, co = vers sa droite à lui (x local négatif) */
  /* les pieds : attente vive, ou course dans la bonne direction */
  if(v>.7&&!x.joie){const k=clamp((v-.4)/3.2),dir=av<-1.2&&Math.abs(co)<Math.abs(av)*1.2?-1:1;phase+=dt*(5.2+v*1.55)*dir;const n=Math.sin(phase),m=Math.cos(phase);
   if(dir>0){let e=Math.atan2(-a.vx,-a.vz)-(s>0?0:Math.PI);e=Math.atan2(Math.sin(e),Math.cos(e));but=face+clamp(e,-1.25,1.25)}
   met(TOR,.2*k*(dir>0?1:-.2));met(TET,-.1*k);for(const c of[-1,1]){const u=c*n;met(JA(c),-u*.92*k-.1);met(JA(c)+1,(.25+1.15*Math.max(0,c*m*dir))*k+.1);met(BA(c),u*.8*k,0,c*.16);met(BA(c)+1,-1.25)}C[33]=.9-.02*k+Math.abs(m)*.045*k}
  else{const n=Math.sin(t*6.4);C[33]=.865+.012*n;met(TOR,.22,0,0);met(TET,-.12);for(const c of[-1,1]){met(JA(c),-.42,0,c*.17);met(JA(c)+1,.72+.03*n);met(BA(c),-.42+.04*n,0,c*.42);met(BA(c)+1,-1.05)}}
  if(x.porte){const c=-1;met(TOR,.1);met(TET,.12);for(const d of[-1,1]){met(JA(d),-.05,0,d*.06);met(JA(d)+1,.1);met(BA(d),-.62,0,-d*.12);met(BA(d)+1,-.85)}C[33]=.915}
  /* on se prépare au retourné : dos au filet, genoux pliés, les yeux au ciel */
  const r=x.lob!=null?t-x.lob:9;if(r>-.75&&r<0&&(!geste||geste.k=="retourne")){but=face+Math.PI*doux((r+.75)/.35);const q=doux((r+.6)/.3);met(TOR,-.12*q);met(TET,-.75*q);for(const c of[-1,1]){met(BA(c),-.3-1.1*q,0,c*.9*q)}if(v<1.5)C[33]=.92-.14*q}
  if(geste&&!x.joie){const u=t-geste.t,c=-s*(a.cote||1),k=geste.k;
   if(k=="pied"||k=="service"){vite=38;but=face-c*.10;const w=k=="service"?u>-.42:u>-.3;if(w){const re=doux((u+.32)/.18),fr=doux((u+.115)/.12),su=doux(u/.14),fi=doux((u-.12)/.3);
      met(HIP,-.10*fr*(1-fi),c*(.35*re-.7*fr)*(1-fi),0);met(TOR,.12+(.06*re-.30*fr)*(1-fi),-c*(.3*re-.75*fr)*(1-fi));met(TET,.1);
      met(JA(c),(.75*re-2.16*fr-.42*su)*(1-fi)-.15*fi,0,c*.06);met(JA(c)+1,(1.25*re*(1-fr)+.08)*(1-fi)+.3*fi);met(JA(-c),(-.18+.22*fr)*(1-fi),0,-c*.05);met(JA(-c)+1,.22);
      met(BA(-c),-.5*re-.55*fr*(1-fi),0,-c*(.45+.75*re)*(1-fi*.6));met(BA(-c)+1,-.5);met(BA(c),.55*fr*(1-fi),0,c*(.4+.35*re)*(1-fi*.6));met(BA(c)+1,-.45);C[33]=.9+.03*fr*(1-fi)}}
   else if(k=="tete"){vite=34;const h=Math.max(0,(geste.y||1.75)-1.70);if(u<-.16)C[33]=.8;else{const e=1-(u/.2)**2;saut=u<.2?Math.max(0,e)*(h+.05):0;C[33]=.92-(u>.2?.08*(1-doux((u-.2)/.2)):0)}
     const ar=doux((u+.3)/.17),fr=doux((u+.09)/.1),fi=doux((u-.1)/.25);met(HIP,(-.12*ar+.2*fr)*(1-fi));met(TOR,(-.42*ar+.86*fr)*(1-fi)+.15*fi);met(TET,(-.35*ar+.62*fr)*(1-fi));for(const d of[-1,1]){met(JA(d),(.35*ar-.5*fr)*(1-fi)-.15,0,d*.08);met(JA(d)+1,(.9*ar-.5*fr)*(1-fi)+.25);met(BA(d),(-.7*ar+1.0*fr)*(1-fi),0,d*(.35+.75*ar)*(1-fi*.7));met(BA(d)+1,-.9)}}
   else{/* le retourné : le corps bascule à l'horizontale, les jambes font des ciseaux au-dessus de la tête, puis on tombe sur le dos et on se relève */
     vite=u<.25?40:15;const f=doux((u+.27)/.25),ch=doux((u-.1)/.3),de=doux((u-.52)/.45),c2=-c;but=face+Math.PI*(1-doux((u-.6)/.35));
     met(HIP,(-1.62*f+.12*ch)*(1-de));C[33]=lerp(lerp(lerp(.76,1.29,f),.27,ch),.9,de);
     met(TOR,(.25*f)*(1-de));met(TET,(.35*f-.2*ch)*(1-de));const ci=doux((u+.1)/.1),ap=doux((u-.02)/.2);
     met(JA(c2),(.2*f-1.72*ci+.75*ap-.1*ch)*(1-de),0,c2*.05);met(JA(c2)+1,(.95*f-.9*ci+.5*ap)*(1-de)+.1);met(JA(c),(-1.35*f+1.25*ci-.35*ch)*(1-de),0,c*.1);met(JA(c)+1,(.5*f+.35*ci)*(1-de)+.1);
     for(const d of[-1,1]){met(BA(d),(.45*f+.25*ch)*(1-de),0,d*(1.15*f+.15*ch)*(1-de)+d*.1);met(BA(d)+1,-.35)}}}
  if(x.joie){const q=Math.abs(Math.sin(t*5.6+s));saut=q*.3*x.joie;vite=20;for(const c of[-1,1]){met(BA(c),0,0,c*(2.55+.2*Math.sin(t*11)));met(BA(c)+1,-.2);met(JA(c),-.45*q);met(JA(c)+1,.9*q)}met(TOR,-.08);C[33]=.92}
  if(x.triste&&!geste){vite=6;met(TOR,.38);met(TET,.5);for(const c of[-1,1]){met(BA(c),-.1,0,c*.08);met(BA(c)+1,-.15);met(JA(c),-.05,0,c*.05);met(JA(c)+1,.1)}C[33]=.91}
  const m=1-Math.exp(-dt*vite);for(let i=0;i<34;i++)V[i]+=(C[i]-V[i])*m;N.forEach((o,i)=>o.rotation.set(V[i*3],V[i*3+1],V[i*3+2]));hip.position.y=V[33]+saut;
  let e=but-cap;e=Math.atan2(Math.sin(e),Math.cos(e));cap+=e*(1-Math.exp(-dt*(geste&&geste.k=="retourne"||r>-.8&&r<.5?17:12)));g.rotation.y=cap;g.position.set(a.x,0,a.z)}
 return{g,bouge,zero(){geste=null;cap=s>0?Math.PI:0}}}
