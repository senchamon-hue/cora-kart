import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeGarage} from '../src/garage.ts';
import type * as THREE from 'three';

test('garage displays an enlarged separate driver and rotates selected vehicle',()=>{
 const old=(globalThis as any).document;let rendered:any;
 (globalThis as any).document={getElementById:()=>({getBoundingClientRect:()=>({left:300,top:40,bottom:340,width:500,height:300})})};
 const fake={domElement:{getBoundingClientRect:()=>({left:0,top:0,width:900,height:600})},setScissorTest(){},setViewport(){},setScissor(){},setClearColor(){},clear(){},render(s:any){rendered=s;}};
 try{
  const garage=makeGarage();garage.select('sencha');garage.render(fake as unknown as THREE.WebGLRenderer,1,.1);
  const portrait=rendered.children.find((o:any)=>o.name==='selection-actor');assert(portrait);assert(portrait.getObjectByName('selection-head'));
  const vehicle=rendered.children.find((o:any)=>o.children.some((c:any)=>c.name==='Sencha black coupe'));
  assert.equal(vehicle.getObjectByName('driver').visible,false,'rotating display vehicle has no seated character');
  const first=vehicle.rotation.y;garage.render(fake as unknown as THREE.WebGLRenderer,2,.5);assert(vehicle.rotation.y>first);
  garage.select('saoirse');garage.render(fake as unknown as THREE.WebGLRenderer,2.5,.1);assert(rendered.children.find((o:any)=>o.children.some((c:any)=>c.name==='Saoirse Dublin bus')));
  garage.select('cora');garage.render(fake as unknown as THREE.WebGLRenderer,3,.1);assert.equal(rendered.children.filter((o:any)=>o.name==='selection-actor').length,1);
 }finally{(globalThis as any).document=old;}
});
