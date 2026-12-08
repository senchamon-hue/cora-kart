import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRace,stepRace,coursePoint} from '../src/race.ts';
import {useItem,stepItems,hitRacer,itemKinds,MAX_BOLTS,MAX_TRAPS,type ItemKind} from '../src/items.ts';
import {createKart,STEP,neutralInput,nearestTrack,ROAD_HALF} from '../src/physics.ts';
import {track} from '../src/track.ts';

function arena(){const race=createRace();race.phase='racing';race.time=10;for(const [i,r] of race.racers.entries()){const p=coursePoint(500+i*15,3);r.state=createKart(p,p.yaw);r.progress.previous={x:p.x,z:p.z};}race.items.boxes=[];return race;}

test('item stations stay on the road; pickups are single-slot, shared and respawn after seven seconds',()=>{
 const race=createRace();for(const b of race.items.boxes)assert(nearestTrack(b,track).distance<ROAD_HALF-1);
 race.phase='racing';race.time=10;const box=race.items.boxes[0],a=race.racers[0],b=race.racers[1];
 a.state.x=box.x+.1;a.state.z=box.z;b.state.x=box.x+.8;b.state.z=box.z;
 stepItems(race,STEP);assert(a.item);assert.equal(b.item,null);assert.equal(box.readyAt,17);
 a.item=null;a.nextPickupAt=18;race.time=16.9;stepItems(race,STEP);assert.equal(a.item,null);assert.equal(b.item,null);
 race.time=17;stepItems(race,STEP);assert(b.item);assert.equal(a.item,null);assert.equal(box.readyAt,24);
 const kept=b.item;stepItems(race,STEP);assert.equal(b.item,kept,'holding an item cannot replace it with another pickup');
});

test('all four items consume once, obey activation delay and cannot fire during countdown or results',()=>{
 for(const kind of itemKinds){const race=arena(),r=race.player;r.item=kind;r.itemReadyAt=11;
  assert.equal(useItem(race,r),false);race.time=11;assert.equal(useItem(race,r),true);assert.equal(r.item,null);assert.equal(useItem(race,r),false);assert.equal(race.items.stats.uses[kind],1);
  r.item=kind;assert.equal(useItem(race,r),false,'cooldown prevents another activation');race.time=13;race.phase='countdown';assert.equal(useItem(race,r),false);race.phase='results';assert.equal(useItem(race,r),false);
 }
});

test('shield blocks one hit; expiry, stun immunity and boost cancellation behave consistently',()=>{
 const race=arena(),r=race.player;r.item='shield';assert(useItem(race,r));r.state.speed=18;
 assert(hitRacer(race,r,'bolt'));assert.equal(r.shieldUntil,0);assert.equal(r.state.speed,18);assert.equal(race.items.stats.blocks,1);assert.equal(race.items.stats.hits,0);
 assert.equal(hitRacer(race,r,'trap'),false,'brief immunity follows a shield block');
 race.time+=.8;r.state.boosting=1;assert(hitRacer(race,r,'trap'));assert(r.state.speed<7);assert.equal(r.state.boosting,0);assert(r.stunUntil>race.time);assert.equal(hitRacer(race,r,'bolt'),false);
 race.time+=2;r.ghost=1;assert.equal(hitRacer(race,r,'bolt'),false);r.ghost=0;r.shieldUntil=race.time-.01;assert(hitRacer(race,r,'bolt'));assert.equal(race.items.stats.hits,2);
});

test('a bolt hits the nearest target along its swept path, never its owner, and is consumed by a shield',()=>{
 const race=arena(),owner=race.player,near=race.racers[5],far=race.racers[0],p=coursePoint(140);
 owner.state=createKart(p,p.yaw);owner.progress.previous={x:p.x,z:p.z};owner.item='bolt';assert(useItem(race,owner));
 for(const [r,d] of [[near,5],[far,8]] as const){r.state=createKart({x:p.x+p.tx*d,z:p.z+p.tz*d},p.yaw);r.progress.previous={x:r.state.x,z:r.state.z};r.state.speed=16;}
 near.shieldUntil=race.time+6;stepItems(race,.2);
 assert.equal(race.items.stats.blocks,1);assert.equal(near.shieldUntil,0);assert.equal(far.state.speed,16);assert.equal(owner.stunUntil,0);assert.equal(race.items.bolts.length,0);
});

test('a dropped trap arms, hits a pursuer only once, ignores its owner and expires',()=>{
 const race=arena(),owner=race.player,target=race.racers[0],p=coursePoint(140);
 owner.state=createKart(p,p.yaw);owner.progress.previous={x:p.x,z:p.z};owner.item='trap';assert(useItem(race,owner));const trap=race.items.traps[0];
 target.state=createKart(trap,p.yaw);target.progress.previous={x:trap.x,z:trap.z};target.state.speed=18;
 stepItems(race,STEP);assert.equal(race.items.stats.hits,0);assert.equal(race.items.traps.length,1);
 race.time+=.4;stepItems(race,STEP);assert.equal(race.items.stats.hits,1);assert.equal(race.items.traps.length,0);assert(target.state.speed<7);
 owner.item='trap';owner.itemReadyAt=0;owner.nextPickupAt=0;useItem(race,owner);const own=race.items.traps[0];owner.state.x=own.x;owner.state.z=own.z;owner.progress.previous={x:own.x,z:own.z};race.time+=1;stepItems(race,STEP);assert.equal(owner.stunUntil,0);
 race.time+=20;stepItems(race,STEP);assert.equal(race.items.traps.length,0);
});

test('item pools stay bounded, the countdown freezes item state, and restart clears the item world',()=>{
 const race=arena(),r=race.player;
 for(let i=0;i<MAX_TRAPS+8;i++){race.time+=2;r.item='trap';useItem(race,r);}assert.equal(race.items.traps.length,MAX_TRAPS);
 for(let i=0;i<MAX_BOLTS+3;i++){race.time+=2;r.item='bolt';useItem(race,r);}assert.equal(race.items.bolts.length,MAX_BOLTS);assert.equal(r.item,'bolt','when the pool is full the unused item is retained');
 race.phase='countdown';const before=JSON.stringify(race.items);stepItems(race,STEP);assert.equal(JSON.stringify(race.items),before);
 const fresh=createRace();assert.equal(fresh.items.traps.length,0);assert.equal(fresh.items.bolts.length,0);assert(fresh.racers.every(r=>!r.item&&r.shieldUntil===0&&r.stunUntil===0));assert.equal(fresh.items.stats.pickups,0);
});
