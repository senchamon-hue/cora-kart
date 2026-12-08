import {test} from 'node:test';
import assert from 'node:assert/strict';
import {props,buildingClearance,contextRoadClearance} from '../src/scenery-layout.ts';
import {makeEstateScenery} from '../src/scenery.ts';
import {track} from '../src/track.ts';
import {nearestTrack,WALL_HALF} from '../src/physics.ts';

test('new scenery leaves the entire race corridor and existing side roads clear',()=>{
  assert(props.filter(p=>p.kind==='tree').length>50);
  assert(props.filter(p=>p.kind==='lamp').length>30);
  for(const p of props){
    assert(nearestTrack(p,track).distance-p.radius>WALL_HALF+.65,`${p.kind} enters race corridor`);
    assert(buildingClearance(p)>p.radius+.55,`${p.kind} intersects a mapped building`);
    assert(contextRoadClearance(p)>3.3+p.radius,`${p.kind} blocks a side road`);
  }
});

test('estate meshes are finite and batched; low mode removes optional facade details',()=>{
  const scenery=makeEstateScenery();
  assert(scenery.stats.detailedHouses>100);
  assert(scenery.stats.roofCount>400);
  assert(scenery.stats.triangles<350_000,'estate must stay within its geometry budget');
  assert(scenery.stats.batches<650,'repeated pieces must not become individual draw calls');
  let meshes=0,visibleMeshes=0;
  scenery.root.traverse(object=>{
    if('isMesh' in object){
      const mesh=object as import('three').Mesh;meshes++;
      for(const key of ['position','normal']){
        const data=mesh.geometry.getAttribute(key).array;
        assert(data.every(Number.isFinite),`${key} contains invalid mesh coordinates`);
      }
      assert(mesh.geometry.boundingSphere!.radius>0);
    }
  });
  scenery.quality(true);
  scenery.root.traverseVisible(object=>{if('isMesh' in object)visibleMeshes++;});
  assert(visibleMeshes<meshes*.8,'low mode must remove a material amount of optional detail');
  scenery.quality(false);
  let restored=0;scenery.root.traverseVisible(object=>{if('isMesh' in object)restored++;});assert.equal(restored,meshes);
});
