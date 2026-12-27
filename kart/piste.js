/* Foot Kart : la piste (la ligne au milieu de la route, tous les mètres environ) et les outils pour savoir où est un kart.
   s = distance depuis le départ, d = écart au milieu de la route (positif = à droite). */
const doux=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export const MARGE=5.2,/* bande d'herbe entre la route et les panneaux */TREMPLIN={long:7.5,haut:1.5,larg:2.6};
export function piste(C){
 const p=C.pts,n=p.length,cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 const br=[];for(let i=0;i<n;i++)for(let k=0;k<60;k++){const t=k/60,g=j=>p[(i+j+n)%n];br.push([0,1,2].map(q=>cr(g(-1)[q],g(0)[q],g(1)[q],g(2)[q],t)))}
 let L=0;const cum=[0];for(let i=1;i<=br.length;i++){const a=br[i-1],b=br[i%br.length];L+=Math.hypot(b[0]-a[0],b[1]-a[1]);cum.push(L)}
 const N=Math.round(L),pas=L/N,P={N,L,pas,C,larg:C.larg,x:new Float32Array(N),y:new Float32Array(N),z:new Float32Array(N),tx:new Float32Array(N),tz:new Float32Array(N),k:new Float32Array(N)};
 for(let i=0,j=0;i<N;i++){const s=i*pas;while(cum[j+1]<s)j++;const f=(s-cum[j])/(cum[j+1]-cum[j]),a=br[j],b=br[(j+1)%br.length];P.x[i]=a[0]+(b[0]-a[0])*f;P.z[i]=a[1]+(b[1]-a[1])*f;P.y[i]=a[2]+(b[2]-a[2])*f}
 const m=i=>(i%N+N)%N;P.m=m;
 /* on arrondit un peu les virages, sinon ils seraient trop serrés */
 for(let t=0;t<3;t++)for(const A of[P.x,P.y,P.z]){const B=A.slice();for(let i=0;i<N;i++){let q=0;for(let j=-6;j<=6;j++)q+=B[m(i+j)];A[i]=q/13}}
 for(let i=0;i<N;i++){const a=m(i-2),b=m(i+2),u=P.x[b]-P.x[a],v=P.z[b]-P.z[a],l=Math.hypot(u,v);P.tx[i]=u/l;P.tz[i]=v/l}
 /* virage : positif = à droite */
 for(let i=0;i<N;i++){const a=m(i-3),b=m(i+3);P.k[i]=-(P.tz[a]*P.tx[b]-P.tx[a]*P.tz[b])/(6*pas)}
 P.tremplins=(C.tremplins||[]).map(([s,d])=>({s:s*L,d:d*C.larg*.6}));
 /* cherche le point de la piste le plus proche, en partant du dernier connu */
 P.proche=(x,z,i0)=>{let b=0,bd=1e18;if(i0==null){for(let i=0;i<N;i+=3){const q=(P.x[i]-x)**2+(P.z[i]-z)**2;if(q<bd){bd=q;b=i}}i0=b}bd=1e18;for(let j=-8;j<=8;j++){const i=m(i0+j),q=(P.x[i]-x)**2+(P.z[i]-z)**2;if(q<bd){bd=q;b=i}}return b};
 P.lieu=(x,z,i0,o)=>{const i=P.proche(x,z,i0),u=x-P.x[i],v=z-P.z[i],f=u*P.tx[i]+v*P.tz[i];o.i=i;o.s=i*pas+f;o.d=-u*P.tz[i]+v*P.tx[i];return o};
 const li=(A,s)=>{s=s/pas;const i=Math.floor(s),f=s-i;return A[m(i)]*(1-f)+A[m(i+1)]*f};
 P.haut=s=>li(P.y,s);
 /* un point du monde à partir de (s, d) */
 P.pos=(s,d,o)=>{const tx=li(P.tx,s),tz=li(P.tz,s);o.x=li(P.x,s)-tz*d;o.z=li(P.z,s)+tx*d;o.y=li(P.y,s);o.a=Math.atan2(tx,tz);return o};
 P.ecart=(a,b)=>{let e=(a-b)%L;if(e>L/2)e-=L;if(e<-L/2)e+=L;return e};
 /* hauteur de la route, tremplins compris */
 P.sol=(s,d)=>{let h=P.haut(s);for(const t of P.tremplins){const e=P.ecart(s,t.s);if(e>0&&e<TREMPLIN.long&&Math.abs(d-t.d)<TREMPLIN.larg+.3)h+=TREMPLIN.haut*(e/TREMPLIN.long)**1.25}return h};
 P.glace=s=>{if(!C.glace)return false;const f=((s%L+L)%L)/L;return f>C.glace[0]&&f<C.glace[1]};
 P.ponton=s=>{if(!C.ponton)return 0;const f=((s%L+L)%L)/L,[a,b]=C.ponton;return doux(a,a+.02,f)*doux(b,b-.02,f)};
 return P}
