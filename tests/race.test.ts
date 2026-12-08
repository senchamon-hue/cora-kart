import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRace,stepRace,coursePoint,courseProjection,courseLength,gates,updateProgress,currentLap,recoverRacer,standings,resolveKartContacts,KART_RADIUS,finalizeRace,type Race,type Racer} from '../src/race.ts';
import {createKart,neutralInput,STEP} from '../src/physics.ts';

function cross(race:Race,r:Racer,index:number,direction=1,offset=0,span=.5){
 const g=gates[index];
 r.progress.previous={x:g.x-g.tx*span*direction-g.tz*offset,z:g.z-g.tz*span*direction+g.tx*offset};
 r.state.x=g.x+g.tx*span*direction-g.tz*offset;r.state.z=g.z+g.tz*span*direction+g.tx*offset;
 race.time+=1;updateProgress(race,r,STEP);
}

test('eight unique racers start behind the line, with no overlap or countdown movement',()=>{
 const race=createRace('peanut'),positions=race.racers.map(r=>[r.state.x,r.state.z]);
 assert.equal(race.racers.length,8);assert.equal(new Set(race.racers.map(r=>r.id)).size,8);assert.equal(race.player.name,'Peanut');
 assert.equal(race.racers.filter(r=>r.player).length,1);
 for(const r of race.racers){assert(r.progress.distance<0);assert.equal(currentLap(r),1);}
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)assert(Math.hypot(positions[i][0]-positions[j][0],positions[i][1]-positions[j][1])>2*KART_RADIUS);
 for(let i=0;i<120;i++)stepRace(race,{throttle:true,brake:false,steer:1,drift:true},STEP);
 assert.equal(race.phase,'countdown');assert.equal(race.time,0);assert.deepEqual(race.racers.map(r=>[r.state.x,r.state.z]),positions);
 for(let i=0;i<60;i++)stepRace(race,neutralInput(),STEP);
 assert.equal(race.phase,'racing');assert.equal(race.time,0);
});

test('reverse crossings, repeated finish crossings, skipped gates and teleports cannot award laps',()=>{
 const race=createRace(),r=race.player;race.phase='racing';
 cross(race,r,0,-1);assert.equal(r.progress.passed,0);
 cross(race,r,0,1,10);assert.equal(r.progress.passed,0,'outside the course is not a valid crossing');
 cross(race,r,0,1,0,10);assert.equal(r.progress.passed,0,'teleport across the line must not count');
 cross(race,r,0);assert.equal(r.progress.passed,1);
 for(let i=0;i<5;i++){cross(race,r,0,-1);cross(race,r,0);}
 assert.equal(r.progress.passed,1);assert.equal(r.progress.lapTimes.length,0);
 cross(race,r,2);assert.equal(r.progress.passed,1,'cannot skip checkpoint 1');
 for(let gate=1;gate<12;gate++)cross(race,r,gate);
 assert.equal(r.progress.lapTimes.length,0,'all intermediary gates still need the finish crossing');
 cross(race,r,0);assert.equal(r.progress.lapTimes.length,1);assert.equal(currentLap(r),2);
});

test('recovery preserves earned lap/gate progress and cannot reward a teleported position',()=>{
 const race=createRace(),r=race.player;race.phase='racing';cross(race,r,0);cross(race,r,1);
 const passed=r.progress.passed,distance=r.progress.distance;
 const far=coursePoint(courseLength*.8);r.state.x=far.x;r.state.z=far.z;updateProgress(race,r,STEP);
 assert.equal(r.progress.distance,distance);recoverRacer(r);
 assert.equal(r.progress.passed,passed);assert.equal(r.progress.distance,distance);assert.equal(r.progress.lapTimes.length,0);assert.equal(r.state.speed,0);assert(r.ghost>0);
 const near=courseProjection(r.state),expected=coursePoint(distance);assert(Math.hypot(r.state.x-expected.x,r.state.z-expected.z)<.01);assert(near.distance<.01);
});

test('ranking uses valid distance, and finishing requires all three complete ordered laps',()=>{
 const race=createRace(),r=race.player;race.phase='racing';
 for(let i=0;i<37;i++)cross(race,r,i%12);
 assert.equal(r.progress.lapTimes.length,3);assert(r.finishedAt!==null);assert.equal(r.finishPlace,1);assert.equal(r.progress.distance,3*courseLength);
 assert.equal(standings(race)[0].id,r.id);
 finalizeRace(race);assert.equal(race.racers.filter(r=>r.dnf).length,7);assert.equal(race.phase,'results');
 const before=race.time;stepRace(race,neutralInput(),STEP);assert.equal(race.time,before);
 const fresh=createRace();assert.equal(fresh.time,0);assert.equal(fresh.finishOrder.length,0);assert.equal(fresh.player.progress.passed,0);
});

test('kart contact separates opponents, damps a rear impact and respects recovery ghosting',()=>{
 const race=createRace(),a=race.racers[0],b=race.racers[1],p=coursePoint(60);
 a.state=createKart(p,p.yaw);b.state=createKart({x:p.x+p.tx*1.5,z:p.z+p.tz*1.5},p.yaw);
 a.state.vx=p.tx*18;a.state.vz=p.tz*18;a.state.speed=18;b.state.vx=p.tx*8;b.state.vz=p.tz*8;b.state.speed=8;
 resolveKartContacts([a,b]);assert(Math.hypot(a.state.x-b.state.x,a.state.z-b.state.z)>=KART_RADIUS*2);assert(a.state.speed<18);assert(b.state.speed>8);
 a.ghost=1;b.state.x=a.state.x;b.state.z=a.state.z;const before={x:b.state.x,z:b.state.z};resolveKartContacts([a,b]);assert.deepEqual({x:b.state.x,z:b.state.z},before);
});

test('all eight AI karts complete real three-lap races, including contact and a forced recovery',()=>{
 for(const selected of ['cora','sencha']){
  const race=createRace(selected);let steps=0;
  while(race.phase!=='results'&&steps<19000){
   if(steps===4200)recoverRacer(race.racers[3]);
   stepRace(race,neutralInput(),STEP,true);steps++;
  }
  assert.equal(race.phase,'results',`${selected}: race must terminate`);assert.equal(race.finishOrder.length,8);
  for(const count of Object.values(race.items.stats.uses))assert(count>0,'AI must use all four item types during a real race');
  assert(race.items.stats.hits>0,'items must have actual gameplay effects');
  const ordered=standings(race);
  assert.deepEqual(ordered.map(r=>r.finishPlace),[1,2,3,4,5,6,7,8]);
  for(const r of race.racers){assert.equal(r.progress.passed,37);assert.equal(r.progress.lapTimes.length,3);assert.equal(r.dnf,false);assert(r.finishedAt!>180&&r.finishedAt!<310);assert(r.progress.lapTimes.every(t=>t>50));assert(r.recoveries<8);}
  for(let i=1;i<ordered.length;i++)assert(ordered[i].finishedAt!>=ordered[i-1].finishedAt!);
 }
});
