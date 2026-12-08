import {landmarkIds} from './landmarks.ts';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildingFrames, props, specialHouseIds } from './scenery-layout.ts';
import { track } from './track.ts';
import { nearestTrack } from './physics.ts';

// Batch by material and spatial cell: house detail can be culled as the kart
// moves, instead of issuing one draw call per window, wall, tree or roof.
export function makeEstateScenery(){
  const root=new THREE.Group(),details=new THREE.Group();root.add(details);
  const colors={plaster:'#e9e8dd',plasterWarm:'#e9deca',plasterCool:'#c9d1ca',brick:'#9e5947',roof:'#655d4d',roofGrey:'#66706a',frame:'#f6f1de',glass:'#506d77',door:'#294740',wall:'#ebe9d9',lawn:'#91ad77',path:'#b6b7aa',metal:'#5e716e',bark:'#77604b',leaves:'#719665',leavesLight:'#8da965',lamp:'#fff0bf',hedge:'#577f56'};
  type Key=keyof typeof colors;
  const materials=Object.fromEntries(Object.entries(colors).map(([k,color])=>[k,new THREE.MeshStandardMaterial({color,roughness:.92})])) as Record<Key,THREE.MeshStandardMaterial>;
  materials.lamp.emissive.set('#f9d998');materials.lamp.emissiveIntensity=.3;
  const batches=new Map<string,{geometry:THREE.BufferGeometry[];material:Key;detail:boolean}>();
  const matrix=new THREE.Matrix4(),quaternion=new THREE.Quaternion(),axis=new THREE.Vector3(0,1,0);
  let sourcePieces=0;
  function add(g:THREE.BufferGeometry,key:Key,x:number,y:number,z:number,yaw=0,detail=false){
    quaternion.setFromAxisAngle(axis,yaw);matrix.compose(new THREE.Vector3(x,y,z),quaternion,new THREE.Vector3(1,1,1));g.applyMatrix4(matrix);
    if(g.index){const flat=g.toNonIndexed();g.dispose();g=flat;}g.deleteAttribute('uv');
    if(!g.getAttribute('normal'))g.computeVertexNormals();
    const cell=`${Math.floor(x/80)},${Math.floor(z/80)}`,id=`${cell}/${key}/${detail}`;
    if(!batches.has(id))batches.set(id,{geometry:[],material:key,detail});batches.get(id)!.geometry.push(g);sourcePieces++;
  }
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,key:Key,yaw=0,detail=false)=>add(new THREE.BoxGeometry(w,h,d),key,x,y,z,yaw,detail);
  function hipRoof(x:number,z:number,w:number,d:number,height:number,yaw:number,key:Key){
    const h=Math.min(2.3,Math.min(w,d)*.32),inset=Math.min(w*.24,d*.46),a=-w/2-.12,b=w/2+.12,c=-d/2-.12,e=d/2+.12;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([a,0,c,b,0,c,b,0,e,a,0,e,a+inset,h,0,b-inset,h,0],3));
    g.setIndex([0,4,5,0,5,1,1,5,2,2,5,4,2,4,3,3,4,0]);g.computeVertexNormals();
    add(g,key,x,height+.06,z,yaw);
  }
  let detailedHouses=0,roofCount=0;
  for(const {building:b,frame:f} of buildingFrames){
    if(specialHouseIds.has(b.osmWay)||landmarkIds.has(b.osmWay))continue;
    const tone:Key=b.osmWay%5===0?'plasterWarm':b.osmWay%7===0?'plasterCool':'plaster';
    const shape=new THREE.Shape();b.points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));
    // Extrude in world coordinates; batching translation is zero here.
    const base=new THREE.ExtrudeGeometry(shape,{depth:b.height,bevelEnabled:false,steps:1}).rotateX(-Math.PI/2);
    // Use the footprint centre as the batching cell while retaining world vertices.
    base.translate(-f.x,0,-f.z);add(base,tone,f.x,0,f.z);
    const house=f.rectangular&&f.width<24&&f.depth<18&&b.height<=9;
    if(house){hipRoof(f.x,f.z,f.width,f.depth,b.height,-f.angle,b.osmWay%6===0?'roofGrey':'roof');roofCount++;}
    else{
      // Irregular/large footprints stay flat-roofed rather than being invented shops.
      const cap=new THREE.ShapeGeometry(shape).rotateX(-Math.PI/2);cap.translate(-f.x,0,-f.z);add(cap,'roofGrey',f.x,b.height+.025,f.z);
    }
    if(!house||f.distance>66)continue;detailedHouses++;
    const c=Math.cos(f.angle),s=Math.sin(f.angle);
    const localBox=(u:number,y:number,v:number,w:number,h:number,d:number,key:Key,detail=true)=>box(f.x+u*c-v*s,y,f.z+u*s+v*c,w,h,d,key,-f.angle,detail);
    const n=nearestTrack(f,track),du=(n.x-f.x)*c+(n.z-f.z)*s,dv=-(n.x-f.x)*s+(n.z-f.z)*c;
    // Choose an approximate street-facing side; windows also appear at the rear.
    const front=dv>=0?1:-1;
    for(const side of [-1,1]){
      const v=side*(f.depth/2+.045),count=Math.max(1,Math.floor((f.width-1.2)/2.7));
      if(side===front){
        localBox(0,b.height*.24,v,f.width,b.height*.48,.07,'brick',false);
        // Repeat the estate's white horizontal upper cladding on brick bases.
        for(let y=3.12;y<b.height-.15;y+=.75)localBox(0,y,v+side*.07,f.width,.035,.045,'frame');
        localBox(0,2.98,v+side*.17,f.width+.12,.16,.43,'roof',false);
      }
      for(let row=0;row<(b.height>4?2:1);row++)for(let k=0;k<count;k++){
        const u=(k-(count-1)/2)*Math.min(2.8,f.width/(count+.2)),y=row?b.height*.76:1.6;
        if(side===front&&row===0&&k===count-1)continue;
        const w=Math.min(2.35,(f.width-.65)/(count+.22)),h=row?1.25:1.45;
        localBox(u,y,v+side*.06,w+.17,h+.17,.12,'frame');localBox(u,y,v+side*.135,w,h,.05,'glass');
        localBox(u,y,v+side*.17,.055,h,.025,'frame');localBox(u,y+h*.22,v+side*.17,w,.045,.025,'frame');localBox(u,y-h/2-.12,v+side*.16,w+.25,.08,.25,'frame');
      }
      if(side===front){const u=(count-1)/2*Math.min(2.8,f.width/(count+.2));localBox(u,1.13,v+side*.06,1.13,2.26,.13,'frame');localBox(u,1.1,v+side*.145,.94,2.14,.06,'door');}
    }
    // Brick gable ends and white eaves are characteristic of the boulevard rows.
    if(b.osmWay%3!==0)for(const side of [-1,1])localBox(side*(f.width/2+.025),b.height/2,0,.045,b.height,f.depth,'brick',false);
    for(const side of [-1,1])localBox(0,b.height+.02,side*(f.depth/2+.09),f.width+.3,.16,.23,'frame',false);
    // A few windows in the gable ends avoid blank roadside walls.
    for(const side of [-1,1])for(const y of b.height>4?[1.6,b.height*.76]:[1.6]){
      localBox(side*(f.width/2+.045),y,0,.1,1.32,1.15,'frame');localBox(side*(f.width/2+.11),y,0,.04,1.15,1,'glass');
    }
    if(b.osmWay%3!==0){
      localBox(-f.width*.22,b.height+1.1,.45,.7,2.05,.65,'plaster',false);
      for(const u of [-.19,.19])localBox(-f.width*.22+u,b.height+2.2,.45,.13,.28,.15,'brick',false);
    }
    // Front garden strips stay on the property side of the widening corridor.
    if(Math.abs(dv)>Math.abs(du)&&f.depth<13&&f.distance>18&&f.distance<37){
      const gardenDepth=Math.min(4.4,Math.max(0,f.distance-f.depth/2-12));
      if(gardenDepth>1.3){
        const v=front*(f.depth/2+gardenDepth/2+.15);
        const centre={x:f.x-v*s,z:f.z+v*c};
        const corners=[-1,1].flatMap(su=>[-1,1].map(sv=>{
          const u=su*f.width/2,vv=v+sv*gardenDepth/2;
          return {x:f.x+u*c-vv*s,z:f.z+u*s+vv*c};
        }));
        if(nearestTrack(centre,track).distance-gardenDepth/2>11.4&&corners.every(p=>nearestTrack(p,track).distance>10.5)){
          localBox(0,.035,v,f.width-.25,.06,gardenDepth,'lawn',false);
          localBox(0,.065,v,.8,.05,gardenDepth,'path',false);
          // Leave a real opening for the path; no wall crosses the racing road.
          const edge=front*(f.depth/2+gardenDepth),panel=(f.width-.95)/2;
          for(const side of [-1,1])localBox(side*(panel/2+.48),.4,edge,panel,.76,.2,'wall');
        }
      }
    }
  }
  for(const [i,p] of props.entries()){
    if(p.kind==='tree'){
      add(new THREE.CylinderGeometry(.16,.32,p.size*.65,8),'bark',p.x,p.size*.325,p.z);
      // Overlapping rounded lobes give mature street trees broad, full crowns.
      add(new THREE.SphereGeometry(p.radius*.83,6,5).scale(1,1.08,1),'leaves',p.x,p.size*.73,p.z,p.yaw);
      for(let j=0;j<4;j++){
        const a=j*Math.PI*2/4+p.yaw,offset=p.radius*.38;
        add(new THREE.SphereGeometry(p.radius*.64,6,4).scale(1,1.12,1),j%3===0?'leavesLight':'leaves',p.x+Math.cos(a)*offset,p.size*(.68+(j%2)*.10),p.z+Math.sin(a)*offset,p.yaw);
      }
    }else if(p.kind==='lamp'){
      add(new THREE.CylinderGeometry(.065,.12,p.size,6),'metal',p.x,p.size/2,p.z);
      const dx=Math.sin(p.yaw),dz=Math.cos(p.yaw);
      box(p.x+dx*.75,p.size-.1,p.z+dz*.75,.10,.14,1.6,'metal',p.yaw);
      box(p.x+dx*1.4,p.size-.18,p.z+dz*1.4,.43,.18,.85,'metal',p.yaw);
      box(p.x+dx*1.4,p.size-.28,p.z+dz*1.4,.33,.04,.64,'lamp',p.yaw);
    }else{
      box(p.x,.55,p.z,1.2,1.05,1.2,'hedge',p.yaw,true);
    }
  }
  let triangles=0;
  for(const bucket of batches.values()){
    const merged=mergeGeometries(bucket.geometry)!;for(const g of bucket.geometry)g.dispose();
    merged.computeBoundingSphere();triangles+=merged.getAttribute('position').count/3;
    const mesh=new THREE.Mesh(merged,materials[bucket.material]);
    mesh.castShadow=!['glass','frame','lamp','path','lawn'].includes(bucket.material);mesh.receiveShadow=true;
    (bucket.detail?details:root).add(mesh);
  }
  const stats={buildings:buildingFrames.length,roofCount,detailedHouses,trees:props.filter(p=>p.kind==='tree').length,lamps:props.filter(p=>p.kind==='lamp').length,shrubs:props.filter(p=>p.kind==='hedge').length,sourcePieces,batches:batches.size,triangles};
  root.userData.scenery=stats;
  return {root,stats,quality:(low:boolean)=>{details.visible=!low;}};
}
