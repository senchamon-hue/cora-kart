import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeWallSign} from './wall-sign.ts';
import * as THREE from 'three';
import { estate, home } from './track.ts';

// Original low-poly geometry informed by the supplied frontage screenshots.
// Footprints stay mapped; facade heights and garden dimensions are a first pass.
export function makeHome() {
  const root=new THREE.Group();
  root.position.set(home.x,0,home.z);
  const footprint=estate.buildings.find(b=>b.home)!.points;
  root.rotation.y=-Math.atan2(footprint[0][1]-footprint[1][1],footprint[0][0]-footprint[1][0]);
  const material=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.9});
  const cream=material('#e9e5d5'),brick=material('#a75d48'),roof=material('#615b4a'),frame=material('#f8f3e5'),glass=material('#63858c'),door=material('#253c39'),grass=material('#7d9d60'),path=material('#aba99a'),trunk=material('#76614b'),leaf=material('#6f935b');
  const cube=(x:number,y:number,z:number,w:number,h:number,d:number,mat:THREE.Material)=>{
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;root.add(m);return m;
  };
  const width=6.27,depth=8.1;
  // Cora's half and its attached neighbour share a hipped roof.
  cube(-width/2,3,0,width*2,6,depth,cream);
  for(const cx of [0,-width]){
    cube(cx,1.48,-depth/2-.035,width,2.96,.08,brick);
    // Shallow front roof across the ground-floor extension.
    cube(cx,2.94,-depth/2-.17,width+.15,.18,.55,roof);
    const window=(x:number,y:number,w:number,h:number)=>{
      cube(x,y,-depth/2-.10,w+.17,h+.17,.13,frame);
      cube(x,y,-depth/2-.18,w,h,.07,glass);
      cube(x,y,-depth/2-.225,.065,h,.025,frame);
      cube(x,y-h/2-.10,-depth/2-.20,w+.25,.09,.28,frame);
    };
    window(cx-1.46,4.54,2.43,1.35);window(cx+1.56,4.54,.95,1.35);
    window(cx-1.46,1.66,2.43,1.45);
    cube(cx+1.58,1.17,-depth/2-.12,1.15,2.34,.17,frame);
    cube(cx+1.58,1.12,-depth/2-.23,.94,2.18,.09,door);
    cube(cx+1.91,1.15,-depth/2-.30,.045,.23,.05,frame);
  }
  // White gutters, downpipes, brick joints and the glazed panel beside the door.
  for(const cx of [0,-width]){
    for(let y=.2;y<2.9;y+=.19)cube(cx,y,-depth/2-.082,width,.018,.015,cream);
    for(const x of [cx-width/2+.05,cx+width/2-.05])cube(x,3,-depth/2-.22,.075,5.9,.075,frame);
    cube(cx,6.02,-depth/2-.17,width+.2,.13,.22,frame);
    cube(cx+2.21,1.25,-depth/2-.25,.25,2.1,.07,glass);
    cube(cx+1.58,.15,-depth/2-.5,1.4,.15,.8,path);
  }
  // Hip roof: all slopes meet at a short central ridge, with a visible eave.
  const left=-width*1.5-.22,right=width/2+.22,front=-depth/2-.25,back=depth/2+.25;
  const ridgeL=left+2.8,ridgeR=right-2.8,y=6.12,peak=8.25;
  const pos=[left,y,front,right,y,front,right,y,back,left,y,back,ridgeL,peak,0,ridgeR,peak,0];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setIndex([0,4,5,0,5,1,1,5,2,2,5,4,2,4,3,3,4,0]);g.computeVertexNormals();
  const roofMesh=new THREE.Mesh(g,roof);roofMesh.castShadow=true;root.add(roofMesh);
  cube(-width/2,7.8,.7,1.0,2.1,.85,cream);
  for(const x of [-width/2-.32,-width/2,-width/2+.32])cube(x,8.96,.7,.16,.28,.18,brick);
  // House garden, path, low painted boundary wall and two distinctive trees.
  cube(0,.035,-8.8,width,.07,9.1,grass);
  cube(1.58,.08,-8.8,.9,.09,9.1,path);
  cube(-.8,.42,-13.3,4.65,.8,.25,frame);
  cube(2.9,.42,-13.3,.58,.8,.25,frame);
  cube(3.02,.42,-8.8,.23,.8,9.0,frame);
  cube(-3.02,.42,-8.8,.23,.8,9.0,frame);
  // Tall rendered side boundary and white coping visible on the corner approach.
  cube(-3.2,1.05,-8.5,.22,2.1,8.8,cream);
  cube(-3.2,2.13,-8.5,.32,.13,8.8,frame);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/16,b=(i+1)*Math.PI/16,r=.8;
    const x=-2.4-r*Math.cos((a+b)/2),z=-12.5-r*Math.sin((a+b)/2);
    const panel=cube(x,.42,z,.18,.8,2*r*Math.sin((b-a)/2)+.03,frame);panel.rotation.y=-(a+b)/2;
  }
  function tree(x:number,z:number,size:number){
    cube(x,size*.42,z,.17,size*.84,.17,trunk);
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(size*.36,1),leaf);
    crown.position.set(x,size*.86,z);crown.scale.set(1,.92,.85);crown.castShadow=true;root.add(crown);
  }
  tree(-1.8,-9.7,4.0);tree(1,-11,2.7);
  const darkGlass=material('#344953'),mortar=material('#c8977b'),metal=material('#aab0a5');
  // Individual brick courses and staggered joints around the frontage.
  for(const cx of [0,-width]){
    for(let row=0;row<14;row++)for(let col=0;col<19;col++)cube(cx-width/2+.12+col*.33+(row%2)*.16,.21+row*.19,-depth/2-.084,.014,.17,.012,mortar);
    // Glazing subdivisions, white sills, letterbox and recessed door panels.
    for(const [x,y,w,h] of [[cx-1.46,4.54,2.43,1.35],[cx+1.56,4.54,.95,1.35],[cx-1.46,1.66,2.43,1.45]]){
      for(const side of [-1,1])cube(x+side*w/3,y,-depth/2-.23,.04,h,.03,frame);
      cube(x,y+h*.23,-depth/2-.24,w,.045,.035,frame);
      cube(x,y-h/2-.06,-depth/2-.32,w+.24,.10,.28,frame);
    }
    cube(cx+1.58,1.15,-depth/2-.29,.36,.055,.035,metal);
    for(const y of [.47,1.67])cube(cx+1.58,y,-depth/2-.29,.69,.58,.025,darkGlass);
    // Sloped tiled canopy over the ground-floor frontage.
    const canopy=cube(cx,3.05,-depth/2-.47,width+.18,.12,1.05,roof);canopy.rotation.x=-.32;
    for(let i=0;i<19;i++)cube(cx-width/2+i*.34,3.05,-depth/2-.47,.018,.14,1.05,frame).rotation.x=-.32;
  }
  // Fine roof tile courses follow the two broad slopes of the hip roof.
  const tileLines:number[]=[];
  for(const side of [-1,1])for(let i=1;i<18;i++){
    const t=i/18,z=side*(depth/2+.25)*(1-t),yy=6.14+2.13*t;
    tileLines.push(left+2.8*t,yy,z,right-2.8*t,yy,z);
  }
  const tileGeometry=new THREE.BufferGeometry();tileGeometry.setAttribute('position',new THREE.Float32BufferAttribute(tileLines,3));root.add(new THREE.LineSegments(tileGeometry,new THREE.LineBasicMaterial({color:'#807663'})));
  for(const x of [.98,2.18]){cube(x,.53,-13.3,.35,1.06,.36,frame);cube(x,1.1,-13.3,.47,.12,.47,frame);}
  // An open pair of iron leaves makes the garden entrance easy to recognise.
  const gardenGate=new THREE.Group();gardenGate.name='front garden gate';root.add(gardenGate);
  for(const side of [-1,1]){
    const leafGate=new THREE.Group();leafGate.position.set(1.58+side*.53,0,-13.3);leafGate.rotation.y=side*.8;gardenGate.add(leafGate);
    const add=(x:number,y:number,w:number,h:number)=>{const bar=new THREE.Mesh(new THREE.BoxGeometry(w,h,.055),door);bar.position.set(x,y,0);bar.castShadow=true;leafGate.add(bar);};
    for(const y of [.22,1.06])add(-side*.24,y,.48,.06);
    for(let i=0;i<5;i++)add(-side*(.045+i*.1),.64,.032,.86);
    add(-side*.45,.68,.055,.92);
  }
  // Low shrubs and the hedge against the tall corner boundary.
  for(let i=0;i<13;i++){
    const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(.48,1),leaf);shrub.scale.set(.8,1.25,1);shrub.position.set(-2.65,.65,-5.2-i*.5);root.add(shrub);
  }
  for(const [x,z,r] of [[.1,-5.2,.7],[2.4,-5.1,.42],[-2,-5.3,.4]]){const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),leaf);shrub.position.set(x,r*.65,z);shrub.scale.y=.7;root.add(shrub);}
  // Small frontage fittings: number plaque, vent, door light and drain grate.
  cube(2.52,1.7,-depth/2-.10,.26,.32,.045,door);
  for(let i=0;i<3;i++)cube(2.52,1.80-i*.09,-depth/2-.13,.12,.025,.015,frame);
  cube(2.58,1.71,-depth/2-.13,.023,.2,.015,frame);
  cube(2.4,2.35,-depth/2-.18,.14,.23,.15,metal);
  cube(2.4,2.35,-depth/2-.27,.10,.16,.05,frame);
  cube(-2.72,.35,-depth/2-.10,.32,.2,.05,metal);
  cube(1.58,.14,-12.7,.56,.025,.25,metal);
  for(let i=0;i<6;i++)cube(1.34+i*.09,.16,-12.7,.025,.012,.22,door);
  // Thin curtain edges sit behind the larger front windows.
  for(const cx of [0,-width])for(const y of [1.66,4.54])for(const side of [-1,1])cube(cx-1.46+side*.98,y,-depth/2-.22,.15,1.13,.018,cream);
  // Batch all static mesh detail by material to keep this landmark affordable.
  const batches=new Map<THREE.Material,THREE.BufferGeometry[]>(),originals:THREE.Mesh[]=[];
  root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert();
  root.traverse(o=>{if(!(o instanceof THREE.Mesh)||Array.isArray(o.material))return;const g=o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld));g.deleteAttribute('uv');if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material)!.push(g);originals.push(o);});
  for(const o of originals){o.removeFromParent();o.geometry.dispose();}
  for(const [m,gs] of batches){
    const flat=gs.map(g=>{if(g.index){const converted=g.toNonIndexed();g.dispose();return converted;}return g;});
    const merged=mergeGeometries(flat);if(!merged)throw new Error('House geometry could not be combined');
    const mesh=new THREE.Mesh(merged,m);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);flat.forEach(g=>g.dispose());
  }
  const address=makeWallSign('3 VERBENA LAWN',"CORA’S HOUSE",4.6,1.2);address.position.set(-.9,1.45,-13.53);root.add(address);
  const sideAddress=makeWallSign('3 VERBENA LAWN',"CORA’S HOUSE",5.2,1.25);sideAddress.position.set(-3.38,1.22,-8.3);sideAddress.rotation.y=Math.PI/2;root.add(sideAddress);
  return root;
}
