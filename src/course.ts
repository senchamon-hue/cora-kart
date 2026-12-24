import {nearestTrack,type Point} from './physics.ts';
import {track,start} from './track.ts';
export const mod=(n:number,m:number)=>((n%m)+m)%m;
const lengths=track.map((p,i)=>Math.hypot(p.x-track[(i+1)%track.length].x,p.z-track[(i+1)%track.length].z));
const cumulative=[0];for(const length of lengths)cumulative.push(cumulative[cumulative.length-1]+length);
export const courseLength=cumulative[cumulative.length-1];
const sp=nearestTrack(start,track),startDistance=cumulative[sp.index]+sp.t*lengths[sp.index];
export const GATE_COUNT=12;
export const gateSpacing=courseLength/GATE_COUNT;
export function coursePoint(distance:number,offset=0){
  const d=mod(startDistance+distance,courseLength);
  let lo=0,hi=lengths.length-1;
  while(lo<hi){const mid=Math.floor((lo+hi)/2);if(cumulative[mid+1]<d)lo=mid+1;else hi=mid;}
  const a=track[lo],b=track[(lo+1)%track.length],t=(d-cumulative[lo])/lengths[lo],tx=(b.x-a.x)/lengths[lo],tz=(b.z-a.z)/lengths[lo];
  return {x:a.x+(b.x-a.x)*t-tz*offset,z:a.z+(b.z-a.z)*t+tx*offset,tx,tz,yaw:Math.atan2(tx,tz)};
}
export function courseProjection(p:Point){const n=nearestTrack(p,track);return {...n,along:mod(cumulative[n.index]+n.t*lengths[n.index]-startDistance,courseLength)};}
// Place checkpoints on straight road sections; an evenly spaced plane at
// the pub dogleg can be missed by a perfectly legal inside racing line.
export const gateDistances=[0,gateSpacing,2*gateSpacing,3*gateSpacing,380,5*gateSpacing,630,7*gateSpacing,820,9*gateSpacing,10*gateSpacing,11*gateSpacing];
export function gateDistance(index:number){
  return Math.floor(index/GATE_COUNT)*courseLength+gateDistances[mod(index,GATE_COUNT)];
}
export const gates=gateDistances.map(d=>coursePoint(d));
