/* Foot golf : une petite musique originale, joyeuse et légère (ukulélé, marimba, sifflet, shaker), jouée note par note par le téléphone. Un air différent par parcours. */
const F=n=>440*2**((n-69)/12);
/* accords : [basse, notes du ukulélé] ; mélodies en croches (0 = silence), 4 mesures par ligne */
const AIRS={
 lac:{bpm:108,ac:[[48,[67,72,76]],[43,[67,71,74]],[45,[69,72,76]],[41,[69,72,77]],[48,[67,72,76]],[43,[67,71,74]],[41,[69,72,77]],[43,[67,71,74]]],
  A:[76,0,79,76,84,0,79,0, 74,0,79,74,83,0,79,0, 72,0,76,72,81,0,79,76, 77,0,81,79,77,0,76,0, 76,0,79,76,84,0,83,84, 86,0,83,79,74,0,79,0, 81,0,77,81,84,0,81,0, 79,0,0,83,79,0,0,0],
  B:[84,0,0,83,81,0,79,0, 79,0,0,76,74,0,71,0, 72,74,76,0,81,0,76,0, 77,76,74,0,72,0,0,0, 84,0,0,83,81,0,79,0, 83,0,0,81,79,0,74,0, 77,79,81,0,84,0,81,0, 83,0,79,0,0,0,0,0]},
 foret:{bpm:100,ac:[[50,[66,69,74]],[47,[66,71,74]],[43,[67,71,74]],[45,[64,69,73]],[50,[66,69,74]],[47,[66,71,74]],[43,[67,71,74]],[45,[64,69,73]]],
  A:[78,0,81,0,86,0,85,83, 81,0,78,0,74,0,0,0, 79,0,83,0,86,0,83,79, 81,0,76,0,73,0,0,0, 78,0,81,0,86,0,85,86, 90,0,86,0,83,0,0,0, 83,81,79,0,78,0,76,0, 74,0,0,0,0,0,0,0],
  B:[74,76,78,0,81,0,78,0, 83,0,81,0,78,0,0,0, 79,81,83,0,86,0,83,0, 85,0,83,0,81,0,0,0, 86,0,85,0,83,0,81,0, 78,0,81,0,83,0,0,0, 79,0,78,0,76,0,79,0, 78,0,76,0,74,0,0,0]},
 cote:{bpm:104,ac:[[41,[65,69,72]],[46,[65,70,74]],[48,[64,67,72]],[41,[65,69,72]],[50,[65,69,74]],[46,[65,70,74]],[48,[64,67,72]],[41,[65,69,72]]],
  A:[72,0,77,0,0,79,81,0, 82,0,81,79,0,77,0,0, 79,0,76,0,0,79,84,0, 81,0,0,77,0,0,0,0, 81,0,81,0,0,79,77,0, 79,0,77,74,0,70,0,0, 72,0,76,0,0,79,76,0, 77,0,0,0,0,0,0,0],
  B:[84,0,0,81,0,0,77,0, 82,0,0,79,0,0,74,0, 79,0,0,76,0,0,72,0, 77,0,79,0,81,0,0,0, 86,0,0,84,0,0,81,0, 82,0,0,81,0,0,79,0, 79,0,81,0,79,0,76,0, 77,0,0,0,0,0,0,0]}};
