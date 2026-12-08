import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createKart,stepKart,STEP} from '../src/physics.ts';
import {vehicleStats} from '../src/vehicle-stats.ts';
import {createRace,recoverRacer,resolveKartContacts} from '../src/race.ts';
const straight=[{x:0,z:-10000},{x:0,z:10000}];
function drive(id:string,seconds:number,x=0,boost=0){const s=createKart({x,z:0},0,id);s.boosting=boost;for(let t=0;t<seconds;t+=STEP)stepKart(s,{throttle:true,brake:false,steer:0,drift:false},STEP,straight);return s;}
test('vehicle traits change measured acceleration, speed, grass pace and boost',()=>{
 assert(drive('peanut',1).speed>drive('saoirse',1).speed);
 for(const [id,v] of Object.entries(vehicleStats))assert(Math.abs(drive(id,10).speed-v.speed)<.01,id);
 assert(drive('keelin',5,7).speed>drive('sencha',5,7).speed);
 assert(drive('cora',4,0,10).speed>drive('sencha',4,0,10).speed);
});
test('all race profiles survive recovery and practice uses the same state settings',()=>{
 const race=createRace('peanut');for(const r of race.racers){assert.equal(r.state.racerId,r.id);recoverRacer(r);assert.equal(r.state.racerId,r.id);}
});
test('heavy bus loses less velocity than light trike in a head-on contact',()=>{
 const race=createRace();const bus=race.racers.find(r=>r.id==='saoirse')!,trike=race.player;
 Object.assign(bus.state,{x:0,z:0,vx:5,vz:0,yaw:Math.PI/2,speed:5});Object.assign(trike.state,{x:2,z:0,vx:-5,vz:0,yaw:-Math.PI/2,speed:5});
 resolveKartContacts([bus,trike]);assert(Math.abs(bus.state.vx-5)<Math.abs(trike.state.vx+5));
});
