import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makePeanutHotdog} from './peanut.ts';
import {makeCarolineLeaf} from './caroline.ts';
import {makeSeanRangeRover} from './sean.ts';
import {makeKeelinJeep} from './keelin.ts';
import {makeEllieDonut} from './ellie.ts';
import {makeSaoirseBus} from './saoirse.ts';
import {makeSenchaCoupe} from './sencha.ts';
import {makeCoraTrike} from './cora.ts';
import type {KartState} from './physics.ts';

// Shared engineering kart, with temporary identification colours. Family vehicle
// shapes and seated character models remain separate, reference-driven assets.
function makeTestKart(color='#ef775e'){
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);
  const dark=new THREE.MeshStandardMaterial({color:'#183b3f',roughness:.8}),paint=new THREE.MeshStandardMaterial({color,roughness:.6}),white=new THREE.MeshStandardMaterial({color:'#fff4d9',roughness:.7});
  const parts=new Map<THREE.Material,THREE.BufferGeometry[]>();
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,m:THREE.Material,tilt=0)=>{
    const g=new THREE.BoxGeometry(w,h,d).rotateX(tilt).translate(x,y,z);if(!parts.has(m))parts.set(m,[]);parts.get(m)!.push(g);
  };
  box(0,.52,0,1.85,.28,3.25,dark);box(0,.82,.15,1.75,.52,2.55,paint);box(0,.91,1.12,1.65,.22,.85,white);
  box(0,.65,1.68,2.25,.18,.16,dark);box(0,.65,-1.68,2.25,.18,.16,dark);
  box(0,1.05,-.53,.88,.21,.75,dark);box(0,1.42,-.87,.93,.8,.19,dark,-.12);
  box(0,1.6,-1.43,2.15,.12,.42,white);box(-.65,1.23,-1.43,.12,.68,.12,dark);box(.65,1.23,-1.43,.12,.68,.12,dark);
  box(0,1.15,.45,.09,.65,.09,dark,-.6);
  parts.get(dark)!.push(new THREE.TorusGeometry(.26,.045,6,16).rotateX(-.6).translate(0,1.44,.32));
  for(const [material,geometry] of parts){const m=new THREE.Mesh(mergeGeometries(geometry)!,material);m.castShadow=true;m.receiveShadow=true;body.add(m);for(const g of geometry)g.dispose();}
  const wheels:THREE.Group[]=[];
  for(const x of [-1.1,1.1])for(const z of [-1.05,1.07]){
    const wheel=new THREE.Group();wheel.position.set(x,.48,z);root.add(wheel);wheels.push(wheel);
    for(const [radius,width,mat] of [[.47,.4,dark],[.24,.42,white]] as const){const tyre=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,width,12).rotateZ(Math.PI/2),mat);tyre.castShadow=true;wheel.add(tyre);}
  }
  const flameMaterial=new THREE.MeshBasicMaterial({color:'#a8f8ef'}),flame=new THREE.Mesh(new THREE.ConeGeometry(.3,1.5,7),flameMaterial);flame.position.set(0,.65,-2.2);flame.rotation.x=-Math.PI/2;root.add(flame);flame.visible=false;
  let spin=0,lastColor=color;
  function update(s:KartState,dt:number,time:number,steer=0,ghost=false){
    root.position.set(s.x,0,s.z);root.rotation.y=s.yaw;body.rotation.z=THREE.MathUtils.lerp(body.rotation.z,steer*Math.abs(s.speed)*.004,1-Math.exp(-9*dt));body.position.y=Math.abs(s.speed)>.5?Math.sin(time*32)*.015:0;
    spin+=s.speed*dt/.47;
    for(const wheel of wheels){wheel.rotation.y=wheel.position.z>0?-steer*.32:0;for(const tyre of wheel.children)tyre.rotation.x=spin;}
    flame.visible=s.boosting>0;flame.scale.setScalar(.8+Math.sin(time*80)*.2);
    for(const m of [dark,paint,white]){m.transparent=ghost;m.opacity=ghost?.55:1;m.depthWrite=!ghost;}
  }
  return {root,update,setColor:(value:string)=>{if(value!==lastColor){paint.color.set(value);lastColor=value;}}};
}

export function makeKartMesh(color='#ef775e',racerId=''){
 const root=new THREE.Group(),test=makeTestKart(color);root.add(test.root);
 const custom=new Map<string,ReturnType<typeof makeCoraTrike>>();let active=test;
 function setRacer(id:string){
  if((id==='cora'||id==='sencha'||id==='saoirse'||id==='ellie'||id==='keelin'||id==='sean'||id==='caroline'||id==='peanut')&&!custom.has(id)){const model=id==='peanut'?makePeanutHotdog():id==='caroline'?makeCarolineLeaf():id==='sean'?makeSeanRangeRover():id==='keelin'?makeKeelinJeep():id==='ellie'?makeEllieDonut():id==='cora'?makeCoraTrike():id==='saoirse'?makeSaoirseBus():makeSenchaCoupe();custom.set(id,model);root.add(model.root);}
  test.root.visible=!custom.has(id);for(const [name,model] of custom)model.root.visible=name===id;active=custom.get(id)??test;
 }
 setRacer(racerId);
 return {root,setRacer,setColor:test.setColor,update:(s:KartState,dt:number,time:number,steer=0,ghost=false)=>{root.position.set(s.x,s.elevation??0,s.z);root.rotation.y=s.yaw;active.update({...s,x:0,z:0,yaw:0},dt,time,steer,ghost);}};
}
