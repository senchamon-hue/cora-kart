import * as THREE from 'three';
import type {KartState} from './physics.ts';
export function makeEllieDonut(){
 const root=new THREE.Group(),body=new THREE.Group(),driver=new THREE.Group();root.name='Ellie doughnut car';driver.name='driver';root.add(body);body.add(driver);
 const mat=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.7});
 const dough=mat('#cf914e'),icing=mat('#f193ba'),dark=mat('#26333c'),cream=mat('#fff4da'),skin=mat('#efc6ae'),hair=mat('#d2bd8e'),roots=mat('#9d8d6e'),iris=mat('#6e9ca5'),lips=mat('#ae6879'),gold=mat('#e1c46e');
 const materials=[dough,icing,dark,cream,skin,hair,roots,iris,lips,gold];
 function mesh(g:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=body){if(parent===driver)g.translate(x,y,z);const o=new THREE.Mesh(g,m);if(parent!==driver)o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
 function ball(m:THREE.Material,x:number,y:number,z:number,a:number,b=a,c=a){return mesh(new THREE.SphereGeometry(1,14,10).scale(a,b,c),m,x,y,z,driver);}
 mesh(new THREE.TorusGeometry(1.05,.43,10,32).rotateX(Math.PI/2).scale(.82,1,1),dough,0,.64,0);
 mesh(new THREE.TorusGeometry(1.05,.34,10,32).rotateX(Math.PI/2).scale(.82,1,1),icing,0,.91,0);
 mesh(new THREE.BoxGeometry(1.65,.16,2.5),dark,0,.4,0);mesh(new THREE.BoxGeometry(.65,.16,.65),cream,0,.73,-.15);mesh(new THREE.BoxGeometry(.65,.5,.12),cream,0,1.0,-.47);
 for(let i=0;i<44;i++){const a=i*2.39996,r=1.05+Math.sin(i*3.1)*.21;const o=mesh(new THREE.CapsuleGeometry(.025,.1,3,5),i%2?cream:iris,Math.cos(a)*r*.82,1.17+Math.cos(i*2)*.035,Math.sin(a)*r);o.rotation.set(Math.PI/2,0,a);}
 mesh(new THREE.TorusGeometry(.2,.025,6,14),dark,0,1.04,.46).rotation.x=-.55;
 // Blonde updo, loose face-framing strands, blue eyes, eyeliner and hoop earrings.
 ball(skin,0,2.48,-.32,.36,.48,.33);ball(roots,0,2.7,-.4,.37,.29,.29);ball(hair,0,2.97,-.48,.22,.22,.2);
 for(const side of [-1,1]){
  ball(skin,side*.35,2.43,-.31,.055,.1,.06);
  const strand=ball(hair,side*.28,2.64,-.13,.075,.3,.08);
  ball(cream,side*.14,2.51,.005,.085,.06,.025);ball(iris,side*.14,2.51,.03,.04,.044,.012);ball(dark,side*.14,2.51,.043,.018,.026,.006);
  mesh(new THREE.BoxGeometry(.16,.015,.018),dark,side*.15,2.565,.015,driver);
  mesh(new THREE.TorusGeometry(.075,.012,5,14),gold,side*.38,2.32,-.24,driver);
 }
 ball(skin,0,2.39,.045,.05,.075,.065);ball(lips,0,2.25,.004,.105,.028,.02);driver.position.set(0,-1.03,.08);
 const wheels:THREE.Group[]=[];
 for(const x of [-1.04,1.04])for(const z of [-.91,.91]){const w=new THREE.Group();w.name='wheel';w.position.set(x,.35,z);root.add(w);wheels.push(w);for(const [r,d,m] of [[.35,.24,dark],[.22,.26,icing],[.08,.28,cream]] as const)w.add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,d,14).rotateZ(Math.PI/2),m));}
 const flame=mesh(new THREE.ConeGeometry(.2,1,7),new THREE.MeshBasicMaterial({color:'#9bfff0'}),0,.5,-1.95,root);flame.rotation.x=-Math.PI/2;flame.name='boost flame';flame.visible=false;let spin=0;
 function update(s:KartState,dt:number,time:number,steer=0,ghost=false){root.position.set(s.x,0,s.z);root.rotation.y=s.yaw;body.rotation.z=steer*Math.abs(s.speed)*.002;spin+=s.speed*dt/.35;for(const w of wheels){w.rotation.y=w.position.z>0?-steer*.3:0;w.children.forEach(m=>m.rotation.x=spin);}flame.visible=s.boosting>0;flame.scale.y=.8+Math.sin(time*70)*.2;materials.forEach(m=>{m.transparent=ghost;m.opacity=ghost?.55:1;m.depthWrite=!ghost;});}
 return {root,update,setColor:(_value:string)=>{}};
}
