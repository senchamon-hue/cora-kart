import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {KartState} from './physics.ts';

// Reference-driven first pass: original geometry, no photographs shipped.
export function makeCoraTrike(){
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);root.name='Cora rocket trike';
 const mat=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.65});
 const green=mat('#32aa88'),cream=mat('#fff1d1'),dark=mat('#20363c'),metal=mat('#b7ced0'),skin=mat('#f1c6a5'),hair=mat('#ab7946'),hairLight=mat('#c89559'),blue=mat('#609bbc'),pupil=mat('#182c36'),pink=mat('#d98883'),freckle=mat('#b6815a');
 const parts=new Map<THREE.Material,THREE.BufferGeometry[]>();
 function add(g:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number,scale=[1,1,1],rot=[0,0,0]){g.scale(...scale as [number,number,number]);g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(x,y,z);if(!parts.has(m))parts.set(m,[]);parts.get(m)!.push(g);}
 const box=(m:THREE.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const ball=(m:THREE.Material,x:number,y:number,z:number,rx:number,ry=rx,rz=rx)=>add(new THREE.SphereGeometry(1,12,8),m,x,y,z,[rx,ry,rz]);
 function rod(m:THREE.Material,a:number[],b:number[],r:number){const av=new THREE.Vector3(...a as [number,number,number]),bv=new THREE.Vector3(...b as [number,number,number]);const g=new THREE.CylinderGeometry(r,r,av.distanceTo(bv),8),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),bv.clone().sub(av).normalize());g.applyQuaternion(q);const mid=av.add(bv).multiplyScalar(.5);add(g,m,mid.x,mid.y,mid.z);}
 // One front wheel, wide twin rear wheels, low streamlined chassis.
 box(dark,0,.55,-.25,1.6,.22,2.8);ball(green,0,.85,.35,.67,.48,1.12);box(cream,0,1.03,.65,.18,.06,1.35);
 rod(metal,[-1.02,.51,-.95],[1.02,.51,-.95],.09);
 box(dark,0,1.02,-.52,.78,.18,.8);box(dark,0,1.35,-.9,.8,.65,.15);
 for(const side of [-1,1]){
  rod(green,[side*.45,.65,-.8],[side*.3,1,.75],.1);
  rod(metal,[side*.2,.6,1.25],[side*.2,1.42,1.08],.055);
  rod(dark,[side*.2,1.42,1.08],[side*.58,1.48,.83],.055);
  // Twin metallic rocket pods, dark nozzles and green nose caps.
  add(new THREE.CylinderGeometry(.25,.25,1.55,12),metal,side*.87,1.03,-.66,[1,1,1],[Math.PI/2,0,0]);
  add(new THREE.ConeGeometry(.25,.45,12),green,side*.87,1.03,.34,[1,1,1],[Math.PI/2,0,0]);
  add(new THREE.CylinderGeometry(.28,.25,.19,12),dark,side*.87,1.03,-1.49,[1,1,1],[Math.PI/2,0,0]);
  box(green,side*1.08,1.25,-1.1,.07,.34,.55);
 }
 const actorStart=new Map(Array.from(parts,([m,g])=>[m,g.length]));
 // Seated cartoon Cora: cream tee, green jacket, blue trousers, cream shoes.
 ball(green,0,1.57,-.39,.43,.55,.29);box(cream,0,1.6,-.105,.24,.53,.035);
 for(const side of [-1,1]){
  rod(blue,[side*.24,1.13,-.38],[side*.35,.98,.35],.17);
  rod(blue,[side*.35,.98,.35],[side*.32,.69,.62],.13);
  ball(cream,side*.32,.65,.77,.17,.12,.28);
  rod(green,[side*.36,1.85,-.36],[side*.54,1.58,.22],.145);
  rod(skin,[side*.54,1.58,.22],[side*.56,1.48,.79],.105);
  ball(skin,side*.56,1.48,.8,.125);
 }
 rod(skin,[0,1.96,-.35],[0,2.15,-.35],.15);
 // Larger head keeps the likeness readable at racing distance.
 ball(skin,0,2.48,-.32,.46,.52,.4);
 ball(skin,-.45,2.42,-.3,.09,.14,.09);ball(skin,.45,2.42,-.3,.09,.14,.09);
 ball(hair,0,2.62,-.49,.49,.47,.34);
 // Curls frame the face, with a swept-back crown and ringlet silhouette.
 for(const side of [-1,1])for(let i=0;i<7;i++){
  const y=2.75-i*.135,x=side*(.35+Math.sin(i*1.4)*.065),z=-.39-Math.cos(i*.65)*.12;
  ball(i%2?hair:hairLight,x,y,z,.135,.17,.14);
  add(new THREE.TorusGeometry(.085,.035,5,9),i%2?hairLight:hair,x+side*.025,y-.05,z+.12,[1,1,1],[.2,side*.4,0]);
 }
 for(let i=0;i<9;i++){const a=i/8*Math.PI;ball(i%2?hair:hairLight,Math.cos(a)*.36,2.88+Math.sin(a)*.1,-.39,.13,.12,.14);}
 // Ponytail and green tie, visible from the chase camera.
 ball(hair,0,2.47,-.79,.28,.33,.19);ball(green,0,2.72,-.74,.14,.08,.12);
 for(let i=0;i<5;i++)ball(i%2?hairLight:hair,Math.sin(i*1.8)*.06,2.31-i*.15,-.79,.18-i*.014,.16,.13);
 for(const side of [-1,1]){
  ball(cream,side*.18,2.52,.037,.115,.09,.04);ball(blue,side*.18,2.52,.073,.052,.06,.015);ball(pupil,side*.18,2.52,.087,.026,.035,.009);ball(cream,side*.167,2.54,.096,.012);
  rod(hair,[side*.09,2.67,.015],[side*.27,2.68,-.01],.022);
  ball(pink,side*.3,2.36,.006,.07,.035,.012);
  for(let i=0;i<5;i++)ball(freckle,side*(.12+i*.038),2.41+Math.sin(i*2)*.027,.055-i*.007,.011,.009,.006);
 }
 ball(skin,0,2.4,.095,.075,.09,.08);
 const smile=new THREE.CatmullRomCurve3([new THREE.Vector3(-.15,2.28,.041),new THREE.Vector3(0,2.245,.075),new THREE.Vector3(.15,2.28,.041)]);
 add(new THREE.TubeGeometry(smile,12,.015,5,false),pink,0,0,0);
 const driver=new THREE.Group();driver.name='driver';body.add(driver);
 for(const [material,geoms] of parts){const split=actorStart.get(material)??0;for(const [subset,target] of [[geoms.slice(0,split),body],[geoms.slice(split),driver]] as const){if(!subset.length)continue;const mesh=new THREE.Mesh(mergeGeometries([...subset])!,material);mesh.castShadow=true;mesh.receiveShadow=true;target.add(mesh);}geoms.forEach(g=>g.dispose());}
 const wheels:THREE.Group[]=[];
 for(const [x,z,r] of [[0,1.36,.48],[-1.02,-.95,.52],[1.02,-.95,.52]]){
  const wheel=new THREE.Group();wheel.name='wheel';wheel.position.set(x,r,z);root.add(wheel);wheels.push(wheel);
  for(const [radius,width,m] of [[r,.34,dark],[r*.55,.36,cream],[r*.22,.38,green]] as const){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,width,14).rotateZ(Math.PI/2),m);mesh.castShadow=true;wheel.add(mesh);}
 }
 const flames:THREE.Mesh[]=[];
 for(const x of [-.87,.87]){const flame=new THREE.Mesh(new THREE.ConeGeometry(.24,1.15,8),new THREE.MeshBasicMaterial({color:'#9bfff0'}));flame.rotation.x=-Math.PI/2;flame.position.set(x,1.03,-2.12);flame.name='rocket flame';flame.visible=false;root.add(flame);flames.push(flame);}
 const materials=[green,cream,dark,metal,skin,hair,hairLight,blue,pupil,pink,freckle];let spin=0;
 function update(s:KartState,dt:number,time:number,steer=0,ghost=false){
  root.position.set(s.x,0,s.z);root.rotation.y=s.yaw;body.rotation.z=THREE.MathUtils.lerp(body.rotation.z,steer*Math.abs(s.speed)*.005,1-Math.exp(-9*dt));body.position.y=Math.abs(s.speed)>.5?Math.sin(time*28)*.012:0;
  spin+=s.speed*dt/.5;for(const wheel of wheels){wheel.rotation.y=wheel.position.z>0?-steer*.35:0;wheel.children.forEach(m=>m.rotation.x=spin);}
  flames.forEach(f=>{f.visible=s.boosting>0;f.scale.set(1, .85+Math.sin(time*70)*.2,1);});
  materials.forEach(m=>{m.transparent=ghost;m.opacity=ghost?.55:1;m.depthWrite=!ghost;});
 }
 return {root,update,setColor:(_value:string)=>{}};
}
