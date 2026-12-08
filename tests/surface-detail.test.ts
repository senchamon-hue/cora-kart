import {test} from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';import {addSurfaceDetail} from '../src/surface-detail.ts';import {makeHome} from '../src/house.ts';
test('every textured house batch gets finite UVs, including shared materials',()=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'document');const ctx={fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}};
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:()=>({width:256,height:256,getContext:()=>ctx})}});
 try{const home=makeHome();addSurfaceDetail(home);let textured=0;home.traverse(o=>{if(!(o instanceof THREE.Mesh)||!(o.material instanceof THREE.MeshStandardMaterial)||!o.material.map)return;textured++;const uv=o.geometry.getAttribute('uv');assert(uv);assert.equal(uv.count,o.geometry.getAttribute('position').count);assert(uv.array.every(Number.isFinite));});assert(textured>=4);
 const material=new THREE.MeshStandardMaterial({color:'#965741'}),root=new THREE.Group();root.add(new THREE.Mesh(new THREE.BoxGeometry(),material),new THREE.Mesh(new THREE.BoxGeometry(),material));addSurfaceDetail(root);assert(root.children.every(o=>(o as THREE.Mesh).geometry.getAttribute('uv')));
 }finally{if(previous)Object.defineProperty(globalThis,'document',previous);else Reflect.deleteProperty(globalThis,'document');}
});
