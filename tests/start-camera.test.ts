import {test} from 'node:test';import assert from 'node:assert/strict';
import {startCamera} from '../src/start-camera.ts';import {gridSlot,gridYaw} from '../src/grid.ts';import {home} from '../src/track.ts';
test('countdown camera settles into the driving view before GO for every grid slot',()=>{
 for(let slot=0;slot<8;slot++){
  const kart={...gridSlot(slot),yaw:gridYaw};
  const settled=startCamera(kart,home,.6),go=startCamera(kart,home,0);
  assert.deepEqual(settled,go);assert.equal(go.fov,51);
  assert(Math.abs(go.position.x-(kart.x-9))<1e-6);assert.equal(go.position.y,4.9);
  assert.deepEqual(startCamera(kart,home,3,true),go);
  for(let t=3;t>=0;t-=.05){const view=startCamera(kart,home,t);assert(Object.values(view.position).every(Number.isFinite));assert(view.fov>=51&&view.fov<=59);}
 }
});
