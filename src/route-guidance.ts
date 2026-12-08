import {estate,track} from './track.ts';
import {coursePoint,courseProjection} from './course.ts';
import {nearestTrack} from './physics.ts';
import {buildingClearance} from './scenery-layout.ts';

export type TurnBoard={x:number;z:number;yaw:number;direction:'left'|'right';corner:number;advance:number};
export const turnBoards:TurnBoard[]=[];
const points=[...estate.route].reverse();
for(let i=0;i<points.length;i++){
 const a=points[(i+points.length-1)%points.length],b=points[i],c=points[(i+1)%points.length];
 const before=Math.atan2(b[0]-a[0],b[1]-a[1]),after=Math.atan2(c[0]-b[0],c[1]-b[1]);
 const angle=Math.atan2(Math.sin(after-before),Math.cos(after-before));
 if(Math.abs(angle)<.55||Math.hypot(b[0],b[1])<20)continue; // Home already has its approved right-turn signs.
 const corner=courseProjection({x:b[0],z:b[1]}).along;
 for(const advance of [36,16]){
  let placed=false;
  for(const side of [Math.sign(angle),-Math.sign(angle)]){
   for(const offset of [12.2,14,16]){
    const p=coursePoint(corner-advance,side*offset);
    const footprint=[-1.6,0,1.6].map(u=>({x:p.x+Math.cos(p.yaw)*u,z:p.z-Math.sin(p.yaw)*u}));
    if(footprint.some(q=>nearestTrack(q,track).distance<10.7||buildingClearance(q)<.8))continue;
    turnBoards.push({x:p.x,z:p.z,yaw:p.yaw+Math.PI,direction:angle>0?'left':'right',corner,advance});placed=true;break;
   }
   if(placed)break;
  }
 }
}
