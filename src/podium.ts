import * as THREE from 'three';
import {makeKartMesh} from './kart.ts';
import {makeSelectionActor} from './selection-actor.ts';
import {standings,type Race} from './race.ts';
export function makePodium(){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#c6e1da');scene.add(new THREE.HemisphereLight('#fff8dd','#557d78',2.8));const light=new THREE.DirectionalLight('#fff5d7',3);light.position.set(4,9,7);scene.add(light);
 const camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.set(0,8,22);camera.lookAt(0,1.7,0);
 const stage=new THREE.Group();scene.add(stage);let current:Race|null=null;let actors:ReturnType<typeof makeSelectionActor>[]=[];
 const confetti=new THREE.InstancedMesh(new THREE.PlaneGeometry(.09,.19),new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.DoubleSide}),72);confetti.frustumCulled=false;scene.add(confetti);const dummy=new THREE.Object3D();for(let i=0;i<72;i++)confetti.setColorAt(i,new THREE.Color(['#f8d46b','#ed8bad','#62bda8'][i%3]));
 function clear(){actors.forEach(a=>a.dispose());actors=[];stage.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});stage.clear();current=null;}
 function prepare(race:Race){if(current===race)return;clear();current=race;const winners=standings(race).filter(r=>r.finishedAt!==null&&!r.dnf).slice(0,3);
  winners.forEach((r,i)=>{const x=[0,-5,5][i],height=[1.4,.85,.5][i];const platform=new THREE.Mesh(new THREE.BoxGeometry(4.6,height,4),new THREE.MeshStandardMaterial({color:['#d6b24d','#9daeb3','#b27e58'][i]}));platform.position.set(x,height/2,0);stage.add(platform);
   const vehicle=makeKartMesh(r.color,r.id);vehicle.root.position.set(x+1.0,height,.4);vehicle.root.scale.setScalar(.5);vehicle.root.rotation.y=-.35;stage.add(vehicle.root);
   const model=vehicle.root.children.find(o=>o.visible),driver=model?.getObjectByName('driver');if(driver){const actor=makeSelectionActor(r.id,driver);actor.root.scale.setScalar(.8);actor.root.userData.podium={x:x-1.1,y:height};stage.add(actor.root);actors.push(actor);driver.visible=false;}
  });
  if(winners.length){const gold=new THREE.MeshStandardMaterial({color:'#ffd66e',metalness:.6,roughness:.3}),trophy=new THREE.Group();trophy.name='winner trophy';trophy.position.set(0,1.4,1.5);stage.add(trophy);
   const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.25,.10,.35,16),gold);bowl.position.y=.45;trophy.add(bowl);const stem=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.25,10),gold);stem.position.y=.16;trophy.add(stem);trophy.add(new THREE.Mesh(new THREE.BoxGeometry(.38,.10,.3),gold));for(const side of [-1,1]){const handle=new THREE.Mesh(new THREE.TorusGeometry(.14,.035,6,12),gold);handle.position.set(side*.23,.45,0);trophy.add(handle);}
  }
 }
 function render(renderer:THREE.WebGLRenderer,race:Race,time:number){prepare(race);const slot=document.getElementById('podium-stage');if(!slot)return;const rect=slot.getBoundingClientRect(),canvas=renderer.domElement.getBoundingClientRect();if(rect.width<1||rect.height<1)return;
  const reduced=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;confetti.visible=!reduced;
  actors.forEach(a=>{a.update(reduced?0:time);const p=a.root.userData.podium;a.root.position.set(p.x,p.y+(a.root.position.y>0?Math.min(a.root.position.y,.65):0),0);});
  for(let i=0;i<72;i++){dummy.position.set(Math.sin(i*13.7)*8,7-((time*.9+i*.37)%7),Math.cos(i*3.7)*3);dummy.rotation.set(time+i,time*.7+i,Math.sin(time+i));dummy.updateMatrix();confetti.setMatrixAt(i,dummy.matrix);}confetti.instanceMatrix.needsUpdate=true;
  camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix();renderer.setScissorTest(false);renderer.setViewport(0,0,canvas.width,canvas.height);renderer.setClearColor('#173b3f');renderer.clear();const x=rect.left-canvas.left,y=canvas.height-(rect.bottom-canvas.top);renderer.setViewport(x,y,rect.width,rect.height);renderer.setScissor(x,y,rect.width,rect.height);renderer.setScissorTest(true);renderer.render(scene,camera);renderer.setScissorTest(false);renderer.setViewport(0,0,canvas.width,canvas.height);
 }
 return {render,clear,prepare,scene};
}
