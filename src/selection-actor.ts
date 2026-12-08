import {makePeanutActor} from './peanut.ts';
import * as THREE from 'three';

// Separate standing selection rigs. Keep only the approved head geometry from
// the seated driver; never clone seats, steering wheels or driving limbs.
export function makeSelectionActor(id:string,driver:THREE.Object3D){
 if(id==='peanut')return makePeanutActor();
 const cleaning=id==='caroline',reading=id==='sean',vlog=id==='keelin',eating=id==='ellie',music=id==='saoirse',girl=id!=='sencha',fairy=id==='cora',root=new THREE.Group(),torso=new THREE.Group();root.name='selection-actor';root.add(torso);
 const skin=new THREE.MeshStandardMaterial({color:fairy?'#f1c6a5':'#edc3ae',roughness:.8});
 const clothes=new THREE.MeshStandardMaterial({color:cleaning?'#405879':vlog?'#ede4cc':eating?'#e9e7e2':music?'#5ab9cc':fairy?'#32aa88':'#25282c',roughness:.8});
 const trousers=new THREE.MeshStandardMaterial({color:fairy?'#609bbc':'#344b64',roughness:.85});
 const shoes=new THREE.MeshStandardMaterial({color:'#fff1d1',roughness:.8});
 const ownGeometries:THREE.BufferGeometry[]=[],ownMaterials:THREE.Material[]=[skin,clothes,trousers,shoes];
 function mesh(g:THREE.BufferGeometry,m:THREE.Material,parent:THREE.Object3D=torso){ownGeometries.push(g);const obj=new THREE.Mesh(g,m);obj.castShadow=true;parent.add(obj);return obj;}
 function ball(m:THREE.Material,x:number,y:number,z:number,rx:number,ry=rx,rz=rx){const obj=mesh(new THREE.SphereGeometry(1,12,8).scale(rx,ry,rz),m);obj.position.set(x,y,z);return obj;}
 const head=new THREE.Group();head.name='selection-head';head.position.y=2.3;torso.add(head);
 const cutoff=girl?2.02:1.34,cx=girl?0:.43,cy=girl?2.48:1.51,cz=girl?-.32:-.23;
 driver.traverse(o=>{if(!(o instanceof THREE.Mesh))return;const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,index=g.index;const positions:number[]=[],normals:number[]=[],uvs:number[]=[];
  for(let i=0;i<(index?.count??p.count);i+=3){const ids=[0,1,2].map(k=>index?index.getX(i+k):i+k);if(!ids.every(j=>p.getY(j)>cutoff))continue;
   for(const j of ids){positions.push(p.getX(j)-cx,p.getY(j)-cy,p.getZ(j)-cz);if(n)normals.push(n.getX(j),n.getY(j),n.getZ(j));if(uv)uvs.push(uv.getX(j),uv.getY(j));}
  }
  if(!positions.length)return;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));if(normals.length)geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));else geo.computeVertexNormals();if(uvs.length)geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));mesh(geo,o.material as THREE.Material,head);
 });
 ball(skin,0,1.97,0,.15,.2,.15);ball(clothes,0,1.62,0,.42,.47,.23);ball(trousers,0,1.16,0,.34,.18,.22);
 function segment(m:THREE.Material,r:number){return mesh(new THREE.CylinderGeometry(r,r,1,10),m);}
 const arms=[-1,1].map(side=>({side,upper:segment(clothes,.12),lower:segment(skin,.095),hand:ball(skin,0,0,0,.12,.14,.12)}));
 const legs=[-1,1].map(side=>({side,upper:segment(trousers,.16),lower:segment(trousers,.12),shoe:ball(shoes,side*.23,.12,.15,.17,.12,.28)}));
 const up=new THREE.Vector3(0,1,0);
 function connect(obj:THREE.Mesh,a:THREE.Vector3,b:THREE.Vector3){obj.position.copy(a).add(b).multiplyScalar(.5);const delta=b.clone().sub(a);obj.scale.set(1,delta.length(),1);obj.quaternion.setFromUnitVectors(up,delta.normalize());}
 const wings:THREE.Group[]=[];
 if(fairy){
  const wingMat=new THREE.MeshStandardMaterial({color:'#caffed',emissive:'#528d80',emissiveIntensity:.2,transparent:true,opacity:.72,side:THREE.DoubleSide,roughness:.4});ownMaterials.push(wingMat);
  for(const side of [-1,1]){const wing=new THREE.Group();wing.name='pixie-wing';wing.position.set(side*.22,1.72,-.2);torso.add(wing);wings.push(wing);
   for(const [y,z,sx,sy] of [[.38,-.05,.48,.72],[-.32,-.03,.35,.42]]){const obj=mesh(new THREE.SphereGeometry(1,12,8).scale(sx,sy,.045),wingMat,wing);obj.position.set(side*.5,y,z);obj.rotation.z=-side*.35;}
  }
 }
 const prop=new THREE.Group();prop.name=cleaning?'floor-mop':reading?'reading-cigarette':vlog?'vlog-phone-prop':music?'microphone':eating?'doughnut-snack':'no-prop';torso.add(prop);
 if(music){
  const micBlack=new THREE.MeshStandardMaterial({color:'#14191d',metalness:.4,roughness:.4}),micGrille=new THREE.MeshStandardMaterial({color:'#30373b',metalness:.55,roughness:.55});ownMaterials.push(micBlack,micGrille);
  const handle=mesh(new THREE.CylinderGeometry(.055,.066,.45,12),micBlack,prop);handle.position.y=-.22;
  const grille=mesh(new THREE.SphereGeometry(.12,14,10).scale(1,1.23,1),micGrille,prop);grille.position.y=.1;
  const collar=mesh(new THREE.CylinderGeometry(.09,.075,.045,12),micBlack,prop);collar.position.y=-.04;
  const ring=mesh(new THREE.TorusGeometry(.106,.009,6,16).rotateX(Math.PI/2),micBlack,prop);ring.position.y=.065;
 }
 if(vlog){const phone=mesh(new THREE.BoxGeometry(.18,.34,.025),clothes,prop);phone.name='vlog-phone';phone.position.y=.1;const screen=mesh(new THREE.BoxGeometry(.15,.29,.006),shoes,prop);screen.position.set(0,.1,.017);const lens=mesh(new THREE.SphereGeometry(.018,8,6),shoes,prop);lens.position.set(.05,.22,-.019);}
 if(eating){const pastry=new THREE.MeshStandardMaterial({color:'#d69a5c'}),frost=new THREE.MeshStandardMaterial({color:'#ee95ba'});ownMaterials.push(pastry,frost);mesh(new THREE.TorusGeometry(.16,.075,8,20),pastry,prop);const glaze=mesh(new THREE.TorusGeometry(.16,.052,8,20),frost,prop);glaze.position.z=.055;}
 const book=new THREE.Group();book.name='reading-book';torso.add(book);book.visible=reading;
 const smoke:THREE.Mesh[]=[];
 if(reading){
  const cover=new THREE.MeshStandardMaterial({color:'#79524a'}),paper=new THREE.MeshStandardMaterial({color:'#fff2d4'}),ember=new THREE.MeshBasicMaterial({color:'#e88742'});ownMaterials.push(cover,paper,ember);
  for(const side of [-1,1]){const page=mesh(new THREE.BoxGeometry(.27,.06,.36),paper,book);page.position.x=side*.14;page.rotation.z=side*.15;const binding=mesh(new THREE.BoxGeometry(.29,.015,.38),cover,book);binding.position.set(side*.14,-.04,0);binding.rotation.z=side*.15;}
  const cigarette=mesh(new THREE.CylinderGeometry(.014,.014,.23,8).rotateX(Math.PI/2),paper,prop);cigarette.position.z=.1;const tip=mesh(new THREE.SphereGeometry(.018,8,6),ember,prop);tip.position.z=.22;
  for(let i=0;i<5;i++){const m=new THREE.MeshBasicMaterial({color:'#d9e2de',transparent:true,opacity:.15,depthWrite:false});ownMaterials.push(m);const puff=mesh(new THREE.SphereGeometry(1,8,6),m);puff.name='smoke-puff';smoke.push(puff);}
 }
 let mopShaft:THREE.Mesh|null=null;
 if(cleaning){const wood=new THREE.MeshStandardMaterial({color:'#b48b61'});ownMaterials.push(wood);mopShaft=mesh(new THREE.CylinderGeometry(.025,.025,1,8),wood);const mop=mesh(new THREE.BoxGeometry(.52,.07,.2),shoes,prop);mop.name='mop-head';}
 const mouthMat=new THREE.MeshStandardMaterial({color:'#743e4b'});ownMaterials.push(mouthMat);
 const mouth=mesh(new THREE.SphereGeometry(1,10,8).scale(.085,.045,.015),mouthMat,head);mouth.position.set(0,-.23,.35);mouth.visible=music||eating||vlog;
 function update(t:number){
  const cycle=t%3.6;
  const punch=(centre:number)=>Math.pow(Math.max(0,Math.cos((cycle-centre)*Math.PI/.52)),6)*(Math.abs(cycle-centre)<.52?1:0);
  const mopTop=new THREE.Vector3(-.15,1.82,.42),mopBottom=new THREE.Vector3(Math.sin(t*1.8)*.4,.045,1.05+Math.sin(t*1.8)*.22);
  if(cleaning){prop.position.copy(mopBottom);connect(mopShaft!,mopTop,mopBottom);head.rotation.x=.2;}
  const jab=punch(.7),cross=punch(1.55),bite=(1-Math.cos(t*1.8))/2;
  if(music||eating||vlog)mouth.scale.y=.5+Math.abs(Math.sin(t*(music?7:5)))*1.8;
  root.position.set(-2.2,fairy?.5+Math.sin(t*2.2)*.17:0,fairy?Math.sin(t*1.7)*.12:.15);
  root.rotation.y=.5+(fairy?Math.sin(t*1.4)*.15:Math.sin(t*3)*.08);
  torso.position.y=fairy?0:music?.05*Math.sin(t*4):.035*Math.sin(t*7);torso.rotation.y=music?Math.sin(t*2)*.2:fairy||eating?0:(cross-jab)*.18;head.rotation.z=music?Math.sin(t*4)*.1:0;head.rotation.y=fairy?Math.sin(t*1.3)*.12:-(cross-jab)*.12;
  for(const a of arms){const side=a.side,p=side<0?jab:cross;
   const shoulder=new THREE.Vector3(side*.36,1.84,0);
   const elbow=cleaning?new THREE.Vector3(side*.4,1.46,.35):reading?new THREE.Vector3(side*.45,1.47,.23):vlog?new THREE.Vector3(side*.5,1.6,.22):eating?new THREE.Vector3(side*.48,1.5,.2):music?new THREE.Vector3(side*.48,1.65,.3):fairy?new THREE.Vector3(side*.62,1.53+Math.sin(t*2+side)*.06,.05):new THREE.Vector3(side*(.49-.1*p),1.56+.29*p,.3+.35*p);
   const fist=cleaning?mopTop.clone().lerp(mopBottom,side<0?.25:.48):reading?(side<0?new THREE.Vector3(-.16,1.4,.55):new THREE.Vector3(.46-bite*.34,1.38+bite*.66,.45)):vlog?(side<0?new THREE.Vector3(-.45,2.2+Math.sin(t*1.5)*.04,1.0):new THREE.Vector3(.6+Math.sin(t*2)*.12,1.65+Math.sin(t*3)*.25,.35)):eating?(side<0?new THREE.Vector3(-.14,1.47+bite*.55,.5):new THREE.Vector3(.48,1.2,.2)):music?(side<0?new THREE.Vector3(-.1,2.02,.57):new THREE.Vector3(.6+Math.sin(t*2)*.16,1.65+Math.sin(t*3)*.35,.35)):fairy?new THREE.Vector3(side*.75,1.32+Math.sin(t*2+side)*.1,.2):new THREE.Vector3(side*(.24-.12*p),2.04-.12*p,.51+.67*p);
   connect(a.upper,shoulder,elbow);connect(a.lower,elbow,fist);a.hand.position.copy(fist);if(reading&&side>0)prop.position.copy(fist);if(side<0&&(music||eating||vlog)){prop.position.copy(fist);prop.position.y+=music?.1:.03;prop.rotation.x=vlog?-.08:music?-.4:-bite*.3;}
  }
  for(const l of legs){const side=l.side,x=side*.23,z=fairy?Math.sin(t*2+side)*.09:side*.13;
   const hip=new THREE.Vector3(x,1.16,0),knee=new THREE.Vector3(x*1.25,.62,z+.06),ankle=new THREE.Vector3(x*1.4,.2,z);
   connect(l.upper,hip,knee);connect(l.lower,knee,ankle);l.shoe.position.set(ankle.x,.12,z+.12);
  }
  if(reading){head.rotation.x=.18+.07*Math.sin(t*1.4);head.rotation.y=Math.sin(t*.8)*.05;book.position.set(-.12,1.43,.56);book.rotation.x=.12;smoke.forEach((p,i)=>{const cycleLength=Math.PI*2/1.8,phase=t%cycleLength,age=(phase-2.0-i*.09)/1.2;p.visible=age>=0&&age<1;const a=Math.max(0,Math.min(1,age));p.position.set(Math.sin(t*2+i)*a*.15,2.06+a*.55,.42+a*.85);p.scale.set(.07+a*.2,.055+a*.15,.07+a*.2);(p.material as THREE.MeshBasicMaterial).opacity=(1-a)*.48;});}
  wings.forEach((wing,i)=>{wing.rotation.y=(i?1:-1)*(.35+Math.sin(t*12)*.65);});
 }
 update(0);
 return {root,update,dispose(){ownGeometries.forEach(g=>g.dispose());ownMaterials.forEach(m=>m.dispose());}};
}
