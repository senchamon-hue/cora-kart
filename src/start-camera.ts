import type {Point} from './physics.ts';

// Frame the house and grid, then finish the move before the karts can move.
export function startCamera(kart:Point&{yaw:number},house:Point,countdown:number,reducedMotion=false){
 const chase={x:kart.x-Math.sin(kart.yaw)*9,y:4.9,z:kart.z-Math.cos(kart.yaw)*9};
 const ahead={x:kart.x+Math.sin(kart.yaw)*5,y:1,z:kart.z+Math.cos(kart.yaw)*5};
 const progress=Math.max(0,Math.min(1,(3-countdown-.25)/2.1));
 const blend=reducedMotion?1:progress*progress*(3-2*progress);
 const opening={x:kart.x-12,y:11,z:kart.z-17};
 const houseView={x:(house.x+kart.x)*.5,y:2.2,z:house.z*.5+kart.z*.5};
 const mix=(a:typeof chase,b:typeof chase)=>({x:a.x+(b.x-a.x)*blend,y:a.y+(b.y-a.y)*blend,z:a.z+(b.z-a.z)*blend});
 return {position:mix(opening,chase),target:mix(houseView,ahead),fov:59-8*blend};
}
