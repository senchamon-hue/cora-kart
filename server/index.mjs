import {createServer} from 'node:http';
import {WebSocketServer} from 'ws';
import {Rooms} from './rooms.mjs';

export function startServer({port=Number(process.env.PORT||8787),origins=process.env.ALLOWED_ORIGINS||'http://localhost:5173,http://localhost:4173',host='0.0.0.0'}={}){
 const allowed=new Set(origins.split(',').map(s=>s.trim())),rooms=new Rooms(),attempts=new Map();
 const server=createServer((req,res)=>{res.writeHead(req.url==='/health'?200:404,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(req.url==='/health'?{ok:true,protocol:1}:{error:'Not found'}));});
 const wss=new WebSocketServer({noServer:true,maxPayload:4096,perMessageDeflate:{threshold:1024}});
 server.on('upgrade',(req,socket,head)=>{
  if(req.url!=='/race'||!allowed.has(req.headers.origin)){socket.destroy();return;}
  const ip=req.socket.remoteAddress,entry=attempts.get(ip)||{count:0,until:Date.now()+60000};
  if(Date.now()>entry.until){entry.count=0;entry.until=Date.now()+60000;}
  if(++entry.count>30){socket.destroy();return;}attempts.set(ip,entry);
  wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws));
 });
 wss.on('connection',ws=>{
  const peer={send:s=>{if(ws.readyState===1&&ws.bufferedAmount<512000)ws.send(s);},close:(code,reason)=>ws.close(code,reason)};
  ws.isAlive=true;ws.on('pong',()=>{ws.isAlive=true;});
  let windowStart=Date.now(),count=0;ws.on('message',data=>{
   if(Date.now()-windowStart>1000){windowStart=Date.now();count=0;}
   if(++count>180){ws.close(1008,'Too many messages');return;}
   try{rooms.receive(peer,JSON.parse(data.toString()));}catch(e){peer.send(JSON.stringify({type:'error',message:e.message}));}
  });ws.on('close',()=>rooms.disconnect(peer));ws.on('error',()=>{});
 });
 const interval=setInterval(()=>{rooms.tick();for(const [ip,p] of attempts)if(p.until<Date.now())attempts.delete(ip);},1000/60);
 const heartbeat=setInterval(()=>{for(const ws of wss.clients){if(!ws.isAlive){ws.terminate();continue;}ws.isAlive=false;ws.ping();}},15000);
 server.on('close',()=>{clearInterval(interval);clearInterval(heartbeat);});server.listen(port,host);
 return {server,wss,rooms,close(){for(const s of wss.clients)s.terminate();wss.close();server.close();}};
}
if(process.argv[1]===new URL(import.meta.url).pathname){startServer();console.log('Cora Kart race server listening.');}
