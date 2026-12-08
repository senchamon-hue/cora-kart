import * as THREE from 'three';
import type {KartState} from './physics.ts';
export function makeSeanRangeRover(){
 const root=new THREE.Group(),body=new THREE.Group(),driver=new THREE.Group();root.name='Sean white Range Rover';driver.name='driver';root.add(body);body.add(driver);
 const mat=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.7});
 const dough=mat('#f0f1eb'),icing=mat('#f0f1eb'),dark=mat('#26333c'),cream=mat('#fff4da'),skin=mat('#efc6ae'),hair=mat('#aa7750'),roots=mat('#8c6246'),iris=mat('#6e9ca5'),lips=mat('#ae6879'),gold=mat('#e1c46e');
 const materials=[dough,icing,dark,cream,skin,hair,roots,iris,lips,gold];
 function mesh(g:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=body){if(parent===driver)g.translate(x,y,z);const o=new THREE.Mesh(g,m);if(parent!==driver)o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
 function ball(m:THREE.Material,x:number,y:number,z:number,a:number,b=a,c=a){return mesh(new THREE.SphereGeometry(1,14,10).scale(a,b,c),m,x,y,z,driver);}
 const box=(m:THREE.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 box(dark,0,.49,0,1.9,.22,3.45);box(dough,0,.87,0,1.96,.55,3.4);
 box(dough,0,1.15,1.1,1.92,.15,1.2);box(dark,0,2.02,-.35,1.92,.14,2.1);
 const glass=mat('#354f5e'),silver=mat('#cbd7db'),red=mat('#d95b52');materials.push(glass,silver,red);
 box(glass,0,1.63,.64,1.73,.68,.035);box(glass,0,1.64,-1.43,1.71,.65,.035);
 for(const side of [-1,1]){
  box(glass,side*.96,1.61,.15,.035,.62,.85);box(glass,side*.96,1.61,-.86,.035,.62,.85);
  for(const z of [-1.4,-.35,.65])box(dark,side*.95,1.62,z,.07,.78,.07);
  box(dark,side*.99,.57,0,.12,.15,2.9);box(dark,side*1.1,1.39,.53,.21,.15,.17);
  box(silver,side*1.0,1.15,-.1,.035,.04,.22);
  box(dark,side*.7,1.04,1.73,.5,.22,.04);box(cream,side*.7,1.08,1.76,.44,.055,.025);box(cream,side*.88,1.015,1.76,.06,.12,.025);
  box(red,side*.77,1.05,-1.73,.37,.12,.04);box(silver,side*.77,.47,-1.82,.26,.07,.05);
 }
 box(dark,0,.59,1.78,2.04,.24,.15);box(dark,0,.59,-1.78,2.04,.24,.15);
 box(dark,0,1.03,1.73,.8,.32,.035);for(let i=0;i<4;i++)box(silver,0,.92+i*.075,1.76,.74,.022,.015);
 box(silver,0,.71,1.87,.56,.12,.025);box(silver,0,1.19,-1.74,1.7,.035,.025);
 mesh(new THREE.TorusGeometry(.2,.025,6,14),dark,.4,1.18,.32).rotation.x=-.55;
 // Bald head and reddish beard from Sean's references.
 ball(skin,0,2.49,-.32,.38,.49,.35);ball(hair,0,2.23,-.29,.32,.26,.31);ball(skin,0,2.48,-.2,.35,.28,.25);
 for(const side of [-1,1]){
  ball(skin,side*.38,2.44,-.31,.07,.12,.07);
  ball(cream,side*.145,2.53,.027,.09,.06,.025);ball(iris,side*.145,2.53,.05,.042,.043,.012);ball(dark,side*.145,2.53,.062,.019,.026,.006);
  mesh(new THREE.BoxGeometry(.15,.02,.02),roots,side*.15,2.65,.012,driver);
 }
 ball(skin,0,2.41,.065,.065,.09,.07);ball(roots,0,2.29,.012,.16,.04,.04);ball(lips,0,2.25,.026,.1,.022,.018);
 driver.position.set(.35,-1.03,.05);
 const wheels:THREE.Group[]=[];
 for(const x of [-1.04,1.04])for(const z of [-1.1,1.1]){const w=new THREE.Group();w.name='wheel';w.position.set(x,.43,z);root.add(w);wheels.push(w);for(const [r,d,m] of [[.43,.27,dark],[.24,.29,silver],[.08,.31,cream]] as const)w.add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,d,14).rotateZ(Math.PI/2),m));}
 const flame=mesh(new THREE.ConeGeometry(.2,1,7),new THREE.MeshBasicMaterial({color:'#9bfff0'}),0,.5,-1.95,root);flame.rotation.x=-Math.PI/2;flame.name='boost flame';flame.visible=false;let spin=0;
 function update(s:KartState,dt:number,time:number,steer=0,ghost=false){root.position.set(s.x,0,s.z);root.rotation.y=s.yaw;body.rotation.z=steer*Math.abs(s.speed)*.002;spin+=s.speed*dt/.35;for(const w of wheels){w.rotation.y=w.position.z>0?-steer*.3:0;w.children.forEach(m=>m.rotation.x=spin);}flame.visible=s.boosting>0;flame.scale.y=.8+Math.sin(time*70)*.2;materials.forEach(m=>{m.transparent=ghost;m.opacity=ghost?.55:1;m.depthWrite=!ghost;});}
 return {root,update,setColor:(_value:string)=>{}};
}
