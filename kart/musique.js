/* Foot Kart : la musique de course, composée pour le jeu et jouée note par note (aucun fichier son).
   32 mesures (environ une minute) avant de recommencer : couplet, couplet, pont, refrain.
   Sons ronds exprès (marimba, flûte, basse douce), aigus adoucis : on l'entend longtemps sans se lasser. */
export const TEMPO=138,MESURES=32;
/* mélodies en croches : 1 = do, 8 = do au-dessus ; « - » tient la note, « . » = silence */
const COUPLET=["5 . 5 6 8 - 6 5","6 - 8 . 10 - 8 .","8 - 6 4 - 6 8 .","9 - 7 5 - . 5 7","8 . 8 9 10 - 9 8","10 - 8 6 - . 6 8"],
 LEAD=[...COUPLET,"9 - 6 4 7 - 9 7","8 - - . 5 . 8 .",
  ...COUPLET,"9 - 8 6 7 - 9 11","10 - 8 . 8 - - .",
  "6 - - 8 - - 6 5","7 - - 9 - - 7 .","7 - - 5 - - 7 9","8 - - - . 6 8 9","10 - - 8 - - 6 .","9 - - 7 - - 9 .","8 - 10 - 12 - - -","12 - . 10 9 - 8 .",
  "10 . 10 . 10 9 8 .","8 . 8 . 8 6 4 .","5 . 8 . 10 - 8 .","9 - - . 7 9 . .","10 . 10 . 12 10 8 .","8 . 10 . 8 6 . 8","9 - 8 6 - 4 6 .","7 - 9 - 11 - 9 7"].map(l=>l.split(" ")),
/* accords : degré de la basse, un ou deux par mesure */
 ACC="1 6 4 5 1 6 2,5 1 1 6 4 5 1 6 2,5 1 4 5 3 6 4 5 1 1 6 4 1 5 6 4 2 5".split(" ").map(a=>a.split(",").map(Number)),
 GAMME=[0,2,4,5,7,9,11];
/* degré → demi-tons au-dessus du do */
export const demi=d=>GAMME[(d-1)%7]+12*Math.floor((d-1)/7);
/* ce qui se joue à la croche n : [instrument, demi-tons, durée en croches, force] */
export function croche(n){
 const me=Math.floor(n/8)%MESURES,i=n%8,L=LEAD[me],A=ACC[me],a=A[A.length>1&&i>3?1:0],pont=me>=16&&me<24,refrain=me>=24,E=[],x=L[i];
 if(x!="."&&x!="-"){let d=1;while(L[i+d]=="-")d++;const s=demi(+x);E.push([pont?"flute":"marimba",s+12,d,i%4?.8:1]);if(refrain)E.push(["marimba",demi(+x-2>0?+x-2:+x+5),d,.42]);if(me>=8&&me<16&&i%2==0)E.push(["flute",s,d,.4])}
 /* basse qui rebondit */
 const b=demi(a)-24;if(i==0||i==4&&A.length>1)E.push(["basse",b,1.6,1]);else if(i==3)E.push(["basse",b+(A.length>1?0:12),.8,.65]);else if(i==4)E.push(["basse",b+7,1.4,.85]);else if(i==6)E.push(["basse",b+12,.8,.7]);
 /* guitare légère à contretemps, en restant dans le grave-médium */
 if(i%2)for(const k of[0,2,4]){let s=demi(a+k);while(s>9)s-=12;E.push(["guitare",s,pont?1.4:.7,i==7?.7:1])}
 if(i==0||i==4||refrain&&i==3)E.push(["caisse",0,1,i==3?.55:1]);if(i==2||i==6)E.push(["mains",0,1,pont?.6:1]);
 E.push(["maracas",0,1,i%2?1:.5]);if(me%8==7&&i>4)E.push(["bongo",[0,0,0,0,0,7,4,0][i],1,.8]);
 return E}
/* c = contexte audio, sortie = où brancher, bruit = tampon de bruit, ton = demi-tons ajoutés */
export function orchestre(c,sortie,bruit){
 const bus=c.createGain(),doux=c.createBiquadFilter(),echo=c.createDelay(1),re=c.createGain(),me=c.createGain();
 bus.gain.value=.62;doux.type="lowpass";doux.frequency.value=5200;doux.Q.value=.3;echo.delayTime.value=60/TEMPO*.75;re.gain.value=.22;me.gain.value=.2;
 bus.connect(doux).connect(sortie);me.connect(echo);echo.connect(re).connect(echo);echo.connect(doux);
 const osc=(ty,f,t,d,v,at=.005,ec=0,vib=0)=>{const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g).connect(bus);if(ec)g.connect(me);if(vib){const l=c.createOscillator(),q=c.createGain();l.frequency.value=5.2;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(f*.006,t+.25);l.connect(q).connect(o.frequency);l.start(t);l.stop(t+d+.02)}o.start(t);o.stop(t+d+.02);return o},
  bru=(ty,fr,t,d,v)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=bruit;f.type=ty;f.frequency.value=fr;f.Q.value=.8;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(f).connect(g).connect(bus);s.start(t,(t*7.3)%.6);s.stop(t+d+.02)},
  F=n=>261.63*2**(n/12);
 const I={marimba(f,t,d,v){osc("sine",f,t,.34+d*.5,.24*v,.004,1);osc("sine",f*3,t,.1,.045*v,.002);osc("triangle",f,t,.16,.05*v)},
  flute(f,t,d,v){osc("sine",f,t,d+.14,.2*v,.035,1,d>.4);osc("triangle",f,t,d+.08,.035*v,.04)},
  guitare(f,t,d,v){osc("triangle",f,t,d+.1,.06*v,.004)},
  basse(f,t,d,v){osc("sine",f,t,d+.08,.26*v,.008);osc("triangle",f,t,d,.12*v,.006)},
  caisse(f,t,d,v){osc("sine",120,t,.17,.34*v,.003).frequency.exponentialRampToValueAtTime(46,t+.1)},
  mains(f,t,d,v){bru("bandpass",1500,t,.11,.16*v)},maracas(f,t,d,v){bru("bandpass",4600,t,.045,.05*v)},
  bongo(f,t,d,v){osc("sine",f*.9,t,.14,.2*v,.003).frequency.exponentialRampToValueAtTime(f*.7,t+.1)}};
 return{bus,jouer(n,t,D,ton=0){t+=n%2?D*.08:0;for(const[i,s,d,v]of croche(n))I[i](F(s+ton),t,d*D,v)},couper(v,t){bus.gain.setTargetAtTime(v?.62:0,t,.05)}}}
