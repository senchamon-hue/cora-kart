import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {makeSenchaCoupe} from '../src/sencha.ts';
import {makeKartMesh} from '../src/kart.ts';
import {createKart} from '../src/physics.ts';

test('Sencha coupe has four wheels, finite geometry and a boost-only exhaust',()=>{
 const v=makeSenchaCoupe(),s=createKart({x:10,z:20},.4);let count=0;
 v.root.traverse(o=>{if(o instanceof THREE.Mesh){const p=o.geometry.attributes.position;for(const n of p.array)assert(Number.isFinite(n));count+=(o.geometry.index?.count??p.count)/3;}});
 assert(count<20000);assert.equal(v.root.children.filter(o=>o.name==='wheel').length,4);
 const flame=v.root.children.find(o=>o.name==='boost flame')!;assert(!flame.visible);s.boosting=1;v.update(s,1/60,1);assert(flame.visible);s.boosting=0;v.update(s,1/60,2);assert(!flame.visible);
});
test('custom vehicles switch without duplication; labels follow world position',()=>{
 const v=makeKartMesh('#f00','sencha'),label=new THREE.Group();v.root.add(label);
 const coupe=v.root.children.find(o=>o.name==='Sencha black coupe')!;
 v.setRacer('cora');assert(!coupe.visible);v.setRacer('sencha');v.setColor('#0f0');assert(coupe.visible);
 v.update(createKart({x:12,z:34},.5),1/60,0);v.root.updateMatrixWorld(true);assert.equal(label.getWorldPosition(new THREE.Vector3()).x,12);assert.equal(label.getWorldPosition(new THREE.Vector3()).z,34);
 const total=v.root.children.length;v.setRacer('sencha');assert.equal(v.root.children.length,total);
});

test('alloy spoke spacing survives animation, with mirrored wheel placement',()=>{
 const v=makeSenchaCoupe(),wheels=v.root.children.filter(o=>o.name==='wheel');
 const before=wheels.map(w=>w.getObjectByName('wheel-spin')!.children.map(o=>o.rotation.x));
 const s=createKart({x:0,z:0},0);s.speed=20;v.update(s,.1,2,.5);
 wheels.forEach((w,i)=>assert.deepEqual(w.getObjectByName('wheel-spin')!.children.map(o=>o.rotation.x),before[i]));
 assert.deepEqual(wheels.map(w=>w.position.x).sort(),[-1.01,-1.01,1.01,1.01]);
 assert(v.root.getObjectByName('driver'));
});
