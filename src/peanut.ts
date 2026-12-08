import * as THREE from 'three';
import type {KartState} from './physics.ts';

export function makePeanutActor(){
 const root=new THREE.Group();root.name='selection-actor';
 const fur=new THREE.MeshStandardMaterial({color:'#30291f',roughness:.9}),tan=new THREE.MeshStandardMaterial({color:'#bd8647',roughness:.9}),black=new THREE.MeshStandardMaterial({color:'#151717'}),white=new THREE.MeshStandardMaterial({color:'#fff5dd'}),pink=new THREE.MeshStandardMaterial({color:'#e783a4'});
 const materials=[fur,tan,black,white,pink],geometries:THREE.BufferGeometry[]=[];
 function ball(m:THREE.Material,x:number,y:number,z:number,a:number,b=a,c=a,parent:THREE.Object3D=root){const g=new THREE.SphereGeometry(1,14,10).scale(a,b,c);geometries.push(g);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
 // Long body, short legs and the upright oversized ears in Peanut's references.
 ball(fur,0,.69,-.25,.34,.35,.78);ball(tan,0,.55,.25,.27,.25,.28);
 const legs:THREE.Mesh[]=[];for(const x of [-.24,.24])for(const z of [-.72,.22]){legs.push(ball(tan,x,.28,z,.105,.25,.12));ball(tan,x,.09,z+.06,.12,.09,.18);}
 const head=new THREE.Group();head.name='selection-head';head.position.set(0,1.02,.47);root.add(head);
 ball(fur,0,.15,0,.34,.36,.32,head);ball(tan,0,-.02,.27,.25,.18,.26,head);ball(black,0,.015,.49,.105,.075,.07,head);
 for(const side of [-1,1]){ball(tan,side*.17,.28,.265,.1,.065,.05,head);ball(black,side*.16,.18,.292,.075,.085,.03,head);ball(white,side*.14,.205,.32,.021,.025,.012,head);const ear=ball(fur,side*.29,.53,-.055,.17,.43,.07,head);ear.rotation.z=-side*.39;const inner=ball(tan,side*.3,.56,.008,.115,.32,.025,head);inner.rotation.z=-side*.39;}
 const jaw=ball(tan,0,-.13,.3,.19,.065,.18,head);const mouth=ball(black,0,-.08,.35,.17,.025,.15,head);const tongue=ball(pink,0,-.12,.44,.06,.025,.09,head);
 const collar=ball(pink,0,.88,.4,.3,.07,.26);collar.name='pink-collar';ball(white,0,.79,.64,.065,.085,.025);
 const tail=new THREE.Group();tail.position.set(0,.76,-.91);root.add(tail);const tip=ball(fur,0,.15,-.19,.065,.065,.31,tail);tip.rotation.x=.5;
 function update(t:number){const jump=Math.pow(Math.max(0,Math.sin(t*4)),1.4);root.position.set(-2.2+Math.sin(t*1.4)*.12,jump*.48,Math.sin(t*1.4)*.14);root.rotation.y=.25+Math.sin(t*1.4)*.25;head.rotation.x=-.1+Math.sin(t*4)*.08;tail.rotation.y=Math.sin(t*16)*.65;const bark=Math.pow(Math.max(0,Math.sin(t*9)),3);jaw.position.y=-.13-bark*.11;mouth.scale.y=1+bark*4;tongue.position.y=-.12-bark*.08;legs.forEach((l,i)=>l.rotation.x=Math.sin(t*4+i)*jump*.3);}
 return {root,update,dispose:()=>{geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}

export function makePeanutHotdog(){
 const root=new THREE.Group(),body=new THREE.Group();root.name='Peanut hotdog car';root.add(body);
 const bun=new THREE.MeshStandardMaterial({color:'#e7ad61',roughness:.8}),sausage=new THREE.MeshStandardMaterial({color:'#aa4c32',roughness:.7}),mustard=new THREE.MeshStandardMaterial({color:'#ffda44'}),dark=new THREE.MeshStandardMaterial({color:'#283336'});
 const materials=[bun,sausage,mustard,dark];
 function mesh(g:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=body){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
 for(const x of [-.64,.64])mesh(new THREE.CapsuleGeometry(.43,2.35,6,16).rotateX(Math.PI/2),bun,x,.73,0);
 mesh(new THREE.CapsuleGeometry(.39,2.65,6,16).rotateX(Math.PI/2),sausage,0,.84,0);
 const points=[];for(let i=0;i<=36;i++)points.push(new THREE.Vector3(Math.sin(i*.8)*.2,1.19,-1.4+i*2.8/36));mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),48,.045,6,false),mustard,0,0,0);
 const dog=makePeanutActor();dog.root.name='driver';dog.root.position.set(0,.85,-.1);dog.root.scale.setScalar(.65);body.add(dog.root);
 const wheels:THREE.Group[]=[];for(const x of [-1.05,1.05])for(const z of [-1.05,1.05]){const w=new THREE.Group();w.name='wheel';w.position.set(x,.37,z);root.add(w);wheels.push(w);mesh(new THREE.CylinderGeometry(.37,.37,.26,16).rotateZ(Math.PI/2),dark,0,0,0,w);mesh(new THREE.CylinderGeometry(.2,.2,.28,12).rotateZ(Math.PI/2),mustard,0,0,0,w);}
 const flame=mesh(new THREE.ConeGeometry(.23,1.1,8).rotateX(-Math.PI/2),mustard,0,.55,-2.05);flame.name='boost flame';flame.visible=false;let spin=0;
 function update(s:KartState,dt:number,time:number,steer=0,ghost=false){root.position.set(s.x,0,s.z);root.rotation.y=s.yaw;spin+=s.speed*dt/.37;wheels.forEach(w=>{w.rotation.y=w.position.z>0?-steer*.3:0;w.children.forEach(c=>c.rotation.x=spin);});body.rotation.z=steer*Math.abs(s.speed)*.002;flame.visible=s.boosting>0;flame.scale.y=.85+Math.sin(time*60)*.15;materials.forEach(m=>{m.transparent=ghost;m.opacity=ghost?.55:1;m.depthWrite=!ghost;});}
 return {root,update,setColor:(_value:string)=>{}};
}
