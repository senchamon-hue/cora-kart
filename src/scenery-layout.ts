import { curve, circuitLength, estate, track, home } from './track.ts';
import { nearestTrack, WALL_HALF, type Point } from './physics.ts';

type Building = typeof estate.buildings[number];
export const specialHouseIds=new Set([184053011,184053014]);
export function inside(p:Point,polygon:number[][]){
  let hit=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const a=polygon[i],b=polygon[j];
    if((a[1]>p.z)!==(b[1]>p.z)&&p.x<(b[0]-a[0])*(p.z-a[1])/(b[1]-a[1])+a[0])hit=!hit;
  }
  return hit;
}
function edgeDistance(p:Point,points:number[][]){
  let distance=Infinity;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=dx*dx+dz*dz;
    const t=len?Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[1])*dz)/len)):0;
    distance=Math.min(distance,Math.hypot(p.x-a[0]-t*dx,p.z-a[1]-t*dz));
  }
  return distance;
}
export function buildingClearance(p:Point){
  let best=Infinity;
  for(const b of estate.buildings){
    if(inside(p,b.points))return 0;
    best=Math.min(best,edgeDistance(p,b.points));
  }
  return best;
}
export function contextRoadClearance(p:Point){
  return Math.min(...estate.contextRoads.map(r=>edgeDistance(p,r.points)));
}
export function frameFor(b:Building){
  const pts=b.points.slice(0,-1);
  let angle=0,longest=0,area=0;
  for(let i=0;i<pts.length;i++){
    const p=pts[i],q=pts[(i+1)%pts.length],length=Math.hypot(q[0]-p[0],q[1]-p[1]);
    if(length>longest){longest=length;angle=Math.atan2(q[1]-p[1],q[0]-p[0]);}
    area+=p[0]*q[1]-q[0]*p[1];
  }
  const c=Math.cos(angle),s=Math.sin(angle),u=pts.map(([x,z])=>x*c+z*s),v=pts.map(([x,z])=>-x*s+z*c);
  const minU=Math.min(...u),maxU=Math.max(...u),minV=Math.min(...v),maxV=Math.max(...v),cu=(minU+maxU)/2,cv=(minV+maxV)/2;
  const x=cu*c-cv*s,z=cu*s+cv*c,width=maxU-minU,depth=maxV-minV;
  return {x,z,width,depth,angle,rectangular:Math.abs(area/2)/(width*depth)>.92,distance:nearestTrack({x,z},track).distance};
}
export const buildingFrames=estate.buildings.map(building=>({building,frame:frameFor(building)}));
export type PropPlacement=Point & {radius:number;kind:'tree'|'lamp'|'hedge';yaw:number;size:number};
export const props:PropPlacement[]=[];
const free=(p:Point,radius:number)=>nearestTrack(p,track).distance>WALL_HALF+radius+.7&&buildingClearance(p)>radius+.6&&contextRoadClearance(p)>3.3+radius&&Math.hypot(p.x-home.x,p.z-home.z)>19;
const spaced=(p:Point,radius:number)=>props.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>q.radius+radius+1);
// Regular intervals are scenery approximations, not surveyed lamp/tree positions.
const lampCount=Math.floor(circuitLength/31);
for(let i=0;i<lampCount;i++)for(const side of [-1,1]){
  const t=(i+(side>0?.48:0))/lampCount,p=curve.getPointAt(t),tangent=curve.getTangentAt(t);
  const x=p.x-tangent.z*10.6*side,z=p.z+tangent.x*10.6*side;
  if(free({x,z},.2))props.push({x,z,kind:'lamp',radius:.2,size:6.6,yaw:Math.atan2(p.x-x,p.z-z)});
}
const treeCount=Math.floor(circuitLength/15);
for(let i=0;i<treeCount;i++)for(const side of [-1,1]){
  const t=(i+.35)/treeCount,p=curve.getPointAt(t),tangent=curve.getTangentAt(t),offset=15.0+(i%3)*1.5;
  const x=p.x-tangent.z*offset*side,z=p.z+tangent.x*offset*side,size=8.0+(i%4)*.7,radius=size*.34;
  if(free({x,z},radius)&&spaced({x,z},radius))props.push({x,z,kind:'tree',radius,size,yaw:i*2.4});
}
// Fill mapped green areas with sparse, repeatable tree groups.
for(const [g,green] of estate.greens.entries()){
  const xs=green.points.map(p=>p[0]),zs=green.points.map(p=>p[1]);
  for(let x=Math.min(...xs)+5;x<Math.max(...xs)-3;x+=12)for(let z=Math.min(...zs)+5;z<Math.max(...zs)-3;z+=12){
    const p={x:x+Math.sin(z*2+g)*2,z:z+Math.cos(x+g)*2},size=8.4+(g%3)*.7,radius=size*.34;
    if(inside(p,green.points)&&free(p,radius)&&spaced(p,radius))props.push({...p,kind:'tree',radius,size,yaw:g});
  }
}
// Small garden shrubs sit near roadside properties without entering the course.
for(const {building,frame:f} of buildingFrames){
  if(specialHouseIds.has(building.osmWay)||f.distance>39||f.width>22||f.depth>18)continue;
  const near=nearestTrack(f,track),dx=near.x-f.x,dz=near.z-f.z,len=Math.hypot(dx,dz);
  const p={x:f.x+dx/len*(Math.max(f.width,f.depth)/2+1.6),z:f.z+dz/len*(Math.max(f.width,f.depth)/2+1.6)};
  if(free(p,.65)&&spaced(p,.65))props.push({...p,kind:'hedge',radius:.65,size:1.2,yaw:Math.atan2(dx,dz)});
}
