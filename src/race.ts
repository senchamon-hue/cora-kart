import {applySpeedBumps} from './speed-bumps.ts';
import {launchRoad,gridYaw,gridSlot} from './grid.ts';
import {statsFor} from './vehicle-stats.ts';
import { createKart, nearestTrack, stepKart, WALL_HALF, type Input, type KartState, type Point } from './physics.ts';
import { track, obstacles } from './track.ts';
import { roster } from './roster.ts';
import {createItemSystem,stepItems,useAIItem,type ItemKind,type ItemSystem} from './items.ts';

export const TOTAL_LAPS=3, KART_RADIUS=1.25;
export const testColors=['#ef775e','#bba5ed','#64bcd0','#e7a5bd','#88b989','#e5b76b','#a9bdcd','#f7d67a'];
import {mod,courseLength,gateSpacing,coursePoint,courseProjection,gates,GATE_COUNT,gateDistance} from './course.ts';
export {courseLength,gateSpacing,coursePoint,courseProjection,gates,GATE_COUNT,gateDistance} from './course.ts';
export type RaceProgress={passed:number;distance:number;previous:Point;lapTimes:number[];lastLapAt:number};
export type RacerController='human'|'ai'|'takeover';
export type Racer={controller?:RacerController;launching?:boolean;id:string;name:string;color:string;slot:number;player:boolean;state:KartState;progress:RaceProgress;finishedAt:number|null;dnf:boolean;finishPlace:number|null;lane:number;preferredLane:number;stuck:number;bestDistance:number;recoveries:number;ghost:number;item:ItemKind|null;itemReadyAt:number;nextPickupAt:number;shieldUntil:number;stunUntil:number;immuneUntil:number};
export type Race={phase:'countdown'|'racing'|'finishing'|'results';countdown:number;time:number;racers:Racer[];player:Racer;finishOrder:string[];items:ItemSystem};
export function createRace(playerId='cora',seed=2026):Race{
  const selected=roster.find(r=>r.id===playerId)??roster[7];
  const order=[...roster.filter(r=>r.id!==selected.id),selected];
  const racers:Racer[]=order.map((r,slot)=>{
    const distance=-5-Math.floor(slot/2)*5,offset=slot%2?1.8:-1.8,p=gridSlot(slot);
    return {launching:true,id:r.id,name:r.name,color:testColors[roster.indexOf(r)],slot,player:r.id===selected.id,state:createKart(p,gridYaw,r.id),progress:{passed:0,distance,previous:{x:p.x,z:p.z},lapTimes:[],lastLapAt:0},finishedAt:null,dnf:false,finishPlace:null,lane:offset,preferredLane:(slot%4-1.5)*1.05,stuck:0,bestDistance:distance,recoveries:0,ghost:0,item:null,itemReadyAt:0,nextPickupAt:0,shieldUntil:0,stunUntil:0,immuneUntil:0};
  });
  return {phase:'countdown',countdown:3,time:0,racers,player:racers[7],finishOrder:[],items:createItemSystem(seed)};
}
export const racerController=(r:Racer):RacerController=>r.controller??(r.player?'human':'ai');
export const controllerLabel=(r:Racer)=>r.player?'YOU':racerController(r)==='human'?'HUMAN':racerController(r)==='takeover'?'AI NOW':'AI';
export const lapsCompleted=(r:Racer)=>Math.max(0,Math.floor((r.progress.passed-1)/GATE_COUNT));
export const currentLap=(r:Racer)=>Math.min(TOTAL_LAPS,lapsCompleted(r)+1);
export function standings(race:Race){return [...race.racers].sort((a,b)=>{
  if(a.finishPlace!==null||b.finishPlace!==null)return (a.finishPlace??99)-(b.finishPlace??99);
  if(a.dnf!==b.dnf)return a.dnf?1:-1;
  return b.progress.distance-a.progress.distance||a.slot-b.slot;
});}
export const playerPlace=(race:Race)=>standings(race).findIndex(r=>r.player)+1;
export function wrongWay(r:Racer){if(r.launching)return false;const p=courseProjection(r.state);return r.state.vx*p.tx+r.state.vz*p.tz< -2.5;}

