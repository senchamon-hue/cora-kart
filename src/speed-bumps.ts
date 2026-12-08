import {track} from './track.ts';
import {nearestTrack,type KartState} from './physics.ts';
// Approximate school-road placements from the supplied street views.
export const speedBumps=[{x:-48,z:130},{x:-69,z:184},{x:-89,z:231}].map(p=>{const n=nearestTrack(p,track);return {x:n.x,z:n.z,yaw:Math.atan2(n.tx,n.tz),tx:n.tx,tz:n.tz};});
export function applySpeedBumps(s:KartState){
 if((s.bumpCooldown??0)>0||Math.abs(s.speed)<5||(s.elevation??0)>.05)return;
 for(const p of speedBumps){const dx=s.x-p.x,dz=s.z-p.z;if(Math.abs(dx*p.tx+dz*p.tz)<.8&&Math.abs(dx*p.tz-dz*p.tx)<6.1){s.verticalSpeed=Math.min(4.2,1.7+Math.abs(s.speed)*.07);s.bumpCooldown=.8;s.speed*=.97;break;}}
}
