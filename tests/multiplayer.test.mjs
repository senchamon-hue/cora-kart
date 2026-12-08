import {test} from 'node:test';import assert from 'node:assert/strict';import {once} from 'node:events';
import {WebSocket} from 'ws';import {Rooms} from '../server/rooms.mjs';import {startServer} from '../server/index.mjs';
const peer=()=>({messages:[],send(s){this.messages.push(JSON.parse(s));},close(){}});
test('rooms enforce unique racers, host controls, secret reconnect tokens and shared simulation',()=>{
 const rooms=new Rooms(),a=peer(),b=peer(),intruder=peer(),now=10000;
 rooms.receive(a,{type:'create',racer:'cora'},now);const welcome=a.messages.find(m=>m.type==='welcome');
 assert.throws(()=>rooms.receive(b,{type:'join',code:welcome.code,racer:'cora'},now),/taken/);
 rooms.receive(b,{type:'join',code:welcome.code,racer:'sencha'},now);
 assert(!JSON.stringify(a.messages.filter(m=>m.type==='lobby')).includes(welcome.token));
 assert.throws(()=>rooms.receive(b,{type:'start'},now),/host/);assert.throws(()=>rooms.receive(a,{type:'start'},now),/ready/);
 for(const p of [a,b])rooms.receive(p,{type:'ready',ready:true},now);
 rooms.receive(a,{type:'start'},now);
 for(let i=1;i<240;i++){
  for(const p of [a,b])rooms.receive(p,{type:'input',seq:i,steer:0,throttle:true},now+i*17);
  rooms.tick(now+i*17);
 }
 const room=a.room;assert.equal(room.race.phase,'racing');assert(room.race.racers.find(r=>r.id==='cora').state.x>-44);
 const first=a.messages.filter(m=>m.type==='state').at(-1),second=b.messages.filter(m=>m.type==='state').at(-1);assert.deepEqual(first,second);
 const x=room.race.racers.find(r=>r.id==='sencha').state.x;
 rooms.receive(b,{type:'input',seq:1,steer:1,throttle:false},15000);assert.equal(b.player.input.throttle,true,'old input cannot replace newer input');
 rooms.disconnect(b,15000);assert.throws(()=>rooms.receive(intruder,{type:'reconnect',code:welcome.code,token:b.player.id},15001),/reconnected/);
 rooms.receive(intruder,{type:'reconnect',code:welcome.code,token:b.player.token},15002);assert.equal(intruder.player.racer,'sencha');assert.equal(room.race.racers.find(r=>r.id==='sencha').state.x,x);
 rooms.receive(intruder,{type:'input',seq:0,steer:.5,throttle:false},15003);assert.equal(intruder.player.input.steer,.5,'reconnected controls must resume at a new sequence');
});

test('two real WebSocket clients join one room and receive the same countdown',async()=>{
 const service=startServer({port:0,host:'127.0.0.1'});await once(service.server,'listening');const port=service.server.address().port;
 const clients=[];
 function inbox(ws){const messages=[],waiters=[];ws.on('message',data=>{const m=JSON.parse(data);messages.push(m);for(const w of [...waiters])if(w.type===m.type){clearTimeout(w.timer);waiters.splice(waiters.indexOf(w),1);w.resolve(m);}});return type=>{const old=messages.find(m=>m.type===type);if(old)return Promise.resolve(old);return new Promise((resolve,reject)=>{const w={type,resolve,timer:setTimeout(()=>reject(Error('No '+type)),3000)};waiters.push(w);});};}
 try{
  for(let i=0;i<2;i++){const ws=new WebSocket(`ws://127.0.0.1:${port}/race`,{origin:'http://localhost:5173'});const next=inbox(ws);clients.push({ws,next});await once(ws,'open');}
  const [a,b]=clients;a.ws.send(JSON.stringify({type:'create',racer:'cora'}));const welcome=await a.next('welcome');
  b.ws.send(JSON.stringify({type:'join',code:welcome.code,racer:'sencha'}));const joined=await b.next('welcome');assert.equal(joined.code,welcome.code);
  for(const c of clients)c.ws.send(JSON.stringify({type:'ready',ready:true}));
  // Wait for the second readiness update before sending the host start.
  await new Promise(resolve=>b.ws.once('message',resolve));a.ws.send(JSON.stringify({type:'start'}));
  await a.next('started');const [s1,s2]=await Promise.all(clients.map(c=>c.next('state')));assert.deepEqual(s1,s2);assert.equal(s1.race.phase,'countdown');
 }finally{for(const c of clients)c.ws.terminate();service.close();}
});
