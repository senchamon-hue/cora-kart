import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import type {KartState} from './physics.ts';
export function makeCarolineLeaf(){
 const root=new THREE.Group(),body=new THREE.Group(),driver=new THREE.Group();root.name='Caroline white Nissan Leaf';driver.name='driver';root.add(body);body.add(driver);
 const mat=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.7});
 const dough=mat('#f1f2ed'),icing=mat('#f1f2ed'),dark=mat('#26333c'),cream=mat('#fff4da'),skin=mat('#efc6ae'),hair=mat('#50392f'),roots=mat('#382c28'),iris=mat('#6e9ca5'),lips=mat('#ae6879'),gold=mat('#e1c46e');
 const materials=[dough,icing,dark,cream,skin,hair,roots,iris,lips,gold];
 function mesh(g:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=body){if(parent===driver)g.translate(x,y,z);const o=new THREE.Mesh(g,m);if(parent!==driver)o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
 function ball(m:THREE.Material,x:number,y:number,z:number,a:number,b=a,c=a){return mesh(new THREE.SphereGeometry(1,14,10).scale(a,b,c),m,x,y,z,driver);}
 const box=(m:THREE.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const glass=mat('#334f5b'),silver=mat('#cbd7db'),red=mat('#d95b52');materials.push(glass,silver,red);
 const rounded=new RoundedBoxGeometry(1.96,.52,3.5,2,.12);mesh(rounded,dough,0,.74,0);
 box(dark,0,.39,0,1.8,.17,3.35);box(dough,0,.99,1.05,1.9,.13,1.28);box(dough,0,1.73,-.3,1.64,.13,1.45);
 const screen=mesh(new THREE.BoxGeometry(1.65,.85,.035),glass,0,1.37,.66);screen.rotation.x=-.55;
 const rear=mesh(new THREE.BoxGeometry(1.64,.79,.035),glass,0,1.37,-1.28);rear.rotation.x=.48;
 for(const side of [-1,1]){
  const a=new THREE.Vector3(side*.84,1.73,.42),b=new THREE.Vector3(side*.95,1.0,.9);const pole=mesh(new THREE.CylinderGeometry(.035,.035,a.distanceTo(b),8),dough,...a.clone().add(b).multiplyScalar(.5).toArray() as [number,number,number]);pole.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());
  box(glass,side*.9,1.36,-.25,.035,.57,1.52);box(dough,side*.91,1.4,-.25,.07,.67,.075);
  box(dough,side*.92,1.36,-1.1,.11,.7,.12);box(silver,side*.998,1.0,-.1,.025,.03,.18);box(dark,side*1.06,1.16,.56,.17,.1,.14);
  const lamp=mesh(new THREE.BoxGeometry(.42,.13,.055),cream,side*.7,.98,1.78);lamp.rotation.z=-side*.2;
  box(red,side*.79,.99,-1.78,.22,.35,.04);box(dark,side*.98,.48,0,.09,.1,2.5);
 }
 box(dark,0,.55,1.78,1.75,.19,.05);box(dark,0,.55,-1.78,1.77,.16,.05);
 const v1=mesh(new THREE.BoxGeometry(.48,.035,.03),silver,-.2,.85,1.78);v1.rotation.z=-.32;const v2=mesh(new THREE.BoxGeometry(.48,.035,.03),silver,.2,.85,1.78);v2.rotation.z=.32;
 mesh(new THREE.SphereGeometry(.055,10,8),iris,0,.9,1.8);box(silver,0,.64,1.83,.53,.11,.025);
 mesh(new THREE.TorusGeometry(.2,.025,6,14),dark,.4,1.12,.3).rotation.x=-.55;
 // Dark bob, blue eyes and permanent large pale glasses from the references.
 ball(skin,0,2.48,-.32,.36,.48,.33);ball(roots,0,2.7,-.4,.37,.29,.29);ball(hair,0,2.55,-.53,.35,.4,.19);
 for(const side of [-1,1]){
  ball(skin,side*.35,2.43,-.31,.055,.1,.06);
  ball(hair,side*.3,2.4,-.38,.12,.44,.17);ball(hair,side*.14,2.79,-.1,.15,.15,.13);
  ball(cream,side*.14,2.51,.005,.085,.06,.025);ball(iris,side*.14,2.51,.03,.04,.044,.012);ball(dark,side*.14,2.51,.043,.018,.026,.006);
  mesh(new THREE.BoxGeometry(.16,.015,.018),dark,side*.15,2.565,.015,driver);
  mesh(new THREE.TorusGeometry(.075,.012,5,14),gold,side*.38,2.32,-.24,driver);
 }
 for(const side of [-1,1]){const frame=mesh(new THREE.TorusGeometry(.145,.014,7,20).scale(1.07,.94,1),cream,side*.17,2.51,.07,driver);frame.name='glasses-frame';}
 mesh(new THREE.BoxGeometry(.08,.018,.018),cream,0,2.54,.074,driver).name='glasses-bridge';
 ball(skin,0,2.39,.045,.05,.075,.065);ball(lips,0,2.25,.004,.105,.028,.02);driver.position.set(0,-1.25,.08);
 const wheels:THREE.Group[]=[];
 for(const x of [-1.04,1.04])for(const z of [-1.1,1.1]){const w=new THREE.Group();w.name='wheel';w.position.set(x,.37,z);root.add(w);wheels.push(w);for(const [r,d,m] of [[.37,.25,dark],[.23,.27,silver],[.08,.31,cream]] as const)w.add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,d,14).rotateZ(Math.PI/2),m));}
 const flame=mesh(new THREE.ConeGeometry(.2,1,7),new THREE.MeshBasicMaterial({color:'#9bfff0'}),0,.5,-1.95,root);flame.rotation.x=-Math.PI/2;flame.name='boost flame';flame.visible=false;let spin=0;
 function update(s:KartState,dt:number,time:number,steer=0,ghost=false){root.position.set(s.x,0,s.z);root.rotation.y=s.yaw;body.rotation.z=steer*Math.abs(s.speed)*.002;spin+=s.speed*dt/.35;for(const w of wheels){w.rotation.y=w.position.z>0?-steer*.3:0;w.children.forEach(m=>m.rotation.x=spin);}flame.visible=s.boosting>0;flame.scale.y=.8+Math.sin(time*70)*.2;materials.forEach(m=>{m.transparent=ghost;m.opacity=ghost?.55:1;m.depthWrite=!ghost;});}
 return {root,update,setColor:(_value:string)=>{}};
}
