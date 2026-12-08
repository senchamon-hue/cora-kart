import {test} from 'node:test';import assert from 'node:assert/strict';
import {createRace} from '../src/race.ts';import {makeNetworkView} from '../src/network-view.ts';
function packet(at:number,x:number,yaw=0){const race=createRace();race.phase='racing';race.time=at;race.player.state.x=x;race.player.state.z=0;race.player.state.yaw=yaw;race.player.state.vx=10;return race;}
test('20 Hz snapshots render continuous movement at 60 Hz without changing race state',()=>{
 const buffer=makeNetworkView();let latest=packet(0,0),last=0,steps:number[]=[];
 for(let frame=0;frame<120;frame++){
  const seconds=frame/60;if(frame%3===0){latest=packet(seconds,seconds*10);buffer.push(latest,seconds*1000);}
  const visual=buffer.render(latest,seconds*1000);if(frame>20)steps.push(visual.player.state.x-last);last=visual.player.state.x;
  assert.equal(latest.player.state.x,Math.floor(frame/3)*.5,'render must not mutate authoritative positions');
 }
 assert(steps.every(d=>d>.08&&d<.3),`visible packet jumps: ${Math.min(...steps)}..${Math.max(...steps)}`);
});
test('recovery snaps, heading takes shortest turn, and packet stalls have bounded extrapolation',()=>{
 const b=makeNetworkView(),a=packet(0,0,Math.PI-.05),c=packet(.05,.5,-Math.PI+.05);b.push(a,0);b.push(c,50);
 const visual=b.render(c,100);assert(Math.abs(visual.player.state.yaw)>3);
 const recovery=packet(.1,100);b.push(recovery,100);assert.equal(b.render(recovery,120).player.state.x,100);
 for(let i=0;i<1000;i++)assert(b.render(recovery,120+i*17).player.state.x<=100.51);
 b.reset();assert.equal(b.render(a,0),a);
});
