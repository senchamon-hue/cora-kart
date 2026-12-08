import {test} from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
import {makeLandmarks} from '../src/landmarks.ts';import {nearestTrack} from '../src/physics.ts';import {track} from '../src/track.ts';
test('inn terrace and school crowd are present behind the course boundary',()=>{
 const root=makeLandmarks(),school=root.getObjectByName('Bayside school')!,inn=root.getObjectByName('Bayside Inn')!;
 assert.deepEqual(root.userData.spectators,{schoolChildren:24,schoolAdults:3,innGuests:6,innTables:3});
 assert(school.getObjectByName('school race spectators'));assert(inn.getObjectByName('Bayside Inn outdoor seating'));
 root.updateMatrixWorld(true);
 for(const [group,points] of [[school,[[-32,18.3],[0,18.3],[31,19.2]]],[inn,[[-6.2,-12.9],[0,-12.9],[6.2,-12.9]]]] as const){
  for(const [x,z] of points){const p=group.localToWorld(new THREE.Vector3(x,0,z));assert(nearestTrack(p,track).distance>10,`${group.name} spectator enters road`);}
 }
});
