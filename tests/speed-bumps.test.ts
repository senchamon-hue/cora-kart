import {test} from 'node:test';import assert from 'node:assert/strict';
import {speedBumps,applySpeedBumps} from '../src/speed-bumps.ts';import {createKart,stepKart,neutralInput,STEP} from '../src/physics.ts';import {track} from '../src/track.ts';
test('school speed bumps give a bounded hop and land without repeated launch',()=>{
 for(const p of speedBumps){const s=createKart(p,p.yaw);s.speed=18;applySpeedBumps(s);assert((s.verticalSpeed??0)>2);let peak=0;for(let i=0;i<90;i++){stepKart(s,neutralInput(),STEP,track);peak=Math.max(peak,s.elevation??0);}assert(peak>.2&&peak<1);assert.equal(s.elevation,0);}
});
