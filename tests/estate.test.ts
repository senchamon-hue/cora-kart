import { test } from 'node:test';
import assert from 'node:assert/strict';
import { curve, track, estate, circuitLength, home, start, startYaw } from '../src/track.ts';
import { createKart, nearestTrack, stepKart, STEP, ROAD_HALF } from '../src/physics.ts';
import * as THREE from 'three';
import { makeRoadCurve } from '../src/track.ts';

test('reversed circuit retains the grid and faces north up Verbena Avenue, including recovery',()=>{
  const original=makeRoadCurve(estate.route.map(([x,z])=>new THREE.Vector3(x,0,z)));
  const oldSpawn=original.getPointAt(14/original.getLength());
  assert(Math.hypot(start.x-oldSpawn.x,start.z-oldSpawn.z)<.001);
  const previous=original.getTangentAt(14/original.getLength());
  assert(Math.sin(startYaw)*previous.x+Math.cos(startYaw)*previous.z<-.999);
  const recovered=nearestTrack(start,track);
  assert(recovered.tx*Math.sin(startYaw)+recovered.tz*Math.cos(startYaw)>.999);
  assert(Math.cos(startYaw)<0,'grid must head north toward the junction');
});

test('licensed estate route closes without gaps and retains all five road sections',()=>{
  assert.equal(estate.metadata.license,'ODbL-1.0');
  assert.equal(estate.segments.length,5);
  assert(circuitLength>1150&&circuitLength<1250);
  assert(curve.getPointAt(0).distanceTo(curve.getPointAt(1))<.001);
  for(let i=0;i<track.length;i++)assert(Math.hypot(track[i].x-track[(i+1)%track.length].x,track[i].z-track[(i+1)%track.length].z)<1.7);
  const distance=nearestTrack(home,track).distance;
  assert(distance>10&&distance<35,'house footprint must remain beside the road');
  assert.equal(estate.buildings.filter(b=>b.home).length,1);
});

test('corner easing stays close to the OSM road centreline',()=>{
  const osm=estate.route.map(([x,z])=>({x,z}));
  for(const p of track)assert(nearestTrack(p,osm).distance<2.1);
});

test('a validation driver traverses the complete estate with ordinary kart controls',()=>{
  const s=createKart(start,startYaw);
  let lastIndex=nearestTrack(s,track).index,progress=0,maxOffset=0,wallContacts=0;
  for(let n=0;n<12000&&progress<track.length;n++){
    const p=nearestTrack(s,track),target=track[(p.index+11)%track.length];
    const wanted=Math.atan2(target.x-s.x,target.z-s.z),error=Math.atan2(Math.sin(wanted-s.yaw),Math.cos(wanted-s.yaw));
    const targetSpeed=Math.abs(error)>.24?9:16;
    stepKart(s,{throttle:s.speed<targetSpeed,brake:s.speed>targetSpeed+2,steer:Math.max(-1,Math.min(1,-error*2.5)),drift:false},STEP,track);
    const near=nearestTrack(s,track);let moved=near.index-lastIndex;
    if(moved<-track.length/2)moved+=track.length;
    if(moved>track.length/2)moved-=track.length;
    progress+=moved;lastIndex=near.index;maxOffset=Math.max(maxOffset,near.distance);
    if(s.impact>0)wallContacts++;
  }
  assert(progress>=track.length,'must complete a full circuit');
  assert(maxOffset<ROAD_HALF,'must stay on the road throughout');
  assert.equal(wallContacts,0);
});
