import * as THREE from 'three';
import {MAX_BOLTS,MAX_TRAPS} from './items.ts';
import type {Race} from './race.ts';

// Bounded pools keep the item effects inexpensive on phones/tablets. No point
// lights, network assets or particle systems are required for these effects.
export function makeItemVisuals(){
 const root=new THREE.Group(),dummy=new THREE.Object3D();
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
 const ctx=canvas.getContext('2d')!;ctx.fillStyle='#3e8586';ctx.fillRect(0,0,128,128);ctx.strokeStyle='#fff1b6';ctx.lineWidth=8;ctx.strokeRect(7,7,114,114);ctx.font='900 90px Arial';ctx.fillStyle='#fff1b6';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',64,70);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const boxes=new THREE.InstancedMesh(new THREE.BoxGeometry(1.35,1.35,1.35),new THREE.MeshStandardMaterial({map:texture,roughness:.5,emissive:'#214646',emissiveIntensity:.3}),27);boxes.castShadow=true;root.add(boxes);
 const bolts=new THREE.InstancedMesh(new THREE.ConeGeometry(.34,1.45,7).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#8ce2ff'}),MAX_BOLTS);root.add(bolts);
 const cones=new THREE.InstancedMesh(new THREE.ConeGeometry(.58,.92,7),new THREE.MeshStandardMaterial({color:'#f19068',roughness:.8}),MAX_TRAPS),bases=new THREE.InstancedMesh(new THREE.BoxGeometry(1.3,.12,1.3),new THREE.MeshStandardMaterial({color:'#223e40'}),MAX_TRAPS),stripes=new THREE.InstancedMesh(new THREE.CylinderGeometry(.26,.35,.15,7),new THREE.MeshStandardMaterial({color:'#fff1cd'}),MAX_TRAPS);root.add(cones,bases,stripes);
 const shieldMaterial=new THREE.MeshBasicMaterial({color:'#a4f5c1',transparent:true,opacity:.25,wireframe:true,depthWrite:false});
 const shields=Array.from({length:8},()=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(1.85,12,8),shieldMaterial);mesh.scale.set(1,.83,1.3);root.add(mesh);return mesh;});
 // Instances move around the entire map; do not use the origin-only initial
 // bounding sphere for frustum culling after updating their matrices.
 for(const mesh of [boxes,bolts,cones,bases,stripes]){mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);}
 function place(mesh:THREE.InstancedMesh,index:number,x:number,y:number,z:number,yaw=0,scale=1){dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,0);dummy.scale.setScalar(scale);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);}
 function update(race:Race|null,time:number){
  root.visible=!!race;if(!race)return;
  let count=0;for(const box of race.items.boxes)if(box.readyAt<=race.time){place(boxes,count++,box.x,1.4+Math.sin(time*2+box.id)*.14,box.z,time*.7+box.id);}
  boxes.count=count;boxes.instanceMatrix.needsUpdate=true;
  bolts.count=race.items.bolts.length;race.items.bolts.forEach((bolt,i)=>place(bolts,i,bolt.x,1.0,bolt.z,Math.atan2(bolt.vx,bolt.vz)));bolts.instanceMatrix.needsUpdate=true;
  for(const mesh of [cones,bases,stripes])mesh.count=race.items.traps.length;
  race.items.traps.forEach((trap,i)=>{const scale=trap.armedAt>race.time?.65:1;place(cones,i,trap.x,.57,trap.z,0,scale);place(bases,i,trap.x,.09,trap.z,0,scale);place(stripes,i,trap.x,.60,trap.z,0,scale);});
  for(const mesh of [cones,bases,stripes])mesh.instanceMatrix.needsUpdate=true;
  race.racers.forEach((r,i)=>{const shield=shields[i];shield.visible=r.shieldUntil>race.time&&r.finishedAt===null;shield.position.set(r.state.x,1.1,r.state.z);shield.rotation.y=time*.6;});
 }
 root.visible=false;return {root,update};
}
