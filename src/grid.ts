// One-time start spur beside Cora's house; the three-lap circuit stays unchanged.
export const launchRoad=[{x:-95,z:-1.8},{x:20,z:-1.8}];
export const gridYaw=Math.PI/2;
export function gridSlot(slot:number){return {x:-29-Math.floor(slot/2)*5,z:-1.8+(slot%2?1.8:-1.8)};}
