import type {KartState} from './physics';
import type {Race} from './race';

// Original local synthesis: no downloads, streaming or recurring services.
export function makeAudio(){
 let ctx:AudioContext|null=null,master:GainNode,engine:OscillatorNode,engineGain:GainNode,skid:OscillatorNode,skidGain:GainNode;
 let volume=.45,muted=false,lastRace:Race|null=null,lastCount='',lastLap=0,lastFinish=false,lastEvent=0,impact=0,boost=false,playing=false;
 const voices=new Set<OscillatorNode>();
 try{const saved=JSON.parse(localStorage.getItem('cora-kart-audio')??'null');if(saved){volume=Math.max(0,Math.min(1,Number(saved.volume)||0));muted=!!saved.muted;}}catch{}
 const save=()=>{try{localStorage.setItem('cora-kart-audio',JSON.stringify({volume,muted}));}catch{}};
 function unlock(){
  try{
   if(!ctx){
    ctx=new AudioContext();master=ctx.createGain();master.gain.value=muted?0:volume*.32;master.connect(ctx.destination);
    engine=ctx.createOscillator();engine.type='triangle';engine.frequency.value=65;engineGain=ctx.createGain();engineGain.gain.value=0;engine.connect(engineGain).connect(master);engine.start();
    skid=ctx.createOscillator();skid.type='sawtooth';skid.frequency.value=180;skidGain=ctx.createGain();skidGain.gain.value=0;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=650;skid.connect(filter).connect(skidGain).connect(master);skid.start();
   }
   void ctx.resume().catch(()=>{});
  }catch{/* Audio is optional; graphics and racing must remain usable. */}
 }
 function tone(freq:number,duration=.12,gain=.3,delay=0,end=freq,type:OscillatorType='sine'){
  if(!ctx||ctx.state!=='running'||muted||voices.size>=24)return;
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g).connect(master);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();};o.start(t);o.stop(t+duration+.02);
 }
 function hush(){
  if(!ctx)return;engineGain.gain.cancelScheduledValues(ctx.currentTime);engineGain.gain.value=0;skidGain.gain.cancelScheduledValues(ctx.currentTime);skidGain.gain.value=0;
  for(const o of voices){try{o.stop();}catch{}}voices.clear();
 }
 function settings(v:number,m:boolean){volume=Math.max(0,Math.min(1,v));muted=m;save();if(ctx)master.gain.setTargetAtTime(muted?0:volume*.32,ctx.currentTime,.025);}
 function update(s:KartState,race:Race|null,active:boolean){
  if(race!==lastRace){lastRace=race;lastCount='';lastLap=0;lastFinish=false;lastEvent=0;impact=0;boost=false;hush();}
  if(!active){if(playing)hush();playing=false;return;}playing=true;
  const driving=(!race||race.phase==='racing'||race.phase==='finishing')&&race?.player.finishedAt==null;
  if(ctx&&ctx.state==='running'){
   engine.frequency.setTargetAtTime(65+Math.min(31,Math.abs(s.speed))*8+(s.boosting>0?35:0),ctx.currentTime,.08);
   engineGain.gain.setTargetAtTime(driving?.12+Math.min(1,Math.abs(s.speed)/21)*.12:0,ctx.currentTime,.04);
   skid.frequency.setTargetAtTime(160+Math.abs(s.speed)*5,ctx.currentTime,.1);skidGain.gain.setTargetAtTime(driving&&s.drifting?.035:0,ctx.currentTime,.04);
  }
  if(s.impact>impact+.04&&driving)tone(95,.13,.35,0,30,'triangle');impact=s.impact;
  if(s.boosting>0&&!boost&&driving){tone(160,.28,.24,0,650,'triangle');}boost=s.boosting>0;
  if(!race)return;
  const count=race.phase==='countdown'?String(Math.ceil(race.countdown)):'go';
  if(count!==lastCount){if(count==='go'&&lastCount)tone(880,.35,.35);else if(count!=='go')tone(440,.12,.3);lastCount=count;}
  const lap=race.player.progress.lapTimes.length;
  if(lap>lastLap&&race.player.finishedAt===null){tone(660,.15,.26);tone(880,.2,.26,.15);}lastLap=lap;
  if(race.player.finishedAt!==null&&!lastFinish){[523,659,784,1046].forEach((f,i)=>tone(f,.32,.27,i*.14));}lastFinish=race.player.finishedAt!==null;
  for(const e of race.items.events){
   if(e.id<=lastEvent)continue;lastEvent=e.id;if(e.racerId!==race.player.id)continue;
   if(e.kind==='pickup'){tone(660,.1,.25);tone(990,.16,.25,.1);}
   else if(e.kind==='blocked'){tone(1200,.25,.24,0,400);}
   else if(e.kind==='hit'){tone(130,.3,.35,0,35,'sawtooth');}
   else if(e.item==='bolt')tone(900,.2,.28,0,120,'triangle');
   else if(e.item==='trap')tone(180,.12,.3,0,60,'triangle');
   else if(e.item==='shield'){tone(440,.25,.22);tone(880,.3,.18,.08);}
  }
 }
 return {unlock,update,hush,settings,get volume(){return volume;},get muted(){return muted;}};
}
