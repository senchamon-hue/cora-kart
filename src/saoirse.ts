import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import type {KartState} from './physics.ts';

export function makeSaoirseBus(){
 const root=new THREE.Group(),body=new THREE.Group(),driver=new THREE.Group();root.name='Saoirse Dublin bus';driver.name='driver';root.add(body);body.add(driver);
 const mat=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.65});
 const yellow=mat('#f8cd32'),navy=mat('#245499'),glass=mat('#24404b'),silver=mat('#cddad9'),rubber=mat('#1c292f'),white=mat('#fff7dc'),red=mat('#e05f4c'),skin=mat('#f1c7b1'),pink=mat('#db74a1'),pinkLight=mat('#ed9fbd'),lip=mat('#b66c83'),iris=mat('#729bab'),top=mat('#5ab9cc');
 const gold=mat('#f4c64e'),jewel=mat('#dc4f98');gold.metalness=.65;gold.roughness=.3;
 const materials=[gold,jewel,yellow,navy,glass,silver,rubber,white,red,skin,pink,pinkLight,lip,iris,top];
 const parts=new Map<THREE.Material,THREE.BufferGeometry[]>(),actorParts=new Map<THREE.Material,THREE.BufferGeometry[]>();
 function add(g:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number,actor=false,rot=[0,0,0]){g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(x,y,z);const map=actor?actorParts:parts;if(!map.has(m))map.set(m,[]);map.get(m)!.push(g);}
 const box=(m:THREE.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 function ball(m:THREE.Material,x:number,y:number,z:number,rx:number,ry=rx,rz=rx){add(new THREE.SphereGeometry(1,14,10).scale(rx,ry,rz),m,x,y,z,true);}
 // A compact two-deck yellow/navy Dublin bus; the common physics footprint is retained.
 add(new RoundedBoxGeometry(2.05,2.42,4,2,.12),yellow,0,1.62,0);
 box(navy,0,.72,0,2.09,.57,4.03);box(navy,0,1.66,0,2.08,.17,4.04);
 box(navy,0,2.82,0,2.0,.12,3.92);
 for(const y of [1.24,2.25]){
  box(glass,0,y,2.025,1.79,.65,.035);box(yellow,0,y,2.055,.065,.7,.04);
  box(glass,0,y,-2.025,1.68,.6,.035);
  for(const side of [-1,1])for(let i=0;i<5;i++){const z=-1.52+i*.72;box(glass,side*1.04,y,z,.035,.64,.62);}
 }
 // Front entrance on the left, driver mirror on the right.
 box(glass,-1.065,1.0,1.3,.025,1.12,.65);box(silver,-1.08,1.0,1.3,.025,1.12,.035);
 box(yellow,-1.105,.44,1.3,.12,.08,.65);box(rubber,1.14,1.7,1.88,.15,.25,.12);
 for(const x of [-.76,.76]){box(white,x,.65,2.055,.23,.13,.04);box(red,x,.66,-2.055,.16,.28,.04);box(silver,x,.43,2.045,.17,.05,.03);}
 box(rubber,0,2.68,2.034,1.67,.22,.04);
 // Route display: geometric amber bars form “26”, a playful Christmas edition route.
 const segments=[['a','b','g','e','d'],['a','f','g','e','c','d']];
 const pos:Record<string,number[]>={a:[0,.068,.11,.016],g:[0,0,.11,.016],d:[0,-.068,.11,.016],b:[.055,.034,.016,.068],c:[.055,-.034,.016,.068],e:[-.055,-.034,.016,.068],f:[-.055,.034,.016,.068]};
 segments.forEach((letters,i)=>letters.forEach(k=>{const [x,y,w,h]=pos[k];box(yellow,-.11+i*.22+x,2.68+y,2.061,w,h,.015);}));
 box(silver,0,.42,2.05,.55,.12,.02);box(navy,0,.39,-2.06,1.85,.12,.035);
 for(let i=0;i<8;i++)box(rubber,.4,.82+i*.045,-2.033,.8,.023,.025); // rear engine panel
 // Saoirse's source head, in the same reference frame as Cora's for selection reuse.
 ball(skin,0,2.48,-.32,.38,.49,.34);ball(pink,0,2.68,-.43,.4,.37,.29);
 for(const side of [-1,1]){
  ball(skin,side*.37,2.43,-.32,.07,.12,.07);
  for(let i=0;i<5;i++){ball(i%2?pinkLight:pink,side*(.32+.015*Math.sin(i)),2.75-i*.15,-.35,.105,.22,.14);}
  ball(white,side*.145,2.51,.004,.09,.065,.035);ball(iris,side*.145,2.51,.033,.045,.046,.014);ball(rubber,side*.145,2.51,.046,.021,.03,.006);
  add(new THREE.BoxGeometry(.13,.018,.018),pink,side*.145,2.64,.005,true);
  // Over-ear headphones match her supplied reference photo.
  ball(rubber,side*.43,2.49,-.34,.1,.16,.12);ball(silver,side*.49,2.49,-.34,.025,.11,.08);
 }
 add(new THREE.TorusGeometry(.43,.035,6,18,Math.PI),rubber,0,2.52,-.34,true);
 // Princess crown: a gold band and six evenly spaced jewelled points.
 add(new THREE.CylinderGeometry(.29,.29,.11,18,1,true),gold,0,3.04,-.36,true);
 for(let i=0;i<6;i++){
  const angle=i*Math.PI/3,x=Math.sin(angle)*.275,z=-.36+Math.cos(angle)*.275;
  add(new THREE.ConeGeometry(.08,.24,4),gold,x,3.19,z,true,[0,angle,0]);
  ball(jewel,x,3.32,z,.043);
 }

 ball(skin,0,2.4,.04,.062,.08,.065);ball(lip,0,2.25,.003,.11,.026,.02);
 ball(top,0,1.77,-.36,.3,.36,.2);
 for(const [map,parent] of [[parts,body],[actorParts,driver]] as const)for(const [m,geoms] of map){const normalized=geoms.map(g=>g.index?g.toNonIndexed():g);const mesh=new THREE.Mesh(mergeGeometries(normalized)!,m);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);normalized.forEach(g=>g.dispose());geoms.forEach(g=>g.dispose());}
 driver.position.set(.43,-1.05,1.39);driver.scale.setScalar(.75);
 const wheels:THREE.Group[]=[];
 for(const x of [-1.03,1.03])for(const z of [-1.2,1.25]){const wheel=new THREE.Group();wheel.name='wheel';wheel.position.set(x,.44,z);root.add(wheel);wheels.push(wheel);for(const [r,w,m] of [[.44,.23,rubber],[.25,.25,silver],[.09,.27,navy]] as const)wheel.add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,14).rotateZ(Math.PI/2),m));}
 const flame=new THREE.Mesh(new THREE.ConeGeometry(.22,1.05,7),new THREE.MeshBasicMaterial({color:'#9bfff0'}));flame.name='boost flame';flame.rotation.x=-Math.PI/2;flame.position.set(.6,.4,-2.5);flame.visible=false;root.add(flame);let spin=0;
 function update(s:KartState,dt:number,time:number,steer=0,ghost=false){root.position.set(s.x,0,s.z);root.rotation.y=s.yaw;body.rotation.z=THREE.MathUtils.lerp(body.rotation.z,steer*Math.abs(s.speed)*.0015,1-Math.exp(-8*dt));spin+=s.speed*dt/.44;for(const wheel of wheels){wheel.rotation.y=wheel.position.z>0?-steer*.3:0;wheel.children.forEach(m=>m.rotation.x=spin);}flame.visible=s.boosting>0;flame.scale.y=.8+Math.sin(time*70)*.2;materials.forEach(m=>{m.transparent=ghost;m.opacity=ghost?.55:1;m.depthWrite=!ghost;});}
 return {root,update,setColor:(_value:string)=>{}};
}
