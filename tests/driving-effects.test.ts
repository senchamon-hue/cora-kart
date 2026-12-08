import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {makeDrivingEffects,driftColor} from '../src/driving-effects.ts';
import {createKart} from '../src/physics.ts';
test('drift colours match boost charge thresholds; effects stay pooled and clear when inactive',()=>{
 assert.notEqual(driftColor(.64),driftColor(.65));assert.notEqual(driftColor(1.19),driftColor(1.2));
 const effects=makeDrivingEffects(),s=createKart({x:100,z:40},1);effects.update(s,0);assert(effects.root.children.every(o=>!o.visible));
 s.drifting=true;s.charge=1.4;s.boosting=1;s.speed=25;
 for(let t=0;t<4;t+=.016){effects.update(s,t);for(const o of effects.root.children){assert(o instanceof THREE.InstancedMesh);assert(o.instanceMatrix.array.every(Number.isFinite));}}
 assert.equal(effects.root.children.length,2);effects.update(s,4,true);assert.equal((effects.root.children[0] as THREE.InstancedMesh).count,12);
 s.boosting=0;s.drifting=false;effects.update(s,5);assert(effects.root.children.every(o=>!o.visible));
});
