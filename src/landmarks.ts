import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeWallSign} from './wall-sign.ts';
import * as THREE from 'three';
import {estate,track} from './track.ts';
import {nearestTrack} from './physics.ts';
import {frameFor} from './scenery-layout.ts';
export const landmarkIds=new Set([183239723,183239725,183239730]);
// Original geometry using the supplied street views. Dimensions remain approximate.
export function makeLandmarks(){
 const root=new THREE.Group();root.name='estate-landmarks';
 const mat=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.9});
 const panels=['#b3b6b4','#c6c7bf','#929e9f','#d5d3c5'].map(mat);
 const brick=mat('#965741'),cream=mat('#e7e4d6'),glass=mat('#53646b'),white=mat('#f4f1e7'),roof=mat('#4d504b'),red=mat('#a1322d'),hedge=mat('#6e8546'),concrete=mat('#b0aca0'),metal=mat('#474c48');
 function box(parent:THREE.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,m:THREE.Material){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 function sign(parent:THREE.Object3D,text:string,x:number,y:number,z:number,w:number,color='#f6e7be'){
  // Canvas only when a browser is present; geometry checks also run in Node.
  if(typeof document==='undefined')return;
  const c=document.createElement('canvas');c.width=1024;c.height=128;const ctx=c.getContext('2d');if(!ctx)return;ctx.fillStyle='#292f2d';ctx.fillRect(0,0,1024,128);ctx.fillStyle=color;ctx.font='bold 62px sans-serif';ctx.textAlign='center';ctx.fillText(text,512,88);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;box(parent,x,y,z,w,.65,.07,new THREE.MeshBasicMaterial({map:t}));
 }
 function windows(parent:THREE.Object3D,width:number,z:number,y:number,count:number){for(let i=0;i<count;i++){const x=(i-(count-1)/2)*(width/count);box(parent,x,y,z,width/count-.13,1.5,.12,white);box(parent,x,y,z+.08,width/count-.28,1.3,.08,glass);box(parent,x,y,z+.14,.06,1.35,.04,white);box(parent,x,y,z+.15,width/count-.22,.06,.04,white);}}
 const school=new THREE.Group();school.name='Bayside school';school.position.set(-114,0,199);school.rotation.y=1.16;root.add(school);
 box(school,0,1.8,0,76,3.6,14,cream);box(school,0,3.7,0,77,.25,15,roof);box(school,0,4.3,-2,23,1.2,10,brick);
 for(const side of [-1,1]){const wing=new THREE.Group();wing.position.x=side*25;school.add(wing);windows(wing,24,7.1,1.95,12);}
 box(school,0,2.25,7.6,15,.25,4.4,cream);for(const x of [-6,-2,2,6])box(school,x,1.1,9.5,.24,2.2,.24,cream);box(school,0,1.25,7.18,3,2.5,.15,glass);sign(school,'SCOIL MUIRE AGUS IÓSEF',0,3.08,7.25,16);
 box(school,0,.06,11,76,.1,7,concrete);for(const x of [-30,-24,-18,18,24,30])box(school,x,.48,14.8,5.2,.95,.3,concrete);
 for(let i=0;i<3;i++){box(school,8+i*3,3.2,12,.07,6.4,.07,metal);const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.85),mat(['#369069','#546daf','#d8bd53'][i]));flag.position.set(8.75+i*3,5.9,12);flag.material.side=THREE.DoubleSide;school.add(flag);}
 // School parking bays, pedestrian railings and coloured entrance bollards.
 for(let i=0;i<15;i++)box(school,-34+i*4.8,.13,11.5,.07,.025,4.2,white);
 for(let i=0;i<24;i++){const x=-35+i*3;box(school,x,.52,15.4,.055,1.04,.055,metal);}
 box(school,0,.85,15.4,71,.055,.055,metal);
 for(let i=0;i<6;i++)box(school,-7+i*2.8,.52,17,.09,1.04,.09,[red,white,metal][i%3]);
 // The BaySciFest banner is legible on the supplied entrance photograph.
 sign(school,'BaySciFest',0,1.7,7.34,5.4,'#dc8652');
 // Irish tricolour, matching the entrance flag reference rather than a green rectangle.
 const irishFlag=school.children.find(o=>o instanceof THREE.Mesh&&o.geometry instanceof THREE.PlaneGeometry);
 if(irishFlag){irishFlag.visible=false;for(let stripe=0;stripe<3;stripe++){
  const cloth=new THREE.Mesh(new THREE.PlaneGeometry(.5,.85),mat(['#169b62','#ffffff','#ff883e'][stripe]));cloth.material.side=THREE.DoubleSide;cloth.position.set(8.25+stripe*.5,5.9,12.02);school.add(cloth);
 }}
 // Bin and entry gate details visible at the school boundary.
 for(const x of [-4.8,-3.7,-2.6]){box(school,x,.48,8.5,.7,.96,.65,metal);box(school,x,.99,8.5,.76,.09,.7,roof);}
 for(const side of [-1,1])for(let i=0;i<9;i++)box(school,side*2.3+(i-4)*.19,.65,15.5,.035,1.3,.045,metal);
 const innFootprint=estate.buildings.find(b=>b.osmWay===183239723)!;const f=frameFor(innFootprint);
 const inn=new THREE.Group();inn.name='Bayside Inn';inn.position.set(f.x,0,f.z);inn.rotation.y=-f.angle;root.add(inn);
 const w=f.width,d=f.depth;
 // Exterior planters and pub garden furniture from the street-side reference.
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const x=(i-1.5)*4;box(inn,x,.35,side*(d/2+2),2.6,.7,.65,metal);box(inn,x,.85,side*(d/2+2),2.5,.6,.7,hedge);
 }
