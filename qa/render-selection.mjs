import {makePeanutHotdog} from '../src/peanut.ts';
// Offline geometry projection for visual QA when the remote browser lacks WebGL.
import * as THREE from 'three';
import {makeCoraTrike} from '../src/cora.ts';
import {makeSelectionActor} from '../src/selection-actor.ts';
import {makeCarolineLeaf} from '../src/caroline.ts';
import {makeSeanRangeRover} from '../src/sean.ts';
import {makeKeelinJeep} from '../src/keelin.ts';
import {makeEllieDonut} from '../src/ellie.ts';
import {makeSaoirseBus} from '../src/saoirse.ts';
import {makeSenchaCoupe} from '../src/sencha.ts';
import {writeFileSync} from 'node:fs';
const sencha=process.argv[3]==='sencha',saoirse=process.argv[3]==='saoirse',ellie=process.argv[3]==='ellie',keelin=process.argv[3]==='keelin',sean=process.argv[3]==='sean',caroline=process.argv[3]==='caroline';
const base=process.argv[3]==='peanut'?makePeanutHotdog():caroline?makeCarolineLeaf():sean?makeSeanRangeRover():keelin?makeKeelinJeep():ellie?makeEllieDonut():sencha?makeSenchaCoupe():saoirse?makeSaoirseBus():makeCoraTrike();const model=makeSelectionActor(process.argv[3]==='peanut'?'peanut':caroline?'caroline':sean?'sean':keelin?'keelin':ellie?'ellie':sencha?'sencha':saoirse?'saoirse':'cora',base.root.getObjectByName('driver'));model.update(.7);model.root.position.set(0,0,0);model.root.updateMatrixWorld(true);
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700" viewBox="0 0 1200 700"><rect width="1200" height="700" fill="#c6e1da"/>';
for(const [offset,pos,title] of [[0,[6,4.5,8],process.argv[3]==='peanut'?'PEANUT · HOTDOG CAR':caroline?'CAROLINE · WHITE LEAF':sean?'SEAN · WHITE RANGE ROVER':keelin?'KEELIN · BLUE 4×4':ellie?'ELLIE · DOUGHNUT':sencha?'SENCHA · SHADOW BOXING':saoirse?'SAOIRSE · MUSIC BOP':'CORA · PIXIE FLIGHT'],[600,[-6,4,-8],'CHASE VIEW']]){
 const camera=new THREE.PerspectiveCamera(36,600/600,.1,100);camera.position.set(...pos);camera.lookAt(0,1.4,0);camera.updateMatrixWorld();
 const tris=[];const light=new THREE.Vector3(-.5,1,.8).normalize();
 model.root.traverse(mesh=>{if(!mesh.isMesh||!mesh.visible)return;const g=mesh.geometry,p=g.attributes.position,idx=g.index;for(let i=0;i<(idx?.count??p.count);i+=3){const pts=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(p,idx?idx.getX(i+k):i+k).applyMatrix4(mesh.matrixWorld));const n=pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])).normalize();const centre=pts[0].clone().add(pts[1]).add(pts[2]).multiplyScalar(1/3);if(n.dot(camera.position.clone().sub(centre))<0)continue;const color=mesh.material.color.clone().multiplyScalar(.6+.4*Math.max(0,n.dot(light)));const projected=pts.map(v=>v.clone().project(camera));tris.push({depth:centre.distanceToSquared(camera.position),path:projected.map(v=>`${(offset+(v.x+1)*300).toFixed(1)},${(70+(1-v.y)*300).toFixed(1)}`).join(' '),color:'#'+color.getHexString()});}});
 svg+=`<ellipse cx="${offset+300}" cy="550" rx="180" ry="44" fill="#173b3f" opacity=".12"/>`;
 tris.sort((a,b)=>b.depth-a.depth).forEach(t=>svg+=`<polygon points="${t.path}" fill="${t.color}" stroke="${t.color}" stroke-width=".3"/>`);
 svg+=`<text x="${offset+40}" y="48" font-family="Arial" font-size="22" fill="#173b3f" font-weight="bold">${title}</text>`;
}
svg+='<text x="40" y="670" font-family="Arial" font-size="17" fill="#173b3f">First-pass game geometry · offline projection, not a WebGL screenshot</text></svg>';
writeFileSync(process.argv[2],svg);
