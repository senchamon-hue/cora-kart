import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeAudio} from '../src/audio.ts';
import {createKart} from '../src/physics.ts';
import {createRace} from '../src/race.ts';

test('optional audio survives unavailable browser audio and storage',()=>{
 const audio=makeAudio(),state=createKart({x:0,z:0},0);
 audio.unlock();audio.update(state,null,true);audio.hush();audio.settings(.2,true);
 assert.equal(audio.muted,true);assert.equal(audio.volume,.2);
 audio.update(state,null,false);
});

test('audio unlock, mute, pause and one-shot race/item cues use bounded voices',()=>{
 const original=(globalThis as any).AudioContext;let starts=0,stops=0;
 const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
 const node=()=>({gain:param(),frequency:param(),connect(){return this;},disconnect(){},start(){starts++;},stop(){stops++;},onended:null,type:''});
 class FakeContext{state='running';currentTime=0;destination={};createGain=node;createOscillator=node;createBiquadFilter=node;resume(){return Promise.resolve();}}
 (globalThis as any).AudioContext=FakeContext;
 try{
  const audio=makeAudio();audio.unlock();audio.unlock();assert.equal(starts,2,'continuous voices created once');
  const race=createRace();audio.update(race.player.state,race,true);const count=starts;
  audio.update(race.player.state,race,true);assert.equal(starts,count,'same countdown cue does not repeat');
  race.phase='racing';race.items.events.push({id:1,kind:'pickup',item:'shield',racerId:race.player.id,time:0});
  audio.update(race.player.state,race,true);const picked=starts;assert(picked>count);
  audio.update(race.player.state,race,true);assert.equal(starts,picked,'item cue is consumed once');
  audio.update(race.player.state,race,false);assert(stops>0,'pause stops pending effects');
  audio.settings(.5,true);race.items.events.push({id:2,kind:'use',item:'shield',racerId:race.player.id,time:0});audio.update(race.player.state,race,true);assert.equal(starts,picked,'mute blocks one-shots');
  audio.settings(.5,false);audio.update(race.player.state,race,true);assert.equal(starts,picked,'unmute does not replay old items');
 }finally{(globalThis as any).AudioContext=original;}
});