box(inn,0,1.65,0,w,3.3,d,brick);box(inn,0,3.5,0,w+1,.3,d+1,roof);
 // The pub's recognisable red doors and dark fascia appear on both street faces.
 for(const side of [-1,1]){const face=new THREE.Group();face.rotation.y=side<0?Math.PI:0;inn.add(face);windows(face,w-2,d/2+.1,1.65,5);box(face,0,1.2,d/2+.26,1.65,2.4,.14,red);sign(face,'BAYSIDE INN',0,3.03,d/2+.28,w*.43);
 sign(face,'GUINNESS',-w*.34,3.03,d/2+.28,w*.23);sign(face,'GUINNESS',w*.34,3.03,d/2+.28,w*.23);
 // Red panels below white-framed pub windows, plus a pitched slate roof.
 for(let i=0;i<5;i++)box(face,(i-2)*(w-2)/5,.42,d/2+.22,(w-2)/5-.35,.65,.12,red);
 for(let row=0;row<12;row++)box(face,0,.2+row*.23,d/2+.03,w,.015,.012,cream);
box(face,0,.55,d/2+4,w+3,1.1,.4,brick);box(face,0,1.25,d/2+4,w+3,.5,.65,hedge);}
 for(const side of [-1,1]){const slope=box(inn,0,4.1,side*d*.25,w+1,.16,d*.54,roof);slope.rotation.x=side*.23;}
 const end=new THREE.Group();end.rotation.y=Math.PI/2;inn.add(end);sign(end,'BAYSIDE',0,3.08,w/2+.15,d*.65,'#db753f');
 for(const id of [183239725,183239730]){const b=estate.buildings.find(b=>b.osmWay===id)!;const f=id===183239730?{...frameFor(b),x:278,z:316,width:20,depth:52,angle:-.45}:frameFor(b),g=new THREE.Group();g.name=id===183239730?'Bayside shops grey panel block':'Bayside square community building';g.position.set(f.x,0,f.z);g.rotation.y=-f.angle;root.add(g);const height=id===183239730?11.5:4;
 box(g,0,height/2,0,f.width,height,f.depth,id===183239730?cream:brick);
 for(let row=0;row<Math.floor(height/.7);row++)for(let col=0;col<Math.floor(f.width/1.3);col++){if(id!==183239730)continue;const panel=panels[(row*7+col*3)%4];box(g,-f.width/2+.7+col*1.3,.35+row*.7,f.depth/2+.03,1.27,.67,.06,panel);}
 if(id===183239730){
  // Full long street-facing wing: the older footprint proxy omitted this mass.
  // The reference shows grey panel cladding, high horizontal glazing and a
  // cream return elevation; a front-only sign box could not represent it.
  g.name='Creche and retail long street wing';
  for(let row=0;row<16;row++)for(let col=0;col<34;col++)box(g,-f.width/2-.04,.35+row*.7,-f.depth/2+.8+col*1.5,.07,.67,1.47,panels[(row+col*3)%4]);
  for(const y of [2.1,7.8])for(let i=0;i<23;i++){
    const z=-24+i*2.15;box(g,-f.width/2-.10,y,z,.12,1.6,1.96,white);box(g,-f.width/2-.18,y,z,.05,1.38,1.76,glass);
  }
  box(g,-f.width/2-.26,.15,0,.6,.3,f.depth,concrete);
  box(g,-f.width/2-.2,1.25,-18,.1,2.5,2.8,glass);
  box(g,-f.width/2-.6,2.7,-18,1.2,.16,3.4,roof);
  for(const z of [-23,-16,-9,0,9,18,24])box(g,-f.width/2-.20,5.5,z,.075,11,.09,metal);
 }
 for(const side of [-1,1]){const face=new THREE.Group();face.rotation.y=side<0?Math.PI:0;g.add(face);windows(face,f.width-2,f.depth/2+.12,1.6,8);if(height>5)windows(face,f.width-2,f.depth/2+.12,7.5,12);if(id!==183239730)sign(face,'BAYSIDE',0,3.4,f.depth/2+.28,f.width-2);}}
 // Explicit striped closures where mapped side roads reach the continuous race boundary.
 const closures:THREE.Vector3[]=[];
 for(const road of estate.contextRoads)for(let i=1;i<road.points.length;i++){const a=road.points[i-1],b=road.points[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let k=0;k<=Math.ceil(length);k++){const t=k/Math.max(1,Math.ceil(length)),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,n=nearestTrack({x,z},track);if(Math.abs(n.distance-9.5)>.55||closures.some(p=>Math.hypot(p.x-x,p.z-z)<7))continue;closures.push(new THREE.Vector3(x,0,z));const gate=new THREE.Group();gate.name='closed side road';gate.position.set(x,0,z);gate.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);root.add(gate);for(const s of [-1,1])box(gate,s*2.7,.5,0,.3,1,.6,metal);for(let j=0;j<10;j++)box(gate,-2.7+j*.6,.7,0,.6,.5,.22,j%2?red:white);}}
 // Keep every solid landmark outside the established racing corridor.
 for(const group of root.children){
  for(let attempt=0;attempt<30;attempt++){
   root.updateMatrixWorld(true);let closest=Infinity;
   group.traverse(o=>{if(!(o instanceof THREE.Mesh))return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);closest=Math.min(closest,nearestTrack(v,track).distance);}});
   if(closest>=9.4)break;
   const n=nearestTrack(group.position,track),dx=group.position.x-n.x,dz=group.position.z-n.z,len=Math.hypot(dx,dz)||1;group.position.x+=dx/len;group.position.z+=dz/len;
  }
 }
 // Terrace tables sit between the inn frontage and its low garden wall.
 // The children line the school pavement behind the pedestrian railings.
 const skin=mat('#d4a887'),skinLight=mat('#f0c9a7'),hair=mat('#4a332a'),hairLight=mat('#9d6e3f'),navy=mat('#243f61'),blue=mat('#5499bb'),pink=mat('#d987a8'),green=mat('#6f9a72'),amber=mat('#c8862d'),foam=mat('#fff5d7');
 function sphere(parent:THREE.Object3D,x:number,y:number,z:number,r:number,m:THREE.Material){const o=new THREE.Mesh(new THREE.SphereGeometry(r,10,7),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
 function person(parent:THREE.Object3D,x:number,z:number,i:number,child:boolean,seated=false){
  const g=new THREE.Group();g.position.set(x,0,z);g.name=child?'school spectator':'inn spectator';parent.add(g);
  const body=child?1.17:seated?1.12:1.45,headY=child?1.65:seated?1.7:2.0,shirt=[navy,blue,pink,green,cream][i%5],face=i%3?skinLight:skin;
  box(g,0,body,0,child?.49:.65,child?.7:.8,.34,shirt);sphere(g,0,headY,0,child?.26:.31,face);sphere(g,0,headY+.17,-.035,child?.265:.315,i%4?hair:hairLight);
  // A visible face toward the road, alternating waves and claps at school.
  for(const side of [-1,1]){
   const waving=child&&((i+side+24)%4===0);const arm=box(g,side*(child?.39:.5),body+(waving?.29:-.14),-.08,.13,waving?.58:.54,.15,shirt);arm.rotation.z=waving?side*.5:side*.2;
   if(!seated)box(g,side*(child?.14:.17),child?.48:.43,0,child?.2:.25,child?.9:.82,.22,navy);
  }
  if(seated){for(const side of [-1,1])box(g,side*.18,.38,-.36,.24,.22,.7,navy);}
  return g;
 }
 const terrace=new THREE.Group();terrace.name='Bayside Inn outdoor seating';inn.add(terrace);
 for(let table=0;table<3;table++){
  const x=(table-1)*6.2,z=-d/2-2.25;
  box(terrace,x,.85,z,.10,1.7,.10,metal);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(.76,.76,.12,16),roof);top.position.set(x,1.52,z);terrace.add(top);
  for(const side of [-1,1]){
   const guest=person(terrace,x+side*1.13,z-.06,table*2+(side+1)/2,false,true);
   guest.rotation.y=side>0?-.55:.55;
   box(terrace,x+side*.4,1.66,z,.18,.28,.18,amber);
   box(terrace,x+side*.4,1.82,z,.2,.055,.2,foam);
   box(terrace,x+side*1.1,.46,z+.05,.58,.08,.58,metal);
  }
 }
 const crowd=new THREE.Group();crowd.name='school race spectators';school.add(crowd);
 for(let i=0;i<24;i++)person(crowd,-32+i*2.75,18.3+(i%3)*.42,i,true);
 for(let i=0;i<3;i++)person(crowd,-28+i*28,19.8,i+3,false);
 root.userData.spectators={schoolChildren:24,schoolAdults:3,innGuests:6,innTables:3};
 root.updateMatrixWorld(true);
 const batches=new Map<THREE.Material,THREE.BufferGeometry[]>(),originals:THREE.Mesh[]=[];
 root.traverse(o=>{if(!(o instanceof THREE.Mesh)||!o.visible||Array.isArray(o.material))return;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material)!.push(g);originals.push(o);});
 for(const o of originals){o.removeFromParent();o.geometry.dispose();}
 for(const [material,geometries] of batches){const mesh=new THREE.Mesh(mergeGeometries(geometries)!,material);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);geometries.forEach(g=>g.dispose());}
 // Added after batching so each texture stays on its named landmark wall.
 const schoolSign=makeWallSign('MUIRE IOSEF JUNIOR SCHOOL','BAYSIDE · CORA’S SCHOOL',13,2.0);schoolSign.position.set(-15,2.5,7.3);schoolSign.rotation.y=Math.PI;school.add(schoolSign);
 for(const side of [-1,1]){
  const pubSign=makeWallSign('THE BAYSIDE INN','BAYSIDE SQUARE',10,1.5);pubSign.position.set(0,2.65,side*(d/2+.5));pubSign.rotation.y=side>0?Math.PI:0;inn.add(pubSign);
 }
 return root;
}
