import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {KartState} from './physics.ts';

// Original stylised model from the user's black two-door 3 Series coupe photo.
export function makeSenchaCoupe(){
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);root.name='Sencha black coupe';
 const mat=(color:string,roughness=.6)=>new THREE.MeshStandardMaterial({color,roughness});
 const paint=mat('#151c24',.28),rubber=mat('#17252a'),chrome=mat('#d3dce0',.24),glass=mat('#b5dce5',.2),lamp=mat('#efffe9'),red=mat('#d8494d'),blue=mat('#65a8cc'),skin=mat('#edc3ae'),hair=mat('#70553e'),hairDark=mat('#483b32'),shirt=mat('#25282c'),white=mat('#fff5df');
 glass.transparent=true;glass.opacity=.18;glass.depthWrite=false;
 const parts=new Map<THREE.Material,THREE.BufferGeometry[]>();
 function add(g:THREE.BufferGeometry,m:THREE.Material,x=0,y=0,z=0,rot=[0,0,0]){if(g.index)g=g.toNonIndexed();g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(x,y,z);if(!parts.has(m))parts.set(m,[]);parts.get(m)!.push(g);}
 const box=(m:THREE.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const ball=(m:THREE.Material,x:number,y:number,z:number,rx:number,ry=rx,rz=rx)=>add(new THREE.SphereGeometry(1,14,10).scale(rx,ry,rz),m,x,y,z);
 function rod(m:THREE.Material,a:number[],b:number[],r:number){const av=new THREE.Vector3(...a as [number,number,number]),bv=new THREE.Vector3(...b as [number,number,number]);const g=new THREE.CylinderGeometry(r,r,av.distanceTo(bv),8);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),bv.clone().sub(av).normalize()));const mid=av.add(bv).multiplyScalar(.5);add(g,m,mid.x,mid.y,mid.z);}
 function panel(m:THREE.Material,points:number[][]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>points[i]),3));g.computeVertexNormals();add(g,m);}
 // Long bonnet, low coupe cabin, single long door each side, short rear deck.
 box(rubber,0,.43,0,1.83,.24,3.95);add(new RoundedBoxGeometry(2.04,.52,4.05,2,.13),paint,0,.75,0);
 add(new RoundedBoxGeometry(1.95,.14,1.84,2,.065),paint,0,1.05,1.03);add(new RoundedBoxGeometry(1.97,.18,.86,2,.075),paint,0,1.09,-1.57);
 // Sloped windscreen and rear glass, distinct coupe roofline.
 box(paint,0,1.93,-.33,1.65,.12,1.34);
 panel(glass,[[-.85,1.87,.34],[.85,1.87,.34],[.95,1.13,1.05],[-.95,1.13,1.05]]);
 panel(glass,[[.85,1.88,-1],[-.85,1.88,-1],[-.95,1.17,-1.47],[.95,1.17,-1.47]]);
 for(const side of [-1,1]){
  const x=side*.99;
  panel(glass,[[x,1.12,.96],[side*.84,1.88,.31],[side*.84,1.88,-.99],[x,1.15,-1.4]]);
  rod(chrome,[x,1.13,.95],[side*.85,1.91,.32],.032);
  rod(chrome,[side*.85,1.91,.32],[side*.85,1.91,-.99],.025);
  rod(chrome,[side*.85,1.91,-.99],[x,1.17,-1.41],.035);
  rod(chrome,[x,1.13,.95],[x,1.15,-1.4],.025);
  rod(paint,[x,1.13,-.56],[side*.85,1.91,-.56],.045);
  // Long coupe door seams and handle, front wing mirrors.
  rod(rubber,[side*1.026,.55,.68],[side*1.026,1.03,.68],.009);
  rod(rubber,[side*1.026,.55,-.83],[side*1.026,1.03,-.83],.009);
  box(chrome,side*1.035,.99,-.66,.035,.035,.22);
  ball(paint,side*1.12,1.22,.62,.16,.08,.11);
  rod(chrome,[side*1.03,.52,-1.64],[side*1.03,.52,1.62],.022);
  // Headlamp housings and the two circular rings per side.
  box(rubber,side*.71,.91,2.041,.54,.26,.04);
  for(const xLamp of [side*.58,side*.82]){
   add(new THREE.TorusGeometry(.095,.016,6,16),lamp,xLamp,.93,2.072);
   ball(chrome,xLamp,.93,2.052,.061,.061,.025);
  }
  box(red,side*.77,.99,-2.039,.44,.19,.035);box(white,side*.75,.94,-2.061,.3,.035,.015);
  // Paired kidney grilles, chrome perimeter and vertical black slats.
  box(chrome,side*.22,.87,2.058,.4,.27,.045);box(rubber,side*.22,.87,2.087,.335,.215,.025);
  for(let i=0;i<6;i++)box(chrome,side*.22-.13+i*.052,.87,2.104,.012,.20,.008);
  ball(lamp,side*.79,.57,2.07,.065,.065,.025);
 }
 box(rubber,0,.57,2.046,1.05,.13,.045);box(chrome,0,.67,2.09,.64,.16,.015);box(white,0,.67,2.105,.58,.115,.008);
 // Small blue/white roundel; do not reproduce the real registration plate.
 ball(chrome,0,1.128,1.68,.068,.012,.068);ball(blue,0,1.14,1.68,.048,.008,.048);
 box(white,0,1.15,1.68,.025,.006,.06);
 for(const x of [-.78,-.61])add(new THREE.CylinderGeometry(.055,.055,.18,10),chrome,x,.38,-2.05,[Math.PI/2,0,0]);
 // Right-hand-drive Sencha, visible through the lightly tinted windows.
 for(const x of [-.43,.43]){box(shirt,x,1.05,-.3,.56,.25,.6);box(shirt,x,1.4,-.63,.52,.7,.15);}
 const actorStart=new Map(Array.from(parts,([m,g])=>[m,g.length]));

 ball(shirt,.43,1.32,-.32,.26,.33,.2);ball(skin,.43,1.63,-.27,.14,.18,.13);
 ball(skin,.43,1.79,-.23,.27,.31,.255);
 ball(hairDark,.43,1.68,-.22,.272,.19,.25); // close beard along jaw
 ball(skin,.43,1.8,-.19,.26,.24,.242); // cheeks over beard
 ball(hair,.43,2,-.27,.285,.17,.25);
 for(let i=0;i<5;i++)ball(i%2?hairDark:hair,.23+i*.09,2.06+Math.sin(i)*.025,-.17,.1,.095,.13);
 for(const side of [-1,1]){
  ball(skin,.43+side*.27,1.79,-.24,.045,.075,.05);
  ball(white,.43+side*.105,1.84,.04,.065,.045,.018);ball(blue,.43+side*.105,1.84,.057,.032,.034,.009);ball(rubber,.43+side*.105,1.84,.066,.015,.022,.005);
  rod(hair,[.43+side*.055,1.92,.03],[.43+side*.16,1.93,.007],.014);
  rod(skin,[.43+side*.2,1.49,-.24],[.43+side*.22,1.32,.22],.075);
  rod(skin,[.43+side*.22,1.32,.22],[.43+side*.18,1.4,.45],.06);
 }
 ball(skin,.43,1.78,.075,.044,.06,.055);
 rod(hairDark,[.35,1.72,.045],[.51,1.72,.045],.02);rod(white,[.37,1.7,.055],[.49,1.7,.055],.012);
 add(new THREE.TorusGeometry(.2,.025,6,14),rubber,.43,1.4,.47,[-.5,0,0]);
 const driver=new THREE.Group();driver.name='driver';body.add(driver);
 for(const [material,geoms] of parts){
  const split=actorStart.get(material)??0;
  for(const [subset,target] of [[geoms.slice(0,split),body],[geoms.slice(split),driver]] as const){
   if(!subset.length)continue;
   if(target===driver)subset.forEach(g=>g.translate(0,-.28,0));
   const mesh=new THREE.Mesh(mergeGeometries([...subset])!,material);mesh.castShadow=material!==glass;mesh.receiveShadow=true;if(material===glass)mesh.material.side=THREE.DoubleSide;target.add(mesh);
  }geoms.forEach(g=>g.dispose());
 }
 const wheels:THREE.Group[]=[];
 for(const x of [-1.01,1.01])for(const z of [-1.3,1.23]){
  const wheel=new THREE.Group();wheel.name='wheel';wheel.position.set(x,.46,z);root.add(wheel);wheels.push(wheel);
  const hubSpin=new THREE.Group();hubSpin.name='wheel-spin';wheel.add(hubSpin);
  const tyre=new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,.24,16).rotateZ(Math.PI/2),rubber);hubSpin.add(tyre);tyre.castShadow=true;
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.255,16).rotateZ(Math.PI/2),chrome);hubSpin.add(rim);
  const recess=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.26,16).rotateZ(Math.PI/2),rubber);hubSpin.add(recess);
  for(let i=0;i<10;i++){const a=i*Math.PI/5;const spoke=new THREE.Mesh(new THREE.BoxGeometry(.27,.033,.28),chrome);spoke.rotation.x=a;hubSpin.add(spoke);}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.28,12).rotateZ(Math.PI/2),blue);hubSpin.add(hub);
 }
 const flame=new THREE.Mesh(new THREE.ConeGeometry(.22,1.1,7),new THREE.MeshBasicMaterial({color:'#9bfff0'}));flame.position.set(-.7,.4,-2.55);flame.rotation.x=-Math.PI/2;flame.visible=false;flame.name='boost flame';root.add(flame);
 let spin=0;const materials=[paint,rubber,chrome,lamp,red,blue,skin,hair,hairDark,shirt,white];
 function update(s:KartState,dt:number,time:number,steer=0,ghost=false){root.position.set(s.x,0,s.z);root.rotation.y=s.yaw;body.rotation.z=THREE.MathUtils.lerp(body.rotation.z,steer*Math.abs(s.speed)*.002,1-Math.exp(-9*dt));spin+=s.speed*dt/.46;for(const wheel of wheels){wheel.rotation.y=wheel.position.z>0?-steer*.3:0;wheel.getObjectByName('wheel-spin')!.rotation.x=spin;}flame.visible=s.boosting>0;flame.scale.y=.8+Math.sin(time*70)*.2;materials.forEach(m=>{m.transparent=ghost;m.opacity=ghost?.55:1;m.depthWrite=!ghost;});}
 return {root,update,setColor:(_value:string)=>{}};
}
