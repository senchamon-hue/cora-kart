import {coursePoint,courseProjection,courseLength} from './course.ts';
import {nearestTrack,WALL_HALF,type Point} from './physics.ts';
import {track} from './track.ts';
import type {Race,Racer} from './race.ts';

export type ItemKind='boost'|'bolt'|'trap'|'shield';
export const itemKinds:ItemKind[]=['boost','bolt','trap','shield'];
export const itemDetails:Record<ItemKind,{name:string;icon:string;color:string;help:string}>={
 boost:{name:'Boost',icon:'⚡',color:'#f7d67a',help:'A quick burst of speed. Best on a straight.'},
 bolt:{name:'Bolt',icon:'➜',color:'#8ce2ff',help:'Fire straight ahead. Aim for a kart in front.'},
 trap:{name:'Road trap',icon:'▲',color:'#ef9975',help:'Drop a cone behind you to slow a pursuer.'},
 shield:{name:'Shield',icon:'◇',color:'#a4f5c1',help:'Blocks one hit, or expires after six seconds.'},
};
export const MAX_BOLTS=12,MAX_TRAPS=24;
export type ItemBox=Point&{id:number;readyAt:number};
export type Bolt=Point&{id:number;owner:string;vx:number;vz:number;expires:number};
export type Trap=Point&{id:number;owner:string;armedAt:number;expires:number};
export type ItemEvent={id:number;kind:'pickup'|'use'|'hit'|'blocked';racerId:string;item:ItemKind;time:number};
export type ItemSystem={boxes:ItemBox[];bolts:Bolt[];traps:Trap[];events:ItemEvent[];seed:number;nextId:number;stats:{pickups:number;uses:Record<ItemKind,number>;hits:number;blocks:number}};
export function createItemSystem(seed=2026):ItemSystem{
 const boxes:ItemBox[]=[];
 for(let station=0;station<9;station++)for(const offset of [-3.4,0,3.4]){
  const p=coursePoint(72+station*courseLength/9,offset);boxes.push({id:boxes.length,x:p.x,z:p.z,readyAt:0});
 }
 return {boxes,bolts:[],traps:[],events:[],seed:seed>>>0,nextId:1,stats:{pickups:0,uses:{boost:0,bolt:0,trap:0,shield:0},hits:0,blocks:0}};
}
function random(items:ItemSystem){items.seed=(Math.imul(items.seed,1664525)+1013904223)>>>0;return items.seed/4294967296;}
function event(race:Race,r:Racer,kind:ItemEvent['kind'],item:ItemKind){
 race.items.events.push({id:race.items.nextId++,kind,item,racerId:r.id,time:race.time});if(race.items.events.length>16)race.items.events.shift();
}
function rollItem(race:Race,r:Racer):ItemKind{
 const ahead=race.racers.filter(other=>other.progress.distance>r.progress.distance).length;
 const value=random(race.items),weights=ahead>=5?[.42,.29,.10,.19]:ahead===0?[.16,.20,.35,.29]:[.28,.27,.23,.22];
 let sum=0;for(let i=0;i<4;i++){sum+=weights[i];if(value<sum)return itemKinds[i];}return 'shield';
}
export function useItem(race:Race,r:Racer){
 if((race.phase!=='racing'&&race.phase!=='finishing')||r.finishedAt!==null||r.dnf||!r.item||r.itemReadyAt>race.time||r.stunUntil>race.time||r.ghost>0)return false;
 const item=r.item,s=r.state,dx=Math.sin(s.yaw),dz=Math.cos(s.yaw);
 if(item==='boost')s.boosting=Math.max(s.boosting,1.65);
 if(item==='shield')r.shieldUntil=race.time+6;
 if(item==='bolt'){
  if(race.items.bolts.length>=MAX_BOLTS)return false;
  race.items.bolts.push({id:race.items.nextId++,owner:r.id,x:s.x+dx*2.6,z:s.z+dz*2.6,vx:dx*44,vz:dz*44,expires:race.time+3.2});
 }
 if(item==='trap'){
  const p={x:s.x-dx*3.4,z:s.z-dz*3.4};if(nearestTrack(p,track).distance>WALL_HALF-1)return false;
  if(race.items.traps.length>=MAX_TRAPS)race.items.traps.shift();
  race.items.traps.push({id:race.items.nextId++,owner:r.id,...p,armedAt:race.time+.35,expires:race.time+18});
 }
 r.item=null;r.nextPickupAt=race.time+1.2;r.itemReadyAt=race.time+1.2;race.items.stats.uses[item]++;event(race,r,'use',item);return true;
}
// Hit immunity prevents repeated hits from trapping a kart in a stun loop.
export function hitRacer(race:Race,r:Racer,item:'bolt'|'trap'){
 if(r.finishedAt!==null||r.dnf||r.ghost>0||r.immuneUntil>race.time)return false;
 if(r.shieldUntil>race.time){r.shieldUntil=0;r.immuneUntil=race.time+.7;race.items.stats.blocks++;event(race,r,'blocked',item);return true;}
 r.stunUntil=race.time+.6;r.immuneUntil=race.time+1.8;r.state.speed*=.32;r.state.vx*=.32;r.state.vz*=.32;r.state.boosting=0;r.state.drifting=false;r.state.charge=0;r.state.impact=.3;
 race.items.stats.hits++;event(race,r,'hit',item);return true;
}
function segmentHit(a:Point,b:Point,p:Point,radius:number):number|null{
 const dx=b.x-a.x,dz=b.z-a.z,ox=a.x-p.x,oz=a.z-p.z,A=dx*dx+dz*dz,C=ox*ox+oz*oz-radius*radius;
 if(C<=0)return 0;if(A<1e-9)return null;const B=2*(ox*dx+oz*dz),disc=B*B-4*A*C;if(disc<0)return null;
 const t=(-B-Math.sqrt(disc))/(2*A);return t>=0&&t<=1?t:null;
}
export function stepItems(race:Race,dt:number){
 if(race.phase!=='racing'&&race.phase!=='finishing')return;
 const items=race.items;
 for(const box of items.boxes){
  if(box.readyAt>race.time)continue;
  // A single shared box can be taken by only one racer, not by every overlapping
  // kart in roster order. Resolve ties by distance to its centre.
  const eligible=race.racers.filter(r=>r.finishedAt===null&&!r.dnf&&r.ghost<=0&&!r.item&&r.nextPickupAt<=race.time&&Math.hypot(r.state.x-box.x,r.state.z-box.z)<2.1).sort((a,b)=>Math.hypot(a.state.x-box.x,a.state.z-box.z)-Math.hypot(b.state.x-box.x,b.state.z-box.z)||a.slot-b.slot);
  const r=eligible[0];if(!r)continue;r.item=rollItem(race,r);r.itemReadyAt=race.time+.45;box.readyAt=race.time+7;items.stats.pickups++;event(race,r,'pickup',r.item);
 }
 const activeBolts:Bolt[]=[];
 for(const bolt of items.bolts){
  if(bolt.expires<=race.time)continue;
  const next={x:bolt.x+bolt.vx*dt,z:bolt.z+bolt.vz*dt};
  let hit:Racer|null=null,first=Infinity;
  for(const r of race.racers){
   if(r.id===bolt.owner||r.finishedAt!==null||r.ghost>0||r.immuneUntil>race.time)continue;
   // Sweep in relative space so a moving kart cannot pass through a fast bolt.
   const a={x:bolt.x-r.progress.previous.x,z:bolt.z-r.progress.previous.z},b={x:next.x-r.state.x,z:next.z-r.state.z};
   const t=segmentHit(a,b,{x:0,z:0},1.55);if(t!==null&&t<first){first=t;hit=r;}
  }
  if(hit){hitRacer(race,hit,'bolt');continue;}
  if(nearestTrack(next,track).distance>WALL_HALF-.5)continue;
  bolt.x=next.x;bolt.z=next.z;activeBolts.push(bolt);
 }
 items.bolts=activeBolts;
 items.traps=items.traps.filter(trap=>{
  if(trap.expires<=race.time)return false;if(trap.armedAt>race.time)return true;
  for(const r of race.racers){
   if(r.id===trap.owner||r.finishedAt!==null||r.ghost>0||r.immuneUntil>race.time)continue;
   if(segmentHit(r.progress.previous,r.state,trap,1.75)!==null&&hitRacer(race,r,'trap'))return false;
  }
  return true;
 });
}
export function useAIItem(race:Race,r:Racer){
 if(!r.item||r.itemReadyAt+.55>race.time)return;
 const s=r.state,p=courseProjection(s),future=coursePoint(p.along+35),turn=Math.abs(Math.atan2(Math.sin(future.yaw-s.yaw),Math.cos(future.yaw-s.yaw)));
 if(r.item==='boost'){if(turn<.16&&!s.offroad&&s.speed>11)useItem(race,r);return;}
 if(r.item==='shield'){if(r.shieldUntil<=race.time)useItem(race,r);return;}
 const targets=race.racers.filter(o=>o!==r&&o.finishedAt===null&&o.ghost<=0);
 if(r.item==='bolt'){
  if(targets.some(o=>{const dx=o.state.x-s.x,dz=o.state.z-s.z,ahead=dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw),lateral=dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw);return ahead>3&&ahead<48&&Math.abs(lateral)<2;}))useItem(race,r);
 }else if(r.item==='trap'){
  if(targets.some(o=>{const dx=o.state.x-s.x,dz=o.state.z-s.z,ahead=dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw),lateral=dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw);return ahead< -4&&ahead> -30&&Math.abs(lateral)<3;}))useItem(race,r);
 }
}
