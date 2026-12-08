import {test} from 'node:test';import assert from 'node:assert/strict';
import {turnBoards} from '../src/route-guidance.ts';import {coursePoint} from '../src/course.ts';
import {nearestTrack} from '../src/physics.ts';import {track} from '../src/track.ts';
test('every sharp circuit bend has correctly facing chevrons outside the driving corridor',()=>{
 assert.equal(new Set(turnBoards.map(b=>b.corner)).size,4);
 for(const b of turnBoards){
  const a=coursePoint(b.corner-8),c=coursePoint(b.corner+8),angle=Math.atan2(Math.sin(c.yaw-a.yaw),Math.cos(c.yaw-a.yaw));
  assert.equal(b.direction,angle>0?'left':'right');
  const approach=coursePoint(b.corner-b.advance);
  assert(Math.cos(b.yaw-approach.yaw)<-.99,'board must face approaching drivers');
  for(let u=-1.6;u<=1.6;u+=.2){const p={x:b.x+Math.cos(b.yaw)*u,z:b.z-Math.sin(b.yaw)*u};assert(nearestTrack(p,track).distance>10.6);}
 }
});
