import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {makeSaoirseBus} from '../src/saoirse.ts';
import {makeKartMesh} from '../src/kart.ts';
import {createKart} from '../src/physics.ts';

test('Saoirse bus has four wheels, bounded finite geometry and working boost',()=>{
 const v=makeSaoirseBus(),s=createKart({x:20,z:30},.8);let tris=0;
 v.root.traverse(o=>{if(o instanceof THREE.Mesh){const p=o.geometry.attributes.position;for(const n of p.array)assert(Number.isFinite(n));tris+=(o.geometry.index?.count??p.count)/3;}});assert(tris<18000);
 assert.equal(v.root.children.filter(o=>o.name==='wheel').length,4);assert(v.root.getObjectByName('driver'));
 const flame=v.root.getObjectByName('boost flame')!;assert(!flame.visible);s.boosting=1;v.update(s,1/60,2);assert(flame.visible);assert.equal(v.root.position.z,30);
 const wrapper=makeKartMesh('#f00','saoirse');assert(wrapper.root.getObjectByName('Saoirse Dublin bus')?.visible);wrapper.setRacer('cora');assert.equal(wrapper.root.getObjectByName('Saoirse Dublin bus')?.visible,false);wrapper.setRacer('saoirse');assert(wrapper.root.getObjectByName('Saoirse Dublin bus')?.visible);
});
