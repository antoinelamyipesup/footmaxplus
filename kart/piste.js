/* Foot Kart : la piste (la ligne au milieu de la route, tous les mètres environ) et les outils pour savoir où est un kart.
   s = distance depuis le départ, d = écart au milieu de la route (positif = à droite). */
/* fourches : la route se sépare en deux chemins (un à gauche, un à droite) puis se rejoint. RAMPE = longueur de la séparation. */
export const RAMPE=46,ECART=14,VOIE=5.4;
const doux=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* élan : le grand tremplin au bord d'un ravin. pente = la pente tout au bout, v = vitesse minimale en l'air, marge = on se pose un peu après le bord d'en face */
export const ELAN={long:22,haut:4.4,v:31,marge:9};
export const MARGE=5.2,/* bande d'herbe entre la route et les panneaux */TREMPLIN={long:7.5,haut:1.5,larg:2.6},GRAND={long:13,haut:2.7};/* larg = demi-largeur ; un grand tremplin prend toute la route */
export function piste(C){
 const p=C.pts,n=p.length,cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 const br=[];for(let i=0;i<n;i++)for(let k=0;k<60;k++){const t=k/60,g=j=>p[(i+j+n)%n];br.push([0,1,2].map(q=>cr(g(-1)[q],g(0)[q],g(1)[q],g(2)[q],t)))}
 let L=0;const cum=[0];for(let i=1;i<=br.length;i++){const a=br[i-1],b=br[i%br.length];L+=Math.hypot(b[0]-a[0],b[1]-a[1]);cum.push(L)}
 const N=Math.round(L),pas=L/N,P={N,L,pas,C,larg:C.larg,x:new Float32Array(N),y:new Float32Array(N),z:new Float32Array(N),tx:new Float32Array(N),tz:new Float32Array(N),k:new Float32Array(N)};
 for(let i=0,j=0;i<N;i++){const s=i*pas;while(cum[j+1]<s)j++;const f=(s-cum[j])/(cum[j+1]-cum[j]),a=br[j],b=br[(j+1)%br.length];P.x[i]=a[0]+(b[0]-a[0])*f;P.z[i]=a[1]+(b[1]-a[1])*f;P.y[i]=a[2]+(b[2]-a[2])*f}
 const m=i=>(i%N+N)%N;P.m=m;
 /* on arrondit un peu les virages, sinon ils seraient trop serrés */
 for(let t=0;t<3;t++)for(const A of[P.x,P.y,P.z]){const B=A.slice();for(let i=0;i<N;i++){let q=0;for(let j=-8;j<=8;j++)q+=B[m(i+j)];A[i]=q/17}}
 for(let i=0;i<N;i++){const a=m(i-2),b=m(i+2),u=P.x[b]-P.x[a],v=P.z[b]-P.z[a],l=Math.hypot(u,v);P.tx[i]=u/l;P.tz[i]=v/l}
 /* virage : positif = à droite */
 for(let i=0;i<N;i++){const a=m(i-3),b=m(i+3);P.k[i]=-(P.tz[a]*P.tx[b]-P.tx[a]*P.tz[b])/(6*pas)}
 P.tremplins=(C.tremplins||[]).map(([s,d,g])=>({s:s*L,...(g?{...GRAND,larg:C.larg,d:0,grand:true}:{...TREMPLIN,d:d*C.larg*.6})}));
 /* cherche le point de la piste le plus proche, en partant du dernier connu */
 P.proche=(x,z,i0)=>{let b=0,bd=1e18;if(i0==null){for(let i=0;i<N;i+=3){const q=(P.x[i]-x)**2+(P.z[i]-z)**2;if(q<bd){bd=q;b=i}}i0=b}bd=1e18;for(let j=-8;j<=8;j++){const i=m(i0+j),q=(P.x[i]-x)**2+(P.z[i]-z)**2;if(q<bd){bd=q;b=i}}return b};
 P.lieu=(x,z,i0,o)=>{const i=P.proche(x,z,i0),u=x-P.x[i],v=z-P.z[i],f=u*P.tx[i]+v*P.tz[i];o.i=i;o.s=i*pas+f;o.d=-u*P.tz[i]+v*P.tx[i];return o};
 const li=(A,s)=>{s=s/pas;const i=Math.floor(s),f=s-i;return A[m(i)]*(1-f)+A[m(i+1)]*f};
 /* de et a peuvent être une position (0 à 1) ou un point [x, z] du circuit */
 const ou=q=>typeof q=="number"?q*L:P.proche(q[0],q[1])*pas,mod=s=>(s%L+L)%L;
 P.fourches=(C.fourches||[]).map(f=>({s0:ou(f.de),s1:ou(f.a),haut:f.haut||[0,0]}));P.tunnels=(C.tunnels||[]).map(t=>({s0:ou(t.de),s1:ou(t.a),cote:t.cote||0}));
 P.fourche=s=>{s=mod(s);for(const f of P.fourches)if(s>f.s0&&s<f.s1)return f;return null};
 /* ravins : un grand vide que la route traverse. type "saut" = plus de route, on s'envole au tremplin ; type "pont" = un pont passe au-dessus.
    Le vol suit toujours la même courbe (P.vol) : on arrive toujours de l'autre côté. */
 P.ravins=(C.ravins||[]).map(r=>{const s0=ou(r.de),s1=ou(r.a),q={...r,s0,s1,saut:r.type!="pont"};if(q.saut){q.port=s1-s0+ELAN.marge;q.y0=li(P.y,s0)+ELAN.haut;q.y1=li(P.y,s0+q.port);q.H=((2*ELAN.haut/ELAN.long+.04)*q.port-(q.y1-q.y0))/4}return q});
 P.ravin=(s,m=0)=>{s=mod(s);for(const r of P.ravins)if(s>r.s0-m&&s<r.s1+m)return r;return null};
 P.trou=s=>{const r=P.ravin(s);return r&&r.saut?r:null};
 P.vol=(r,s)=>{const u=P.ecart(s,r.s0)/r.port;return r.y0+(r.y1-r.y0)*u+4*r.H*u*(1-u)};
 const ouv=(f,s)=>f?doux(0,RAMPE,s-f.s0)*doux(0,RAMPE,f.s1-s):0;
 /* bords de la route à la distance s : i = bord intérieur (0 s'il n'y a qu'une route), e = bord extérieur */
 P.bords=s=>{s=mod(s);const f=P.fourche(s),u=ouv(f,s);return{i:u*(ECART-VOIE),e:C.larg+u*(ECART+VOIE-C.larg)}};
 /* la voie où se trouve d : c = son milieu, w = sa demi-largeur */
 P.voie=(s,d)=>{const{i,e}=P.bords(s);return i>1.2?{c:(d<0?-1:1)*(i+e)/2,w:(e-i)/2,i,e}:{c:0,w:e,i,e}};
 /* fraction de −1 à 1 → écart en mètres, sur la bonne voie */
 P.frac=(s,f)=>{const{i,e}=P.bords(s);return Math.sign(f)*(i*(f?1:0)+(e-i)*Math.abs(f))};
 /* direction de la voie : elle s'écarte de la ligne du milieu à l'entrée d'une fourche */
 P.cap=(i,d)=>{let a=Math.atan2(P.tx[i],P.tz[i]);const s=i*pas;if(P.fourche(s)){const p=P.voie(s-3,d),q=P.voie(s+3,d);if(p.c&&q.c)a-=Math.atan((q.c-p.c)/6)}return a};
 const plus=(s,d)=>{const f=d&&P.fourche(s);if(!f)return 0;s=mod(s);return f.haut[d<0?0:1]*doux(.5,1,ouv(f,s))};
 P.haut=(s,d=0)=>li(P.y,s)+plus(s,d);
 /* un point du monde à partir de (s, d) */
 P.pos=(s,d,o)=>{const tx=li(P.tx,s),tz=li(P.tz,s);o.x=li(P.x,s)-tz*d;o.z=li(P.z,s)+tx*d;o.y=P.haut(s,d);o.a=Math.atan2(tx,tz);return o};
 P.ecart=(a,b)=>{let e=(a-b)%L;if(e>L/2)e-=L;if(e<-L/2)e+=L;return e};
 /* hauteur de la route, tremplins compris */
 P.sol=(s,d)=>{let h=P.haut(s,d);for(const r of P.ravins)if(r.saut){const e=P.ecart(s,r.s0);if(e>-ELAN.long&&e<=0)h+=ELAN.haut*(1+e/ELAN.long)**2;else if(e>0&&e<r.s1-r.s0)return h-80}for(const t of P.tremplins){const e=P.ecart(s,t.s);if(e>0&&e<t.long&&Math.abs(d-t.d)<t.larg+.3)h+=t.haut*(e/t.long)**1.25}return h};
 P.glace=s=>{if(!C.glace)return false;const f=((s%L+L)%L)/L;return f>C.glace[0]&&f<C.glace[1]};
 P.ponton=s=>{if(!C.ponton)return 0;const f=((s%L+L)%L)/L,[a,b]=C.ponton;return doux(a,a+.02,f)*doux(b,b-.02,f)};
 return P}