// A lap requires forward crossings of every checkpoint, in order. Teleports and
// recovery never award gates. Ranking is clamped to the current valid interval.
export function updateProgress(race:Race,r:Racer,dt:number){
  if(r.finishedAt!==null)return;
  const s=r.state,p=r.progress,previous=p.previous,movement=Math.hypot(s.x-previous.x,s.z-previous.z);
  const gate=gates[p.passed%GATE_COUNT];
  const before=(previous.x-gate.x)*gate.tx+(previous.z-gate.z)*gate.tz,after=(s.x-gate.x)*gate.tx+(s.z-gate.z)*gate.tz;
  if(movement<4&&before<0&&after>=0){
    const t=-before/(after-before),x=previous.x+(s.x-previous.x)*t,z=previous.z+(s.z-previous.z)*t;
    const lateral=Math.abs((x-gate.x)*(-gate.tz)+(z-gate.z)*gate.tx);
    if(lateral<=WALL_HALF-.4){
      p.passed++;
      if(p.passed>1&&(p.passed-1)%GATE_COUNT===0){
        const crossedAt=race.time-dt+t*dt;p.lapTimes.push(crossedAt-p.lastLapAt);p.lastLapAt=crossedAt;
        if(lapsCompleted(r)>=TOTAL_LAPS){r.finishedAt=crossedAt;r.finishPlace=race.finishOrder.length+1;race.finishOrder.push(r.id);p.distance=TOTAL_LAPS*courseLength;}
      }
    }
  }
  if(movement<4&&r.finishedAt===null){
    const along=courseProjection(s).along;
    if(p.passed===0){const d=along>courseLength/2?along-courseLength:along;p.distance=Math.min(-.001,d);}
    else{
      const base=gateDistance(p.passed-1),next=gateDistance(p.passed),prior=gateDistance(p.passed-2);
      const local=mod(along-mod(base,courseLength)+courseLength/2,courseLength)-courseLength/2;
      p.distance=base+Math.max(prior-base,Math.min(next-base-.001,local));
    }
  }
  p.previous={x:s.x,z:s.z};
}
export function recoverRacer(r:Racer){
  if(r.launching&&r.progress.passed===0){const p=gridSlot(r.slot);r.state=createKart(p,gridYaw,r.id);r.progress.previous={...p};r.ghost=1;r.stuck=0;r.recoveries++;return;}
  r.launching=false;
  const p=coursePoint(r.progress.distance,r.player?0:r.preferredLane*.7);
  r.state=createKart(p,p.yaw,r.id);r.progress.previous={x:p.x,z:p.z};r.ghost=1;r.stunUntil=0;r.immuneUntil=0;r.stuck=0;r.bestDistance=r.progress.distance;r.recoveries++;
}
// Modest race pace assistance applies only to AI, based on earned course
// progress (not physical distance or a skipped checkpoint).
export function aiRacePace(gap:number){
  return 1+Math.min(.30,Math.max(0,(gap-12)/110*.30))-Math.min(.12,Math.max(0,(-gap-25)/120*.12));
}
export function aiInput(race:Race,r:Racer,dt:number,pace=1):Input{
  if(r.launching){const wanted=Math.atan2(20-r.state.x,-1.8-r.state.z),error=Math.atan2(Math.sin(wanted-r.state.yaw),Math.cos(wanted-r.state.yaw));return {throttle:r.state.speed<15,brake:false,steer:Math.max(-1,Math.min(1,-error*2.6)),drift:false};}
  const s=r.state,projection=courseProjection(s),lookahead=7+Math.max(0,s.speed)*.48;
  let desired=r.preferredLane;
  for(const other of race.racers){
    if(other===r||other.finishedAt!==null||other.ghost>0)continue;
    const dx=other.state.x-s.x,dz=other.state.z-s.z,ahead=dx*projection.tx+dz*projection.tz,lateral=dx*(-projection.tz)+dz*projection.tx;
    if(ahead>0&&ahead<13&&Math.abs(lateral)<2.7){desired=r.preferredLane>0?-2.7:2.7;break;}
  }
  r.lane+=(desired-r.lane)*Math.min(1,dt*1.5);
  const target=coursePoint(projection.along+lookahead,r.lane),future=coursePoint(projection.along+lookahead+13);
  const wanted=Math.atan2(target.x-s.x,target.z-s.z),error=Math.atan2(Math.sin(wanted-s.yaw),Math.cos(wanted-s.yaw));
  const turn=Math.abs(Math.atan2(Math.sin(future.yaw-Math.atan2(projection.tx,projection.tz)),Math.cos(future.yaw-Math.atan2(projection.tx,projection.tz))));
  const stats=statsFor(r.id);
  const speed=Math.min(s.boosting>0?stats.boost-3:stats.speed*.98*pace,turn>.60?11.5:turn>.30?15.5:32,Math.abs(error)>.48?11.5:32);
  return {throttle:s.speed<speed+.2,brake:s.speed>speed+1.8,steer:Math.max(-1,Math.min(1,-error*2.6)),drift:false};
}
// Directional contact envelope covers the length of the visible vehicles
// as well as their sides. Contacts conserve most momentum and never kick
// the kart heading around.
export function resolveKartPair(a:Racer,b:Racer){
    if(a.ghost>0||b.ghost>0||a.finishedAt!==null||b.finishedAt!==null)return;
    if(Math.abs((a.state.elevation??0)-(b.state.elevation??0))>1.1)return;
    const dx=b.state.x-a.state.x,dz=b.state.z-a.state.z,distance=Math.hypot(dx,dz);
    if(distance>=4.3)return;
    const nx=distance>.001?dx/distance:1,nz=distance>.001?dz/distance:0;
    const radius=(r:Racer)=>{
      const forward=nx*Math.sin(r.state.yaw)+nz*Math.cos(r.state.yaw);
      const length=r.id==='saoirse'?2.1:1.85;
      return Math.hypot(KART_RADIUS*Math.sqrt(Math.max(0,1-forward*forward)),length*forward);
    };
    const min=radius(a)+radius(b);
    if(distance>=min)return;
    const ma=statsFor(a.id).mass,mb=statsFor(b.id).mass,total=ma+mb;
    const push=min-distance+.002;
    a.state.x-=nx*push*mb/total;a.state.z-=nz*push*mb/total;b.state.x+=nx*push*ma/total;b.state.z+=nz*push*ma/total;
    const closing=(b.state.vx-a.state.vx)*nx+(b.state.vz-a.state.vz)*nz;
    // Zero restitution: slide apart with a small, mass-weighted impulse.
    if(closing<0){const impulse=Math.min(-closing*.9,5)/(1/ma+1/mb);a.state.vx-=nx*impulse/ma;a.state.vz-=nz*impulse/ma;b.state.vx+=nx*impulse/mb;b.state.vz+=nz*impulse/mb;}
    for(const r of [a,b]){
      const s=r.state;s.speed=Math.max(-3,s.vx*Math.sin(s.yaw)+s.vz*Math.cos(s.yaw));
      const near=nearestTrack(s,Math.abs(s.z+1.8)<7.4&&s.x<5?launchRoad:track),limit=WALL_HALF-.75;
      if(near.distance>limit){s.x=near.x+(s.x-near.x)/near.distance*limit;s.z=near.z+(s.z-near.z)/near.distance*limit;}
    }
}
export function resolveKartContacts(racers:Racer[]){
  for(let i=0;i<racers.length;i++)for(let j=i+1;j<racers.length;j++)resolveKartPair(racers[i],racers[j]);
}
export function finalizeRace(race:Race){for(const r of race.racers){if(r.finishedAt===null)r.dnf=true;r.state.speed=0;r.state.vx=0;r.state.vz=0;r.state.boosting=0;r.state.drifting=false;}race.phase='results';}
export function stepRace(race:Race,input:Input,dt:number,autoplayPlayer=false,humanInputs?:Record<string,Input>){
  if(race.phase==='results')return;
  if(race.phase==='countdown'){race.countdown=Math.max(0,race.countdown-dt);if(race.countdown<1e-6){race.phase='racing';race.countdown=0;}return;}
  race.time+=dt;
  for(const r of race.racers)if(!humanInputs?.[r.id]&&(!r.player||autoplayPlayer)&&r.finishedAt===null)useAIItem(race,r);
  const humanProgress=race.racers.filter(r=>r.finishedAt===null&&(humanInputs?Object.hasOwn(humanInputs,r.id):r.player&&!autoplayPlayer)).map(r=>r.progress.distance);
  const reference=humanProgress.length?Math.max(...humanProgress):Math.max(...race.racers.map(r=>r.progress.distance));
  for(const r of race.racers){
    r.ghost=Math.max(0,r.ghost-dt);
    if(r.finishedAt!==null){r.state.speed=0;r.state.vx=0;r.state.vz=0;continue;}
    const human=humanInputs?Object.hasOwn(humanInputs,r.id):r.player&&!autoplayPlayer;
    const pace=human?1:aiRacePace(reference-r.progress.distance);
    let control=humanInputs?.[r.id]??(human?input:aiInput(race,r,dt,pace));
    if(r.stunUntil>race.time)control={...control,throttle:false,brake:false,drift:false};
    const onSpur=r.launching||(r.state.x<5&&Math.abs(r.state.z+1.8)<7.4);
    stepKart(r.state,control,dt,onSpur?launchRoad:track,obstacles,pace);
    applySpeedBumps(r.state);
    if(onSpur&&r.state.x< -57){r.state.x=-57;r.state.vx=Math.abs(r.state.vx)*.4;r.state.speed*=.4;r.state.yaw=Math.PI/2;r.state.impact=.2;}
    if(r.launching&&r.state.x>=5){r.launching=false;r.progress.passed=1;r.progress.previous={x:r.state.x,z:r.state.z};r.bestDistance=0;r.stuck=0;}
  }
  resolveKartContacts(race.racers);
  stepItems(race,dt);
  for(const r of race.racers){
    if(r.finishedAt!==null)continue;
    if(!r.launching&&r.state.x< -6&&Math.abs(r.state.z+1.8)<7.4)r.progress.previous={x:r.state.x,z:r.state.z};
    else updateProgress(race,r,dt);
    if(!humanInputs?.[r.id]&&(!r.player||autoplayPlayer)&&!r.launching){
      if(r.progress.distance>r.bestDistance+.7){r.bestDistance=r.progress.distance;r.stuck=0;}else r.stuck+=dt;
      if(r.stuck>3.5)recoverRacer(r);
    }
  }
  // Several karts may cross within one simulation step: use interpolated crossing
  // times, rather than roster iteration order, to settle the finishing places.
  const finishers=race.racers.filter(r=>r.finishedAt!==null).sort((a,b)=>a.finishedAt!-b.finishedAt!||a.slot-b.slot);
  race.finishOrder=finishers.map(r=>r.id);finishers.forEach((r,i)=>r.finishPlace=i+1);
  const firstHuman=humanInputs?race.racers.filter(r=>humanInputs[r.id]&&r.finishedAt!==null).sort((a,b)=>a.finishedAt!-b.finishedAt!)[0]:race.player;
  if(firstHuman?.finishedAt!==null&&firstHuman){
    race.phase='finishing';
    if(race.finishOrder.length===race.racers.length||race.time-firstHuman.finishedAt!>=45)finalizeRace(race);
  }
}
