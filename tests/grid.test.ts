import {test} from 'node:test';import assert from 'node:assert/strict';
import {createRace,stepRace} from '../src/race.ts';import {neutralInput,STEP} from '../src/physics.ts';import {home} from '../src/track.ts';
test('the house-side grid launches straight, joins the loop and cannot award a lap',()=>{
 const race=createRace();for(const r of race.racers){assert(r.launching);assert(r.state.x<home.x);assert(Math.abs(r.state.z+1.8)<2);assert.equal(r.state.yaw,Math.PI/2);}
 for(let i=0;i<780;i++)stepRace(race,neutralInput(),STEP,true);
 for(const r of race.racers){assert.equal(r.launching,false);assert(r.progress.passed>=1);assert.equal(r.progress.lapTimes.length,0);assert.equal(r.finishedAt,null);}
});
