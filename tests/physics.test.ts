import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createKart, stepKart, neutralInput, nearestTrack, STEP, WALL_HALF } from '../src/physics.ts';

const square=[{x:0,z:0},{x:0,z:1000},{x:1000,z:1000},{x:1000,z:0}];
test('accelerates, coasts and brakes without exceeding ordinary top speed',()=>{
  const s=createKart({x:0,z:10},0),i=neutralInput();i.throttle=true;
  for(let n=0;n<300;n++)stepKart(s,i,STEP,square);
  assert(s.z>80);assert(s.speed>=20&&s.speed<=21.1);
  i.throttle=false;i.brake=true;for(let n=0;n<60;n++)stepKart(s,i,STEP,square);
  assert(s.speed<1);
  for(let n=0;n<120;n++)stepKart(s,i,STEP,square);
  assert(s.speed<0&&s.speed>=-5);
});
test('steering needs motion and reverses correctly when backing up',()=>{
  const s=createKart({x:0,z:20},0),i=neutralInput();i.steer=1;stepKart(s,i,STEP,square);assert.equal(s.yaw,0);
  s.speed=10;stepKart(s,i,STEP,square);assert(s.yaw<0);
  s.yaw=0;s.speed=-3;stepKart(s,i,STEP,square);assert(s.yaw>0);
});
test('only a charged, deliberate drift release awards a temporary boost',()=>{
  const s=createKart({x:0,z:20},0),i={throttle:true,brake:false,steer:1,drift:true};s.speed=14;
  for(let n=0;n<42;n++)stepKart(s,i,STEP,square);
  assert(s.charge>=.65);i.drift=false;stepKart(s,i,STEP,square);assert(s.boosting>0);
  for(let n=0;n<120;n++){i.steer=0;stepKart(s,i,STEP,square);}assert.equal(s.boosting,0);
  const short=createKart({x:0,z:20},0);short.speed=14;i.drift=true;i.steer=1;stepKart(short,i,STEP,square);i.drift=false;stepKart(short,i,STEP,square);assert.equal(short.boosting,0);
});
test('continuous barriers contain a kart during sustained full-throttle collision',()=>{
  const s=createKart({x:0,z:20},Math.PI/2),i=neutralInput();i.throttle=true;
  for(let n=0;n<600;n++)stepKart(s,i,STEP,square);
  assert(nearestTrack(s,square).distance<=WALL_HALF-.74);assert(Number.isFinite(s.x));
});
test('obstacles reject penetration and grass slows the kart',()=>{
  const s=createKart({x:0,z:20},0);s.speed=20;s.vz=20;
  stepKart(s,neutralInput(),STEP,square,[{x:0,z:20.5,radius:.7}]);assert(Math.hypot(s.x,s.z-20.5)>=1.499);
  const grass=createKart({x:7.4,z:20},0);grass.speed=21;
  for(let n=0;n<60;n++)stepKart(grass,{...neutralInput(),throttle:true},STEP,square);
  assert(grass.offroad);assert(grass.speed<=9.01);
});

test('wall rebound turns a throttling kart away and clears the barrier',()=>{
  for(const side of [-1,1])for(const reverse of [false,true]){
    const s=createKart({x:side*8.4,z:200},side*Math.PI/2+(reverse?Math.PI:0));
    s.speed=reverse?-9:9;s.vx=side*9;
    const input={...neutralInput(),throttle:!reverse,brake:reverse};
    stepKart(s,input,STEP,square);
    assert(s.vx*side < -4,'impact gives inward velocity');
    assert(Math.sin(s.yaw)*Math.sign(s.speed)*side<0,'driven heading points inward');
    assert(s.impact>0);
    for(let n=0;n<20;n++)stepKart(s,input,STEP,square);
    assert(nearestTrack(s,square).distance<7.8,'continued input clears the wall');
  }
});
test('glancing wall bumps retain forward momentum and cancel boost/drift',()=>{
  const s=createKart({x:8.4,z:200},Math.atan2(4,14));
  s.speed=Math.hypot(4,14);s.vx=4;s.vz=14;s.boosting=1;s.charge=1;
  stepKart(s,{...neutralInput(),throttle:true},STEP,square);
  assert(s.vx<0);assert(s.vz>12);assert(s.speed>12);
  assert.equal(s.boosting,0);assert.equal(s.charge,0);assert.equal(s.drifting,false);
});
