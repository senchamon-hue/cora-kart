import type {Race} from './race.ts';import type {Input} from './physics.ts';import {roster} from './roster.ts';

export function makeOnline(options:{racer:()=>string;race:(race:Race,first:boolean)=>void;lobby:()=>void;closed:()=>void}){
 const endpoint=import.meta.env.VITE_RACE_SERVER_URL||(import.meta.env.DEV?`ws://${location.hostname}:8787/race`:'');
 let socket:WebSocket|null=null,active=false,leaving=false,room='',token='',id='',host='',racer='',seq=0,sent=0,retries=0,retryTimer=0;
 const panel=document.createElement('section');panel.id='online-lobby';panel.className='hidden';panel.setAttribute('aria-label','Online family race');
 panel.innerHTML=`<div class="dialog"><div class="eyebrow">Cora Kart · Online family race</div><h2 id="online-title">Race together</h2><p id="online-status" role="status">Choose your racer on the menu, then create or join a room.</p><div id="online-connect"><button id="online-create" class="primary">Create room</button><label>Room code <input id="online-code" maxlength="6" autocomplete="off" autocapitalize="characters" placeholder="ABC234"></label><button id="online-join" class="secondary">Join room</button></div><ul id="online-players"></ul><div class="dialog-actions"><button id="online-ready" class="primary hidden">Ready</button><button id="online-start" class="primary hidden">Start race</button><button id="online-leave" class="secondary">Back</button></div></div>`;
 document.body.append(panel);const el=(s:string)=>panel.querySelector<HTMLElement>(`#online-${s}`)!;
 const status=(s:string)=>{el('status').textContent=s;};
 const send=(data:object)=>{if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify(data));};
 function leave(){leaving=true;clearTimeout(retryTimer);socket?.close();socket=null;try{sessionStorage.removeItem('cora-online-seat');}catch{}const wasActive=active;active=false;room=token=id='';panel.classList.add('hidden');if(wasActive)options.closed();}
 function connect(action:object){
  leaving=false;socket?.close();status('Connecting to the race server…');
  const ws=new WebSocket(endpoint);socket=ws;
  ws.onopen=()=>{retries=0;send(action);};
  ws.onmessage=event=>{
   if(socket!==ws)return;let m;try{m=JSON.parse(event.data);}catch{return;}
   if(m.type==='error'){status(m.message);panel.classList.remove('hidden');return;}
   if(m.type==='welcome'){room=m.code;token=m.token;id=m.id;racer=m.racer;seq=0;try{sessionStorage.setItem('cora-online-seat',JSON.stringify({code:room,token,endpoint}));}catch{}el('title').textContent=`Room ${room}`;el('connect').classList.add('hidden');}
   if(m.type==='lobby'){
    host=m.host;
    if(m.phase!=='lobby')return;
    if(active){active=false;options.lobby();}panel.classList.remove('hidden');
    el('players').replaceChildren(...m.players.map((p:{id:string;racer:string;ready:boolean;connected:boolean})=>{const li=document.createElement('li');li.textContent=`${roster.find(r=>r.id===p.racer)?.name??p.racer}${p.id===id?' · You':''} · ${p.ready?'Ready':'Choosing'}${p.id===m.host?' · Host':''}`;return li;}));
    const me=m.players.find((p:{id:string})=>p.id===id);el('ready').classList.remove('hidden');el('ready').textContent=me?.ready?'Not ready':'Ready';el('ready').onclick=()=>send({type:'ready',ready:!me?.ready});
    el('start').classList.toggle('hidden',m.host!==id);status(`${m.players.length} / 8 players. Spare seats race as AI. Everyone must be ready.`);
   }
   if(m.type==='state'){
    const r=m.race as Race;r.player=r.racers.find(p=>p.id===racer)!;if(!r.player)return;
    r.racers.forEach(p=>p.player=p===r.player);const first=!active;active=true;panel.classList.add('hidden');options.race(r,first);
   }
  };
  ws.onerror=()=>status('Cannot reach the race server. Check your connection.');
  ws.onclose=()=>{
   if(socket!==ws||leaving)return;
   panel.classList.remove('hidden');status('Connection lost. Reconnecting…');
   if(room&&token&&++retries<=5)retryTimer=window.setTimeout(()=>connect({type:'reconnect',code:room,token}),1500);
   else{status('The connection could not be restored. Go back and join a new room.');}
  };
 }
 const button=document.createElement('button');button.className='secondary';button.textContent='Play online';
 button.onclick=()=>{panel.classList.remove('hidden');el('connect').classList.remove('hidden');el('ready').classList.add('hidden');el('start').classList.add('hidden');el('title').textContent='Race together';status(endpoint?'Choose your racer on the menu, then create or join a room.':'Online racing needs its race server connected. Solo racing is available.');};
 document.querySelector('.menu-actions')!.append(button);
 el('create').onclick=()=>{if(endpoint)connect({type:'create',racer:options.racer()});};
 el('join').onclick=()=>{const code=(el('code') as HTMLInputElement).value.trim().toUpperCase();if(!/^[A-Z2-9]{6}$/.test(code)){status('Enter a six-character room code.');return;}if(endpoint)connect({type:'join',code,racer:options.racer()});};
 el('start').onclick=()=>send({type:'start'});el('leave').onclick=leave;
 window.setInterval(()=>{if(socket?.readyState===WebSocket.OPEN)send({type:'ping',at:Date.now()});},10000);
 try{const saved=JSON.parse(sessionStorage.getItem('cora-online-seat')||'null');if(endpoint&&saved?.endpoint===endpoint&&saved.token){room=saved.code;token=saved.token;panel.classList.remove('hidden');connect({type:'reconnect',code:room,token});}}catch{}
 return {get active(){return active;},get isHost(){return host===id;},leave,action:(type:string)=>send({type}),input(input:Input,now:number){if(active&&now-sent>=33){sent=now;send({type:'input',seq:seq++,...input});}}};
}
