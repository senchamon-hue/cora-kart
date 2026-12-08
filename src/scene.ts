import {makePodium} from './podium.ts';
import {startCamera} from './start-camera.ts';
import {turnBoards} from './route-guidance.ts';
import {roadLayerGeometry,type RoadLayer} from './road-boundaries.ts';
import {makeSunnySky} from './sky.ts';
import {addSurfaceDetail} from './surface-detail.ts';
import {speedBumps} from './speed-bumps.ts';
import {gridSlot,gridYaw} from './grid.ts';
import {makeLandmarks} from './landmarks.ts';
import {makeDrivingEffects} from './driving-effects.ts';
import {makeGarage} from './garage';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { curve, circuitLength, estate, home, start, startYaw, track } from './track';
import { type KartState } from './physics';
import { makeHome } from './house';
import { makeKartMesh } from './kart';
import { coursePoint, type Race } from './race';
import {makeItemVisuals} from './item-visuals';
import { makeEstateScenery } from './scenery';
import { renderPixelRatio } from './controls';

export function makeScene(canvas:HTMLCanvasElement,options:{low?:boolean;touch?:boolean}={}) {
  let low=options.low??false;
  const viewport=()=>({width:Math.max(1,canvas.clientWidth||innerWidth),height:Math.max(1,canvas.clientHeight||innerHeight)});
  const initial=viewport();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' });
  renderer.setPixelRatio(renderPixelRatio(initial.width,initial.height,devicePixelRatio,low,options.touch??false));
  renderer.setSize(initial.width,initial.height,false);
  renderer.shadowMap.enabled = !low;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  scene.background = makeSunnySky();
  scene.fog = new THREE.Fog('#b9dfe4', 110, 330);
  const camera = new THREE.PerspectiveCamera(51, initial.width/initial.height, .1, 650);
  const hemi = new THREE.HemisphereLight('#eafff1', '#426852', 2.4); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff1cd', 3.2); sun.position.set(-30,60,20); sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-85;sun.shadow.camera.right=85;sun.shadow.camera.top=85;sun.shadow.camera.bottom=-85;sun.shadow.camera.far=180;sun.shadow.normalBias=.08;
  scene.add(sun,sun.target);
  const mat=(color:string,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
  const ground=mat('#a4b18c'), asphalt=mat('#465254'), mint=mat('#d3e8cc'), red=mat('#ef775e'), dark=mat('#183b3f'), yellow=mat('#f6d66d'), white=mat('#fff4d9');
  function mesh(geometry:THREE.BufferGeometry,material:THREE.Material,parent:THREE.Object3D=scene,x=0,y=0,z=0){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
  function box(x:number,y:number,z:number,w:number,h:number,d:number,material:THREE.Material,parent:THREE.Object3D=scene){return mesh(new THREE.BoxGeometry(w,h,d),material,parent,x,y,z);}
  const terrain=mesh(new THREE.PlaneGeometry(1500,1500),ground,scene,100,-.03,160);terrain.rotation.x=-Math.PI/2;terrain.castShadow=false;
  function shapeFrom(points:number[][]){const shape=new THREE.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));return shape;}
  const greenGeometry=estate.greens.map(p=>new THREE.ShapeGeometry(shapeFrom(p.points)).rotateX(-Math.PI/2));
  if(greenGeometry.length){const green=mesh(mergeGeometries(greenGeometry)!,mat('#8eb58b'));green.position.y=.004;green.castShadow=false;}
  const roadGeometry:THREE.BufferGeometry[]=[];
  for(const road of estate.contextRoads)for(let i=0;i<road.points.length-1;i++){
    const a=road.points[i],b=road.points[i+1],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(length<.01)continue;
    roadGeometry.push(new THREE.PlaneGeometry(6,length).rotateX(-Math.PI/2).rotateY(Math.atan2(b[0]-a[0],b[1]-a[1])).translate((a[0]+b[0])/2,.012,(a[1]+b[1])/2));
  }
  if(roadGeometry.length){const context=mesh(mergeGeometries(roadGeometry)!,asphalt);context.castShadow=false;}
  const scenery=makeEstateScenery();scene.add(scenery.root);
  const homeModel=makeHome(),landmarks=makeLandmarks();
  addSurfaceDetail(scenery.root);addSurfaceDetail(homeModel);addSurfaceDetail(landmarks);
  scene.add(homeModel);scene.add(landmarks);
  function roadLayer(name:RoadLayer,material:THREE.Material,y:number,height=0){
    const m=mesh(roadLayerGeometry(name,y,height),material);m.name=`road ${name}`;m.castShadow=height>0;return m;
  }
  roadLayer('asphalt',asphalt,.035);
  // Every layer is cut from the union of the same driving corridor. The inside
  // boundaries meet cleanly at sharp corners instead of doubling back into it.
  const concrete=mat('#bfc2b5'),verge=mat('#91ad77');
  for(const side of ['Left','Right'] as const){
    roadLayer(`pavement${side}`,concrete,.07);
    roadLayer(`verge${side}`,verge,.04);
    roadLayer(`shoulder${side}`,mint,.055);
    roadLayer(`edge${side}`,white,.06);
    roadLayer(`curbs${side}`,red,.055,.07);
    roadLayer(`barrier${side}`,side==='Left'?dark:mint,0,.7);
  }
  // Verbena Lawn was absent from the context-road extract. Reconstruct its
  // westward junction from the supplied map views, rather than filtering an empty list.
  const lawnRoad=new THREE.Group();lawnRoad.name='Verbena Lawn junction';scene.add(lawnRoad);
  box(-77,.105,-1.8,154,.08,10,asphalt,lawnRoad);
  for(const side of [-1,1]){
    box(-83,.12,-1.8+side*6.1,142,.09,2.1,concrete,lawnRoad);
    box(-83,.17,-1.8+side*5.1,142,.18,.16,concrete,lawnRoad);
  }
  // Broad flared mouth overlaps the main road shoulder so no grass/pavement
  // stripe runs across the opening. Only race blockers close the branch.
  box(-8,.15,-.8,18,.08,14,asphalt,lawnRoad);
  const launchClosure=new THREE.Group();launchClosure.name='barrier behind starting grid';lawnRoad.add(launchClosure);
  for(let i=0;i<12;i++)box(-58,.65,-6.3+i*.92,.3,.8,.88,i%2?red:white,launchClosure);
  launchClosure.visible=true;
  for(const z of [-6.8,5.2])box(-12,.45,z,.65,.9,.65,dark,lawnRoad);
  const dummy=new THREE.Object3D();
  function instances(geom:THREE.BufferGeometry,material:THREE.Material,count:number,place:(i:number,o:THREE.Object3D)=>void){const m=new THREE.InstancedMesh(geom,material,count);for(let i=0;i<count;i++){dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);place(i,dummy);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);}m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
  const dashCount=Math.ceil(circuitLength/5);
  instances(new THREE.BoxGeometry(.16,.02,1.5),mint,dashCount,(i,o)=>{const p=curve.getPointAt(i/dashCount),v=curve.getTangentAt(i/dashCount);o.position.set(p.x,.065,p.z);o.rotation.y=Math.atan2(v.x,v.z);});
  for(const p of speedBumps){
    const ramp=new THREE.Group();ramp.name='school road speed bump';ramp.position.set(p.x,.07,p.z);ramp.rotation.y=p.yaw;scene.add(ramp);
    const shape=new THREE.Shape();shape.moveTo(-2,0);shape.lineTo(-.8,.32);shape.lineTo(.8,.32);shape.lineTo(2,0);shape.closePath();
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:12,bevelEnabled:false}).rotateY(Math.PI/2).translate(-6,0,0);
    mesh(geometry,asphalt,ramp);
    for(const side of [-1,1])for(let i=0;i<7;i++)box(-5.5+i*1.8,.34,side*.6,.8,.03,.24,yellow,ramp);
  }
  const gate=new THREE.Group();gate.position.set(-20,0,-1.8);gate.rotation.y=gridYaw;scene.add(gate);
  box(-8,3.6,0,.5,7.2,.6,dark,gate);box(8,3.6,0,.5,7.2,.6,dark,gate);
  box(0,7.0,0,16.5,1.65,.55,dark,gate);
  function label(text:string,w=1024,h=128) {const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d')!;ctx.fillStyle='#183b3f';ctx.fillRect(0,0,w,h);ctx.font='900 64px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff4d9';ctx.fillText(text,w/2,h/2);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide});}
  mesh(new THREE.PlaneGeometry(13,1.6),label('C O R A   K A R T'),gate,0,7,.29);
  mesh(new THREE.PlaneGeometry(13,1.6),label('C O R A   K A R T'),gate,0,7,-.29).rotation.y=Math.PI;
  for(let row=0;row<3;row++)for(let col=0;col<20;col++)box(-6.17+col*.65,.08,(row-1)*.65,.65,.03,.65,(row+col)%2?dark:white,gate);
  // Forward chevrons make the new direction readable before accelerating.
  for(const z of [8,18,28])for(const side of [-1,1]){
    const arrow=box(side*.62,.085,z-.5,.22,.035,1.7,yellow,gate);
    arrow.rotation.y=-side*Math.PI/4;
  }
  for(const distance of [-42,-27,-12]){
    const p=coursePoint(distance,-7.8),board=new THREE.Group();board.position.set(p.x,0,p.z);board.rotation.y=p.yaw;scene.add(board);
    box(0,1.05,0,.12,2.1,.12,dark,board);mesh(new THREE.PlaneGeometry(2.5,1.1),label('TURN RIGHT  →'),board,0,2,0);
  }
  const chevronMaterials=new Map<string,THREE.MeshBasicMaterial>();
  for(const direction of ['left','right']){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=192;const ctx=canvas.getContext('2d')!;
    ctx.fillStyle='#f7d67a';ctx.fillRect(0,0,512,192);ctx.strokeStyle='#183b3f';ctx.lineWidth=12;ctx.strokeRect(6,6,500,180);ctx.fillStyle='#183b3f';
    for(const centre of [95,251,407]){
      ctx.beginPath();for(const [i,[x,y]] of [[-42,-62],[10,-62],[65,0],[10,62],[-42,62],[13,0]].entries()){
        const px=centre+x*(direction==='right'?1:-1);if(i===0)ctx.moveTo(px,96+y);else ctx.lineTo(px,96+y);
      }ctx.closePath();ctx.fill();
    }
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    chevronMaterials.set(direction,new THREE.MeshBasicMaterial({map:texture}));
  }
  for(const p of turnBoards){
    const board=new THREE.Group();board.name=`${p.direction} turn chevrons`;board.position.set(p.x,0,p.z);board.rotation.y=p.yaw;scene.add(board);
    for(const x of [-1.05,1.05])box(x,1.1,0,.10,2.2,.10,dark,board);
    mesh(new THREE.PlaneGeometry(3.2,1.2),chevronMaterials.get(p.direction)!,board,0,2.15,0);
  }
  // Bilingual street plaques at the home junction, matching the supplied names.
  for(const [text,x,z] of [['PLÁSÓG BHEIRBHÉINE · VERBENA LAWN',-16,-9],['ASCAILL BHEIRBHÉINE · VERBENA AVENUE',-10,17]] as const){
    box(x,.65,z,.08,1.3,.08,white);const plaque=mesh(new THREE.PlaneGeometry(4.8,.43),label(text,2048,128),scene,x,1.22,z);plaque.rotation.y=gridYaw;
  }
  const houseLabel=label("CORA'S HOUSE",1024,160);
  const houseSprite=new THREE.Sprite(new THREE.SpriteMaterial({map:houseLabel.map!,depthTest:true}));houseSprite.position.set(home.x,10,home.z);houseSprite.scale.set(12,1.9,1);scene.add(houseSprite);
  box(home.x,8,home.z,.16,4,.16,dark);
  for(const segment of estate.segments){const a=segment.points[0],b=segment.points[1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);const sign=label(segment.name.toUpperCase(),1536,128);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:sign.map!,depthTest:true}));sprite.position.set(a[0]+dx*.22-dz/len*11,3.5,a[1]+dz*.22+dx/len*11);sprite.scale.set(13,1.1,1);scene.add(sprite);box(sprite.position.x,1.7,sprite.position.z,.12,3.4,.12,dark);}
  const itemVisuals=makeItemVisuals();scene.add(itemVisuals.root);
  const garage=makeGarage(),podium=makePodium();
  const playerKart=makeKartMesh('#ef775e','cora');scene.add(playerKart.root);
  const rivals=new Map<string,ReturnType<typeof makeKartMesh>>();
  for(let row=0;row<4;row++)for(const side of [-1,1]){
    const p=gridSlot(row*2+(side>0?1:0)),mark=new THREE.Group();mark.position.set(p.x,.2,p.z);mark.rotation.y=gridYaw;scene.add(mark);
    box(-1.25,0,0,.10,.025,3.6,white,mark);box(1.25,0,0,.10,.025,3.6,white,mark);box(0,0,1.8,2.6,.025,.10,white,mark);
  }
  const drivingEffects=makeDrivingEffects();scene.add(drivingEffects.root);
  function resize(){const v=viewport();camera.aspect=v.width/v.height;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(v.width,v.height,devicePixelRatio,low,options.touch??false));renderer.setSize(v.width,v.height,false);}
  function quality(value:boolean){low=value;renderer.shadowMap.enabled=!low;scenery.quality(low);resize();}
  scenery.quality(low);
  window.addEventListener('resize',resize);
  window.visualViewport?.addEventListener('resize',resize);
  new ResizeObserver(resize).observe(canvas);
  const wanted=new THREE.Vector3(),target=new THREE.Vector3();
  let camYaw=startYaw,boostCamera=0;
  function render(s:KartState,dt:number,mode:'menu'|'drive'|'pause',time:number,steer:number,snap=false,race:Race|null=null){
    if(race?.phase==='results'){podium.render(renderer,race,time);return;}
    if(mode==='menu'){podium.clear();garage.render(renderer,time,dt);return;}
    const racers=race?.racers??[];itemVisuals.update(race,time);
    sun.position.set(s.x-30,60,s.z+20);sun.target.position.set(s.x,0,s.z);
    playerKart.setColor(racers.find(r=>r.player)?.color??'#ef775e');
    playerKart.update(s,dt,time,steer,(racers.find(r=>r.player)?.ghost??0)>0);
    for(const visual of rivals.values())visual.root.visible=false;
    for(const racer of racers){
      if(racer.player||racer.finishedAt!==null)continue;
      let visual=rivals.get(racer.id);
      if(!visual){
        visual=makeKartMesh(racer.color,racer.id);scene.add(visual.root);rivals.set(racer.id,visual);
        const nameMaterial=label(racer.name.toUpperCase(),512,128),name=new THREE.Sprite(new THREE.SpriteMaterial({map:nameMaterial.map!,depthTest:true}));name.position.set(0,3.8,0);name.scale.set(3.7,.9,1);visual.root.add(name);
      }
      visual.root.visible=true;visual.update(racer.state,dt,time,0,racer.ghost>0);
    }
    drivingEffects.update(s,time,low);

      if(race?.phase==='countdown')camYaw=s.yaw;
      const diff=Math.atan2(Math.sin(s.yaw-camYaw),Math.cos(s.yaw-camYaw));camYaw+=diff*(snap?1:1-Math.exp(-7*dt));
      boostCamera=THREE.MathUtils.lerp(boostCamera,s.boosting>0?1:0,snap?1:1-Math.exp(-8*dt));
      const chaseDistance=9+boostCamera*.65;
      wanted.set(s.x-Math.sin(camYaw)*chaseDistance,4.9+boostCamera*.12+(s.elevation??0)*.35,s.z-Math.cos(camYaw)*chaseDistance);
      camera.position.lerp(wanted,snap?1:1-Math.exp(-9*dt));
      target.set(s.x+Math.sin(camYaw)*5,1.0,s.z+Math.cos(camYaw)*5);
    if(race?.phase==='countdown'){
      const opening=startCamera(s,home,race.countdown,matchMedia('(prefers-reduced-motion: reduce)').matches);
      camera.position.set(opening.position.x,opening.position.y,opening.position.z);target.set(opening.target.x,opening.target.y,opening.target.z);camera.fov=opening.fov;
    }else{
      const fov=51+(s.boosting>0?6:0);camera.fov=THREE.MathUtils.lerp(camera.fov,fov,1-Math.exp(-6*dt));
    }
    camera.lookAt(target);camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  return {render,quality,renderer,setRacer:(id:string)=>{playerKart.setRacer(id);garage.select(id);}};
}
