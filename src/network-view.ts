import type {Race} from './race.ts';
type Sample={at:number;states:Map<string,Race['player']['state']>};
// Render a short distance behind the authoritative clock. Drawing packet
// arrivals directly produces visible 20 Hz steps on a 60 Hz screen.
export function makeNetworkView(){
 let samples:Sample[]=[],latestArrival=0,playhead=0,lastFrame=0,view:Race|null=null;
 const stamp=(race:Race)=>race.phase==='countdown'?3-race.countdown:3+race.time;
 function reset(){samples=[];view=null;lastFrame=0;}
 function push(race:Race,now:number){
  const at=stamp(race);if(samples.length&&at<samples.at(-1)!.at)reset();
  const previous=samples.at(-1);if(previous&&race.racers.some(r=>{const p=previous.states.get(r.id);return p&&Math.hypot(p.x-r.state.x,p.z-r.state.z)>8;}))reset();
  const sample={at,states:new Map(race.racers.map(r=>[r.id,{...r.state}]))};
  if(samples.at(-1)?.at===at)samples.pop();samples.push(sample);if(samples.length>12)samples.shift();latestArrival=now;
  if(!view){view={...race,racers:race.racers.map(r=>({...r,state:{...r.state}}))};playhead=at-.1;}
 }
 function render(race:Race,now:number){
  if(!view||samples.length===0||race.phase==='results')return race;
  const newest=samples.at(-1)!,dt=lastFrame?Math.min(.1,Math.max(0,(now-lastFrame)/1000)):0;lastFrame=now;
  const wanted=newest.at+Math.min(.15,Math.max(0,(now-latestArrival)/1000))-.1;
  playhead=Math.min(newest.at+.05,Math.max(playhead,playhead+dt+Math.max(-dt*.3,Math.min(dt*.3,(wanted-playhead)*.15))));
  let a=samples[0],b=a;
  for(const sample of samples){if(sample.at<=playhead)a=sample;if(sample.at>=playhead){b=sample;break;}b=sample;}
  const t=a===b?1:Math.max(0,Math.min(1,(playhead-a.at)/(b.at-a.at)));
  Object.assign(view,race,{racers:view.racers});
  for(const visual of view.racers){
   const current=race.racers.find(r=>r.id===visual.id)!;const state=visual.state;Object.assign(visual,current,{state});Object.assign(state,current.state);
   const x=a.states.get(visual.id)!,y=b.states.get(visual.id)!;
   // Recovery/teleports must snap rather than sweep across houses or the track.
   if(Math.hypot(y.x-x.x,y.z-x.z)>8)continue;
   for(const key of ['x','z','elevation','speed'] as const)state[key]=(x[key]??0)+((y[key]??0)-(x[key]??0))*t;
   state.yaw=x.yaw+Math.atan2(Math.sin(y.yaw-x.yaw),Math.cos(y.yaw-x.yaw))*t;
   if(a===b&&playhead>newest.at){const ahead=Math.min(.05,playhead-newest.at);state.x+=state.vx*ahead;state.z+=state.vz*ahead;}
  }
  view.player=view.racers.find(r=>r.id===race.player.id)!;return view;
 }
 return {push,render,reset};
}
