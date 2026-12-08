import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {makeCoraTrike} from '../src/cora.ts';
import {makeKartMesh} from '../src/kart.ts';
import {createKart} from '../src/physics.ts';

test('Cora trike has three wheels, finite compact geometry and two boost-only flames',()=>{
 const visual=makeCoraTrike(),s=createKart({x:12,z:34},.8);let triangles=0,meshes=0;
 visual.root.traverse(o=>{if(o instanceof THREE.Mesh){meshes++;const p=o.geometry.attributes.position;for(const n of p.array)assert(Number.isFinite(n));triangles+=(o.geometry.index?.count??p.count)/3;}});
 assert.equal(visual.root.children.filter(o=>o.name==='wheel').length,3);assert(triangles<18000);assert(meshes<30);
 const flames=visual.root.children.filter(o=>o.name==='rocket flame');assert.equal(flames.length,2);assert(flames.every(o=>!o.visible));
 s.boosting=1;visual.update(s,1/60,2,1,true);assert(flames.every(o=>o.visible));assert.equal(visual.root.position.x,12);assert.equal(visual.root.rotation.y,.8);
 s.boosting=0;visual.update(s,1/60,3,0,false);assert(flames.every(o=>!o.visible));
});
test('changing racer switches Cora model while retaining kart identity and update interface',()=>{
 const visual=makeKartMesh('#fff','cora');assert(visual.root.children.find(o=>o.name==='Cora rocket trike')?.visible);
 visual.setRacer('caroline');assert.equal(visual.root.children.find(o=>o.name==='Cora rocket trike')?.visible,false);
 visual.setRacer('cora');assert.equal(visual.root.children.length,3);visual.update(createKart({x:0,z:0},0),1/60,0);visual.setColor('#f00');
});
