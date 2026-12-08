import * as THREE from 'three';
import type { Point } from './physics';
import source from '../public/data/bayside.json' with {type:'json'};

export const estate = source;
export const home = {x:source.homeCenter[0], z:source.homeCenter[1]};
const points = source.route.map(([x,z])=>new THREE.Vector3(x,0,z));

// Follow licensed OSM road segments. Round only their immediate corner joins;
// a global spline could bulge across properties or erase the shop-side dogleg.
export function makeRoadCurve(points: THREE.Vector3[]) {
  const curve = new THREE.CurvePath<THREE.Vector3>();
  const corners = points.map((p,i)=>{
    const before=points[(i+points.length-1)%points.length],after=points[(i+1)%points.length];
    const cut=Math.min(4,p.distanceTo(before)*.2,p.distanceTo(after)*.2);
    return {p,entry:p.clone().add(before.clone().sub(p).normalize().multiplyScalar(cut)),exit:p.clone().add(after.clone().sub(p).normalize().multiplyScalar(cut))};
  });
  for(let i=0;i<corners.length;i++){
    const c=corners[i],next=corners[(i+1)%corners.length];
    curve.add(new THREE.QuadraticBezierCurve3(c.entry,c.p,c.exit));
    curve.add(new THREE.LineCurve3(c.exit,next.entry));
  }
  curve.arcLengthDivisions=2400;
  return curve;
}
// Keep the mapped road geometry, but race the opposite way around it.
// Retain the existing grid's physical location beside the house.
const originalCurve=makeRoadCurve(points);
export const curve=makeRoadCurve([...points].reverse());
export const circuitLength=curve.getLength();
export const sampleCount=Math.ceil(circuitLength/1.5);
export const track: Point[] = Array.from({length:sampleCount},(_,i)=>{const p=curve.getPointAt(i/sampleCount);return {x:p.x,z:p.z};});
const spawn=originalCurve.getPointAt(14/circuitLength),tangent=originalCurve.getTangentAt(14/circuitLength).negate();
export const start={x:spawn.x,z:spawn.z};
export const startYaw=Math.atan2(tangent.x,tangent.z);
export const obstacles: (Point & {radius:number})[]=[];
export const mapBounds={minX:Math.min(...track.map(p=>p.x),home.x)-18,maxX:Math.max(...track.map(p=>p.x),home.x)+18,minZ:Math.min(...track.map(p=>p.z),home.z)-18,maxZ:Math.max(...track.map(p=>p.z),home.z)+18};
export function streetAt(p:Point){
  let best=Infinity,name='Bayside circuit';
  for(const segment of estate.segments)for(let i=0;i<segment.points.length-1;i++){
    const a=segment.points[i],b=segment.points[i+1],dx=b[0]-a[0],dz=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[1])*dz)/(dx*dx+dz*dz)));
    const distance=Math.hypot(p.x-a[0]-t*dx,p.z-a[1]-t*dz);
    if(distance<best){best=distance;name=segment.name;}
  }
  return name;
}
