import * as THREE from 'three';
import type {KartState} from './physics.ts';
export function makeKeelinJeep(){
 const root=new THREE.Group(),body=new THREE.Group(),driver=new THREE.Group();root.name='Keelin blue 4x4';driver.name='driver';root.add(body);body.add(driver);
 const mat=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.7});
 const dough=mat('#388bc7'),icing=mat('#388bc7'),dark=mat('#26333c'),cream=mat('#fff4da'),skin=mat('#efc6ae'),hair=mat('#50392f'),roots=mat('#382c28'),iris=mat('#6e9ca5'),lips=mat('#ae6879'),gold=mat('#e1c46e');
 const materials=[dough,icing,dark,cream,skin,hair,roots,iris,lips,gold];
 function mesh(g:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=body){if(parent===driver)g.translate(x,y,z);const o=new THREE.Mesh(g,m);if(parent!==driver)o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
 function ball(m:THREE.Material,x:number,y:number,z:number,a:number,b=a,c=a){return mesh(new THREE.SphereGeometry(1,14,10).scale(a,b,c),m,x,y,z,driver);}
 const box=(m:THREE.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 box(dark,0,.49,0,1.9,.22,3.45);box(dough,0,.87,0,1.96,.55,3.4);
 box(dough,0,1.15,1.1,1.92,.15,1.2);box(dough,0,2.07,-.35,1.88,.15,2.1);
 const glass=mat('#354f5e'),silver=mat('#cbd7db'),red=mat('#d95b52');materials.push(glass,silver,red);
 box(glass,0,1.63,.64,1.73,.68,.035);box(glass,0,1.64,-1.43,1.71,.65,.035);
 for(const side of [-1,1]){
  box(glass,side*.945,1.64,.15,.035,.63,.85);box(glass,side*.945,1.64,-.86,.035,.63,.85);
  for(const z of [-1.4,-.35,.65])box(dough,side*.93,1.64,z,.095,.85,.07);
  box(dark,side*.96,.71,1.1,.22,.19,.92);box(dark,side*.96,.71,-1.1,.22,.19,.92);
  box(dark,side*1.08,1.42,.52,.2,.15,.14);box(silver,side*.995,1.12,-.1,.03,.04,.2);
  mesh(new THREE.CylinderGeometry(.17,.17,.05,16).rotateX(Math.PI/2),cream,side*.68,1.01,1.73);
  box(red,side*.79,.85,-1.73,.18,.28,.04);
 }
 box(dark,0,.61,1.77,2.07,.21,.18);box(dark,0,.61,-1.77,2.07,.21,.18);
 box(dark,0,1.01,1.723,.76,.31,.035);for(let i=0;i<5;i++)box(silver,-.3+i*.15,1.01,1.75,.035,.22,.02);
 box(silver,0,.73,1.87,.52,.11,.025);
 const spare=mesh(new THREE.CylinderGeometry(.43,.43,.22,16).rotateX(Math.PI/2),dark,0,1.21,-1.83);spare.name='spare-wheel';
 mesh(new THREE.CylinderGeometry(.23,.23,.24,14).rotateX(Math.PI/2),silver,0,1.21,-1.85);
 mesh(new THREE.TorusGeometry(.2,.025,6,14),dark,.4,1.18,.32).rotation.x=-.55;
 // Dark half-up hair, blue eyes and hoops from the references.
 ball(skin,0,2.48,-.32,.36,.48,.33);ball(roots,0,2.7,-.4,.37,.29,.29);ball(hair,0,2.75,-.58,.19,.15,.15);
 for(const side of [-1,1]){
  ball(skin,side*.35,2.43,-.31,.055,.1,.06);
  ball(hair,side*.3,2.4,-.38,.12,.44,.17);ball(hair,side*.14,2.79,-.1,.15,.15,.13);
  ball(cream,side*.14,2.51,.005,.085,.06,.025);ball(iris,side*.14,2.51,.03,.04,.044,.012);ball(dark,side*.14,2.51,.043,.018,.026,.006);
  mesh(new THREE.BoxGeometry(.16,.015,.018),dark,side*.15,2.565,.015,driver);
  mesh(new THREE.TorusGeometry(.075,.012,5,14),gold,side*.38,2.32,-.24,driver);
 }
 ball(skin,0,2.39,.045,.05,.075,.065);ball(lips,0,2.25,.004,.105,.028,.02);driver.position.set(0,-1.03,.08);
 const wheels:THREE.Group[]=[];
 for(const x of [-1.04,1.04])for(const z of [-1.1,1.1]){const w=new THREE.Group();w.name='wheel';w.position.set(x,.43,z);root.add(w);wheels.push(w);for(const [r,d,m] of [[.43,.27,dark],[.24,.29,silver],[.08,.31,cream]] as const)w.add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,d,14).rotateZ(Math.PI/2),m));}
 const flame=mesh(new THREE.ConeGeometry(.2,1,7),new THREE.MeshBasicMaterial({color:'#9bfff0'}),0,.5,-1.95,root);flame.rotation.x=-Math.PI/2;flame.name='boost flame';flame.visible=false;let spin=0;
 function update(s:KartState,dt:number,time:number,steer=0,ghost=false){root.position.set(s.x,0,s.z);root.rotation.y=s.yaw;body.rotation.z=steer*Math.abs(s.speed)*.002;spin+=s.speed*dt/.35;for(const w of wheels){w.rotation.y=w.position.z>0?-steer*.3:0;w.children.forEach(m=>m.rotation.x=spin);}flame.visible=s.boosting>0;flame.scale.y=.8+Math.sin(time*70)*.2;materials.forEach(m=>{m.transparent=ghost;m.opacity=ghost?.55:1;m.depthWrite=!ghost;});}
 return {root,update,setColor:(_value:string)=>{}};
}
