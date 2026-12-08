import * as THREE from 'three';
import type {KartState} from './physics.ts';
export const driftColor=(charge:number)=>charge>=1.2?'#ff7db9':charge>=.65?'#ffcc55':'#67dcff';
export function makeDrivingEffects(){
 const root=new THREE.Group();root.name='driving-effects';
 const sparkMat=new THREE.MeshBasicMaterial({color:'#67dcff'}),trailMat=new THREE.MeshBasicMaterial({color:'#a1fff0',transparent:true,opacity:.65,depthWrite:false});
 const sparks=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,4,3),sparkMat,24),trails=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),trailMat,16);root.add(sparks,trails);sparks.frustumCulled=false;trails.frustumCulled=false;
 const dummy=new THREE.Object3D();
 function update(s:KartState,time:number,low=false){
  sparks.visible=s.drifting;trails.visible=s.boosting>0&&s.speed>1;sparkMat.color.set(driftColor(s.charge));
  for(const [mesh,count,boost] of [[sparks,24,false],[trails,16,true]] as const){mesh.count=low?count/2:count;
   for(let i=0;i<mesh.count;i++){const age=(time*(boost?2:4)+i/mesh.count)%1,side=i%2?1:-1,back=boost?1.8+age*4:1.15+age*2.4,lateral=side*(boost?.62:1.1+age*.45);
    dummy.position.set(s.x+Math.cos(s.yaw)*lateral-Math.sin(s.yaw)*back,.15+(boost?.14:Math.sin(age*Math.PI)*.38),s.z-Math.sin(s.yaw)*lateral-Math.cos(s.yaw)*back);
    dummy.rotation.set(0,s.yaw,0);if(boost)dummy.scale.set(.09*(1-age),.07*(1-age),.5*(1-age));else dummy.scale.setScalar(1-age*.8);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
   }mesh.instanceMatrix.needsUpdate=true;
  }
 }
 return {root,update};
}
