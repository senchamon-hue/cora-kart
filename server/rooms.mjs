import {randomBytes,randomInt} from 'node:crypto';
import {createRace,stepRace,recoverRacer} from '../src/race.ts';
import {neutralInput,STEP} from '../src/physics.ts';
import {useItem} from '../src/items.ts';
import {roster} from '../src/roster.ts';

const LOBBY_GRACE=5*60*1000;
export class Rooms {
 rooms=new Map();
 send(peer,data){peer.send(JSON.stringify(data));}
 lobby(room){return {type:'lobby',code:room.code,host:room.host,players:[...room.players.values()].map(p=>({id:p.id,racer:p.racer,ready:p.ready,connected:!!p.peer})),phase:room.race?.phase??'lobby'};}
 broadcast(room,data){const wire=JSON.stringify(data);for(const p of room.players.values())p.peer?.send(wire);}
 receive(peer,message,now=Date.now()){
  if(!message||typeof message!=='object')throw Error('Invalid message.');
  const m=message;
  if(m.type==='create'||m.type==='join'||m.type==='reconnect'){
   if(peer.player)throw Error('Leave your current room first.');
   if(m.type!=='reconnect'&&!roster.some(r=>r.id===m.racer))throw Error('Choose one of the eight racers.');
   let room;
   if(m.type==='create'){
    if(this.rooms.size>=50)throw Error('The race server is full. Try again shortly.');
    let code;do{code=Array.from({length:6},()=> 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('');}while(this.rooms.has(code));
    room={code,host:null,players:new Map(),race:null,last:now,created:now};this.rooms.set(code,room);
   }else room=this.rooms.get(String(m.code).toUpperCase());
   if(!room)throw Error('Room not found. Check the six-character code.');
   if(m.type==='reconnect'){
    const p=[...room.players.values()].find(p=>p.token===m.token);if(!p)throw Error('This seat cannot be reconnected.');
    const previous=p.peer;
    p.peer=peer;p.last=now;p.seq=-1;p.input=neutralInput();peer.player=p;peer.room=room;
    if(previous&&previous!==peer)previous.close(4001,"Seat resumed on another connection");
    this.send(peer,{type:'welcome',code:room.code,id:p.id,token:p.token,racer:p.racer});this.broadcast(room,this.lobby(room));return;
   }
   if(room.race)throw Error('This race has started. Join after the rematch.');
   if(!roster.some(r=>r.id===m.racer))throw Error('Choose one of the eight racers.');
   if(room.players.size>=8)throw Error('All eight seats are taken.');
   const taken=new Set([...room.players.values()].map(p=>p.racer));
   const assigned=taken.has(m.racer)?roster.find(r=>!taken.has(r.id))?.id:m.racer;
   if(!assigned)throw Error('All eight seats are taken.');
   const p={id:randomBytes(8).toString('hex'),token:randomBytes(24).toString('hex'),racer:assigned,ready:false,peer,last:now,input:neutralInput(),seq:-1};room.players.set(p.id,p);room.host??=p.id;peer.player=p;peer.room=room;
   this.send(peer,{type:'welcome',code:room.code,id:p.id,token:p.token,racer:p.racer,preferred:m.racer});this.broadcast(room,this.lobby(room));return;
  }
  const p=peer.player,room=peer.room;
  // Late input/ping messages on an already left or replaced socket are harmless.
  if(!p||p.peer!==peer){if(['input','ping','leave'].includes(m.type))return;throw Error('Join a room first.');}
  p.last=now;
  if(m.type==='leave'){
   this.removeSeat(room,p);peer.player=null;peer.room=null;return;
  }else if(m.type==='selectRacer'){
   if(room.race)throw Error('You can change racers in the lobby after the race.');
   if(!roster.some(r=>r.id===m.racer))throw Error('Choose one of the eight racers.');
   if([...room.players.values()].some(q=>q!==p&&q.racer===m.racer)){
    this.broadcast(room,this.lobby(room));
    throw Error('That racer was just taken. Please choose another.');
   }
   if(p.racer!==m.racer){p.racer=m.racer;p.ready=false;}
   this.broadcast(room,this.lobby(room));
  }else if(m.type==='ready'){if(room.race)throw Error('The race has already started.');p.ready=!!m.ready;this.broadcast(room,this.lobby(room));}
  else if(m.type==='start'){
   if(room.host!==p.id)throw Error('Only the host can start.');
   if(room.race&&room.race.phase!=='results')throw Error('A race is already running.');
   if(room.players.size<2||[...room.players.values()].some(q=>!q.ready||!q.peer))throw Error('At least two players must be connected and ready.');
   room.race=createRace(p.racer,randomInt(0x100000000));room.last=now;room.nextSnapshot=now;room.accumulator=0;
   room.initialHumans=new Set([...room.players.values()].map(q=>q.racer));
   for(const q of room.players.values()){q.input=neutralInput();q.seq=-1;}
   this.broadcast(room,{type:'started'});
  }else if(m.type==='input'){
   if(!room.race||!Number.isSafeInteger(m.seq)||m.seq<=p.seq)return;
   if(typeof m.steer!=='number'||!Number.isFinite(m.steer))throw Error('Invalid steering input.');
   p.seq=m.seq;p.input={throttle:m.throttle===true,brake:m.brake===true,drift:m.drift===true,steer:Math.max(-1,Math.min(1,m.steer))};
  }else if(m.type==='item'||m.type==='recover'){
   if(!room.race||!['racing','finishing'].includes(room.race.phase))return;
   const r=room.race.racers.find(r=>r.id===p.racer);
   if(r.finishedAt!==null)return;
   if(m.type==='item')useItem(room.race,r);
   else if(!p.recovered||now-p.recovered>1500){recoverRacer(r);p.recovered=now;}
  }else if(m.type==='rematch'){
   if(room.host!==p.id||room.race?.phase!=='results')throw Error('The host can reopen the lobby after the race.');
   room.race=null;for(const q of [...room.players.values()]){if(!q.peer)this.removeSeat(room,q);else q.ready=false;}this.broadcast(room,this.lobby(room));
  }else if(m.type==='ping')this.send(peer,{type:'pong',at:m.at});
 }
 disconnect(peer,now=Date.now()){
  const p=peer.player,room=peer.room;if(!p||p.peer!==peer)return;p.peer=null;p.last=now;p.input=neutralInput();
  // During brief mobile backgrounding retain the seat and host identity.
  this.broadcast(room,this.lobby(room));
 }
 removeSeat(room,p){
  room.players.delete(p.id);
  if(room.host===p.id)room.host=[...room.players.values()].find(q=>q.peer)?.id??[...room.players.keys()][0]??null;
  if(!room.players.size)this.rooms.delete(room.code);
  else this.broadcast(room,this.lobby(room));
 }
 tick(now=Date.now()){
  for(const room of this.rooms.values()){
   if(room.race?.phase==='results'&&!room.players.get(room.host)?.peer){
    const next=[...room.players.values()].find(p=>p.peer);
    if(next){room.host=next.id;this.broadcast(room,this.lobby(room));}
   }
   if(!room.race||room.race.phase==='results'){
    for(const p of [...room.players.values()])if(!p.peer&&now-p.last>LOBBY_GRACE)this.removeSeat(room,p);
    if(!room.players.size)continue;
   }
   if([...room.players.values()].some(p=>p.peer))room.emptySince=null;else room.emptySince??=now;
   if((!room.race&&now-room.created>2*60*60*1000)||(room.emptySince&&now-room.emptySince>LOBBY_GRACE)){for(const p of room.players.values())p.peer?.close();this.rooms.delete(room.code);continue;}
   if(!room.race){room.last=now;continue;}
   const inputs={};for(const p of room.players.values()){
    // Freeze stale controls immediately; AI takes over a disconnected seat.
    if(p.peer)inputs[p.racer]=now-p.last<750?p.input:neutralInput();
   }
   let elapsed=Math.min(.25,(now-room.last)/1000);room.last=now;room.accumulator=(room.accumulator??0)+elapsed;
   while(room.accumulator>=STEP){stepRace(room.race,neutralInput(),STEP,true,inputs);room.accumulator-=STEP;}
   if(room.nextSnapshot===undefined||now>=room.nextSnapshot){
    // Keep the 20 Hz cadence aligned across late ticks without queuing catch-up packets.
    const deadline=room.nextSnapshot??now;
    room.nextSnapshot=deadline+(Math.floor((now-deadline)/50)+1)*50;
    // Use the same connected-seat membership as the simulation, not the host/player flag.
    for(const r of room.race.racers)r.controller=Object.hasOwn(inputs,r.id)?'human':room.initialHumans?.has(r.id)?'takeover':'ai';
    this.broadcast(room,{type:'state',race:room.race});
   }
  }
 }
}
