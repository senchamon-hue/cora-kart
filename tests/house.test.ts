import {test} from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';import {makeHome} from '../src/house.ts';
test('detailed home constructs valid renderable geometry for every material batch',()=>{
 const home=makeHome();home.updateMatrixWorld(true);let count=0;home.traverse(o=>{if(!(o instanceof THREE.Mesh))return;count++;assert(o.geometry instanceof THREE.BufferGeometry);assert(o.geometry.morphAttributes);const p=o.geometry.getAttribute('position');assert(p.count>0);assert(p.array.every(Number.isFinite));assert(o.geometry.getAttribute('normal'));});assert(count>5&&count<25);
});