export function musique(ctx,sortie){
 const g=ctx.createGain(),pb=ctx.createBiquadFilter();g.gain.value=0;pb.type="lowpass";pb.frequency.value=5200;g.connect(pb).connect(sortie);
 /* corde pincée (ukulélé) : une vibration qui s'éteint, calculée une fois par note */
 const cordes={},corde=n=>{if(cordes[n])return cordes[n];const sr=ctx.sampleRate,N=Math.round(sr/F(n)),L=Math.floor(sr*1.1),b=ctx.createBuffer(1,L,sr),d=b.getChannelData(0);let p=0;for(let i=0;i<N;i++){p=p*.55+(Math.random()*2-1)*.45;d[i]=p*1.6}for(let i=N;i<L;i++)d[i]=(d[i-N]*.5+d[i-N+1]*.5)*.9945;for(let i=0;i<L;i++)d[i]*=Math.min(1,(L-i)/2400);return cordes[n]=b};
 const br=ctx.createBuffer(1,ctx.sampleRate*.2,ctx.sampleRate);{const d=br.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const jouer=(b,t,v,f=0)=>{const s=ctx.createBufferSource(),a=ctx.createGain();s.buffer=b;a.gain.setValueAtTime(v,t);if(f){const q=ctx.createBiquadFilter();q.type="highpass";q.frequency.value=f;a.gain.exponentialRampToValueAtTime(.0005,t+.055);s.connect(q).connect(a);s.start(t);s.stop(t+.07)}else{s.connect(a);s.start(t)}a.connect(g)};
 const osc=(n,t,d,v,ty,att=.004)=>{const o=ctx.createOscillator(),a=ctx.createGain();o.type=ty;o.frequency.value=F(n);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+att);a.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(a).connect(g);o.start(t);o.stop(t+d+.02);return o};
 const marimba=(n,t,v)=>{osc(n,t,.5,v,"sine");osc(n+24,t,.12,v*.22,"sine")};
 const siffle=(n,t,d,v)=>{const o=osc(n+12,t,d,v,"sine",.05),l=ctx.createOscillator(),k=ctx.createGain();l.frequency.value=5.6;k.gain.value=F(n+12)*.007;l.connect(k).connect(o.frequency);l.start(t+.12);l.stop(t+d)};
 let air=null,pas=0,prochain=0,tm=0;
 /* un passage de 64 croches ; l'ordre change pour ne pas lasser : A au marimba, A au sifflet, B, puis une respiration sans mélodie */
 const ORDRE=["A","a","B","-","b","A","B","-"];
 function note(i,t){const c=60/air.bpm/2,m=i%64,mes=m>>3,te=m%8,o=ORDRE[(i>>6)%ORDRE.length],[ba,ac]=air.ac[mes];
  if(te==0||te==4)osc(te?ba+7:ba,t,.42,.2,"triangle");
  const bal={0:.13,2:.10,3:.06,5:.08,6:.10}[te];if(bal)ac.forEach((n,k)=>jouer(corde(n),t+(te%4==3?ac.length-1-k:k)*.012,bal));
  jouer(br,t,te%2?.030:.016,7000);if(te==2||te==6)jouer(br,t,.05,2600);
  if(o!="-"){const L=air[o.toUpperCase()],n=L[m];if(n){let d=1;while(m+d<64&&!L[m+d]&&d<4)d++;if(o==o.toLowerCase())siffle(n-12,t,Math.max(.22,d*c*.95),.05);else{marimba(n,t,.13);if(o=="B")marimba(n-12,t,.05)}}}
  else if(te%2==0)marimba(ac[(te/2+mes)%ac.length]+(te==6?12:0),t,.05)}
 function tic(){if(!air||ctx.state!="running")return;const c=60/air.bpm/2;if(prochain<ctx.currentTime)prochain=ctx.currentTime+.06;while(prochain<ctx.currentTime+.5){note(pas,prochain+(pas%2?c*.12:0));pas++;prochain+=c}}
 return{lancer(k){const a=AIRS[k]||AIRS.lac;if(a!=air){air=a;pas=0;prochain=ctx.currentTime+.15}g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setTargetAtTime(.62,ctx.currentTime,.4);clearInterval(tm);tm=setInterval(tic,120);tic()},
  couper(){if(air)g.gain.setTargetAtTime(0,ctx.currentTime,.15);clearInterval(tm);tm=0;air=null},baisser(b){if(air)g.gain.setTargetAtTime(b?.28:.62,ctx.currentTime,.25)},fin(){clearInterval(tm)},_note:(a,i,t)=>{air=AIRS[a];note(i,t)},_g:g}}
