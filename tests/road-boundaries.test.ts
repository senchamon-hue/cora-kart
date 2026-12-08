import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {roadBoundaryData,roadLayerGeometry,type RoadLayer} from '../src/road-boundaries.ts';
import {track} from '../src/track.ts';
import {nearestTrack} from '../src/physics.ts';

test('generated boundaries match the current driving line',()=>{
 assert.equal(roadBoundaryData.trackHash,createHash('sha256').update(JSON.stringify(track)).digest('hex'));
});

test('complete barrier, curb and pavement faces stay outside their road clearance, including the Sarto corner',()=>{
 const bands=[['barrier',9.2],['curbs',6.5],['pavement',9.65],['verge',7.45],['shoulder',6.5],['edge',6.22]] as const;
 for(const [kind,clearance] of bands)for(const side of ['Left','Right']){
  const geometry=roadLayerGeometry(`${kind}${side}` as RoadLayer,0),p=geometry.attributes.position;
  assert(p.array.every(Number.isFinite));let atSarto=0;
  for(let i=0;i<p.count;i+=3){
   const a={x:p.getX(i),z:p.getZ(i)},b={x:p.getX(i+1),z:p.getZ(i+1)},c={x:p.getX(i+2),z:p.getZ(i+2)};
   // Vertices alone missed the old problem. Also check triangle interiors and
   // all edge midpoints against the full circuit, not just their source segment.
   for(const q of [a,b,c,{x:(a.x+b.x+c.x)/3,z:(a.z+b.z+c.z)/3},{x:(a.x+b.x)/2,z:(a.z+b.z)/2},{x:(b.x+c.x)/2,z:(b.z+c.z)/2},{x:(c.x+a.x)/2,z:(c.z+a.z)/2}]){
    const distance=nearestTrack(q,track).distance;
    assert(distance>=clearance-.025,`${kind}${side} intrudes at ${q.x},${q.z}: ${distance}`);
    if(Math.hypot(q.x+102,q.z-260)<20)atSarto++;
   }
  }
  assert(atSarto>0,'the reported corner must be covered by the check');geometry.dispose();
 }
});

test('the permanent start-road opening stays clear of barriers and kerbs',()=>{
 for(const name of ['barrierLeft','barrierRight','curbsLeft','curbsRight'] as const){
  const geometry=roadLayerGeometry(name,0),p=geometry.attributes.position;
  for(let i=0;i<p.count;i++)assert(!(p.getX(i)>-15.99&&p.getX(i)<-.01&&p.getZ(i)>-8.79&&p.getZ(i)<5.19));
  geometry.dispose();
 }
});
