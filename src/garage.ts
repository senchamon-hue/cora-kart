import {makeSelectionActor} from './selection-actor.ts';
import * as THREE from 'three';
import {makeKartMesh} from './kart.ts';
import {createKart} from './physics.ts';

export function makeGarage(){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#c6e1da');
 scene.add(new THREE.HemisphereLight('#fff9e9','#728e88',2.3));const key=new THREE.DirectionalLight('#fff6df',3);key.position.set(4,8,6);scene.add(key);
 const camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(7,4.8,8);camera.lookAt(0,1.1,0);
 const floor=new THREE.Mesh(new THREE.CylinderGeometry(3.5,3.5,.15,48),new THREE.MeshStandardMaterial({color:'#91b8aa',roughness:.8}));floor.position.y=-.13;scene.add(floor);
 const vehicle=makeKartMesh('#ef775e','cora');vehicle.root.position.x=.8;scene.add(vehicle.root);
 let portrait:ReturnType<typeof makeSelectionActor>|null=null,selected='',rotation=0;
 function select(id:string){
  if(id===selected)return;selected=id;vehicle.setRacer(id);rotation=.4;
  if(portrait){scene.remove(portrait.root);portrait.dispose();portrait=null;}
  const model=vehicle.root.children.find(o=>o.visible);const driver=model?.getObjectByName('driver');
  if(driver){portrait=makeSelectionActor(id,driver);scene.add(portrait.root);driver.visible=false;}
 }
 select('cora');
 function render(renderer:THREE.WebGLRenderer,time:number,dt:number){
  const slot=document.getElementById('garage-stage');if(!slot)return;
  const rect=slot.getBoundingClientRect(),canvas=renderer.domElement.getBoundingClientRect();
  const w=rect.width,h=rect.height;if(w<1||h<1)return;
  portrait?.update(time);rotation+=dt*.32;vehicle.update(createKart({x:.8,z:0},rotation),dt,time);camera.aspect=w/h;camera.updateProjectionMatrix();
  renderer.setScissorTest(false);renderer.setViewport(0,0,canvas.width,canvas.height);renderer.setClearColor('#173b3f');renderer.clear();
  const x=rect.left-canvas.left,y=canvas.height-(rect.bottom-canvas.top);renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.setScissorTest(true);renderer.render(scene,camera);renderer.setScissorTest(false);renderer.setViewport(0,0,canvas.width,canvas.height);
 }
 return {select,render};
}
