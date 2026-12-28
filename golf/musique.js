/* Foot golf : une musique calme par parcours (guitare, piano et contrebasse, de vrais instruments enregistrés).
   Les fichiers musiques/*.mp3 sont fabriqués par outils/musique/composer.py. Une seconde est répétée avant et après la boucle, pour qu'elle s'enchaîne sans trou. */
const MARGE=1,DUREE={lac:72,foret:60,cote:96*60/98},VOLUME=.5,VOLUME_PAUSE=.22;
export function musique(ctx,sortie){
 const g=ctx.createGain();g.gain.value=0;g.connect(sortie);
 let air=null,source=null,essai=0;
 const vers=(v,t)=>{g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setTargetAtTime(v,ctx.currentTime,t)};
 const arreter=q=>{if(source){try{source.stop(ctx.currentTime+q)}catch(e){}source=null}};
 return{
  async lancer(k){if(!DUREE[k])k="lac";if(air==k&&source){vers(VOLUME,.4);return}
   air=k;const n=++essai;arreter(.5);vers(0,.15);
   try{const r=await fetch(new URL("./musiques/"+k+".mp3?v=1",import.meta.url));if(!r.ok)return;const b=await new Promise(async(ok,non)=>ctx.decodeAudioData(await r.arrayBuffer(),ok,non));
    if(n!=essai||ctx.state=="closed")return;/* on a changé de parcours ou coupé la musique entre-temps */
    source=ctx.createBufferSource();source.buffer=b;source.loop=true;source.loopStart=MARGE/2;source.loopEnd=MARGE/2+DUREE[k];source.connect(g);source.start(ctx.currentTime+.05,MARGE);vers(VOLUME,1.2)}catch(e){air=null}},
  couper(){air=null;essai++;vers(0,.12);arreter(.6)},
  baisser(b){if(air)vers(b?VOLUME_PAUSE:VOLUME,.25)},
  fin(){essai++;arreter(0)}}}
