import {applySpeedBumps} from './speed-bumps.ts';
import {makeOnline} from './online.ts';
import {makeNetworkView} from './network-view.ts';
import {statsFor} from './vehicle-stats.ts';
import './style.css';
import {makeAudio} from './audio';
import { makeScene } from './scene';
import { createKart, nearestTrack, neutralInput, STEP, stepKart, type Input } from './physics';
import { track, start, startYaw, obstacles, mapBounds, home, streetAt, circuitLength } from './track';
import { roster } from './roster';
import { TouchInput, drivingInput, type TouchAction } from './controls';
import {useItem,itemDetails} from './items';
import { createRace, stepRace, recoverRacer, standings, currentLap, playerPlace, wrongWay, finalizeRace, type Race } from './race';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <canvas id="world" aria-label="3D kart race around Bayside"></canvas>
  <section id="menu" aria-label="Main menu">
    <header class="topline"><div class="brand-mini">CK / 26</div><div class="badge">Milestone 04 · Family sabotage</div></header>
    <div class="intro"><div class="eyebrow">A little family rivalry</div><h1>CORA<span>KART</span></h1>
      <p>Christmas is getting competitive.<br>Eight racers. Three laps. Your estate.</p>
      <label class="racer-label" for="racer-select">Choose your racer</label><select id="racer-select" aria-label="Choose your racer">${roster.map(r=>`<option value="${r.id}" ${r.id==='cora'?'selected':''}>${r.name}</option>`).join('')}</select>
      <button class="primary" id="start">Race the family <span aria-hidden="true">↗</span></button>
      <div class="menu-actions"><button class="secondary" id="practice">Free practice</button><button class="secondary" id="controls">Controls</button><a class="secondary" href="./route-map.svg" target="_blank" rel="noopener">View circuit</a></div><button class="quality" id="quality">Graphics: Standard</button>
      <div id="device-note" class="touch-only">Touch controls ready. Auto acceleration is on.</div>
    </div>
    <section id="garage-panel" aria-label="Selected racer and vehicle"><div id="garage-stage" aria-label="Rotating 3D vehicle and driver"></div><div class="garage-info"><strong id="garage-name">Cora · Rocket trike</strong><p id="garage-note">Animated character + rotating vehicle</p><dl><div><dt>Top speed</dt><dd id="stat-speed">76 km/h</dd></div><div><dt>Acceleration</dt><dd id="stat-accel">12 m/s²</dd></div><div><dt>Handling</dt><dd id="stat-handling">Agile</dd></div></dl><small><span id="stat-trait">Rocket boost</span> · Each vehicle has its own strengths.</small></div></section><aside class="course-corner"><small>Bayside circuit</small><strong>${(circuitLength/1000).toFixed(2)} km around home.</strong>The house marker is beside the grid.</aside>
    <footer class="bottomline"><div class="course-note"><strong>First family race</strong>Seven opponents. Item boxes. Family sabotage.<br>Cora’s rocket trike & Sencha’s black coupé · five racers still to come.</div><div class="edition"><small>The Christmas edition</small>Made for Cora · 2026</div></footer>
  </section>
  <section id="hud" class="hidden" aria-label="Driving information">
    <div class="hud-top"><div class="session"><div class="tag" id="session-tag">BAYSIDE / FAMILY RACE</div><strong id="street-name">Verbena Avenue</strong><footer><span id="timer">00:00.0</span><span id="performance">— FPS</span></footer></div><div class="map-wrap"><canvas id="minimap" width="300" height="270" aria-label="Bayside circuit minimap"></canvas><small>BAYSIDE CIRCUIT</small></div></div>
    <div id="race-info" class="race-info hidden"><div><strong id="position">8</strong><span>/ 8</span></div><div class="lap-counter">LAP <strong id="lap">1 / 3</strong></div></div>
    <div id="item-panel" class="item-panel hidden" aria-live="polite"><span id="item-icon" class="item-icon">?</span><div><small>YOUR ITEM</small><strong id="item-name">No item</strong><span id="item-hint">Drive through a ? box</span></div><span id="shield-status" class="shield-status"></span></div>
    <button id="use-item" class="item-use hidden" disabled aria-label="Use item"><small id="use-key">E</small><strong>USE</strong></button>
    <ol id="leaderboard" class="leaderboard hidden" aria-label="Current race positions"></ol>
    <div id="countdown" class="countdown hidden" role="status" aria-live="polite"></div>
    <div id="wrong-way" class="wrong-way hidden">WRONG WAY</div>
    <div id="finish-note" class="finish-note hidden"><strong id="finish-message"></strong><span>The others are finishing…</span><button class="secondary" id="finish-skip">Show results now</button></div>
    <button class="pause-button" id="pause">ESC · Pause</button>
    <div id="touch-controls" class="touch-only" aria-label="Touch driving controls">
      <div class="touch-utilities"><button id="auto-go" class="touch-utility" aria-pressed="true">Auto: ON</button><button id="touch-recover" class="touch-utility">Recover</button></div>
      <div class="steering-pad"><button class="touch-button steering-button" data-drive="left" aria-label="Steer left" aria-pressed="false">◀</button><button class="touch-button steering-button" data-drive="right" aria-label="Steer right" aria-pressed="false">▶</button></div>
      <div class="pedal-pad"><button class="touch-button gas-button hidden" id="touch-gas" data-drive="throttle" aria-label="Accelerate" aria-pressed="false">GO</button><button class="touch-button brake-button" data-drive="brake" aria-label="Brake or reverse" aria-pressed="false">BRAKE</button><button class="touch-button drift-button" data-drive="drift" aria-label="Drift" aria-pressed="false">DRIFT</button></div>
    </div>
    <div class="hud-bottom"><div class="key-help"><div><kbd>W A S D</kbd> / arrows · Drive</div><div><kbd>SPACE</kbd> Drift <kbd>R</kbd> Recover</div><div><kbd>E</kbd> Use item</div></div><div class="speed-panel"><strong id="speed">0</strong><small>KM/H</small><span id="surface">READY</span></div></div>
    <div class="drift-box"><strong id="drift-label">FIND YOUR LINE</strong><div class="bar"><div class="fill" id="drift-fill"></div></div><small id="drift-hint">Hold Space while turning to drift</small></div>
  </section>
  <div id="map-credit">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · <a href="./data/bayside.json" target="_blank" rel="noopener">ODbL map data</a></div>
  <div id="toast" role="status" aria-live="polite"></div>
  <div id="overlay" class="hidden"></div>
  <div id="rotate-notice" role="status"><div><span aria-hidden="true">↻</span><h2>Turn your device sideways</h2><p>Cora Kart plays in landscape.<br>Rotate your screen to get racing.</p></div></div>
  <div id="error" class="hidden"><div class="error-inner"><h2>The engine couldn’t start.</h2><p>This game needs WebGL 2. On iPad, try Safari with an up-to-date iPadOS. On a computer, use a current browser with hardware acceleration enabled.</p><p id="error-detail"></p></div></div>`;

const el=(id:string)=>document.getElementById(id)!;
const sound=makeAudio();
function soundSettings(host:HTMLElement){
  const row=document.createElement('div');row.className='sound-settings';
  row.innerHTML=`<button class="secondary sound-toggle" aria-pressed="${!sound.muted}">Sound: ${sound.muted?'OFF':'ON'}</button><label>Volume <input aria-label="Sound volume" type="range" min="0" max="100" value="${Math.round(sound.volume*100)}"></label>`;
  const toggle=row.querySelector('button')!,slider=row.querySelector('input')!;
  const sync=()=>{for(const button of Array.from(document.querySelectorAll<HTMLButtonElement>('.sound-toggle'))){button.textContent=`Sound: ${sound.muted?'OFF':'ON'}`;button.setAttribute('aria-pressed',String(!sound.muted));}for(const input of Array.from(document.querySelectorAll<HTMLInputElement>('.sound-settings input')))input.value=String(Math.round(sound.volume*100));};
  toggle.onclick=()=>{sound.unlock();sound.settings(sound.volume,!sound.muted);toggle.textContent=`Sound: ${sound.muted?'OFF':'ON'}`;toggle.setAttribute('aria-pressed',String(!sound.muted));sync();};
  slider.oninput=()=>{sound.unlock();sound.settings(Number(slider.value)/100,sound.muted);sync();};host.append(row);
}
soundSettings(document.querySelector('.intro')!);
const keys=new Set<string>();
const uiPreview=import.meta.env.DEV?new URLSearchParams(location.search).get('ui-preview'):null;
const finishPreview=new URLSearchParams(location.search).get('preview')==='finish';
// iPad Safari can identify as desktop Safari. Detect available input, not its UA.
const touchMode=(navigator.maxTouchPoints??0)>0||matchMedia('(pointer:coarse)').matches||!!uiPreview?.startsWith('touch');
const touch=new TouchInput(),touchButtons=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-drive]'));
let autoAccelerate=true,lastItemEvent=0;
document.documentElement.classList.toggle('touch-mode',touchMode);
let mode:'menu'|'drive'|'pause'|'results'='menu',sessionType:'race'|'practice'='race',low=touchMode,elapsed=0,time=0,accumulator=0,last=0,frameCount=0,fpsTime=0,uiTime=0;
let state=createKart(start,startYaw),toastUntil=0,race:Race|null=null;
let online:ReturnType<typeof makeOnline>|null=null;
const networkView=makeNetworkView();
// Dev-only UI inspection when the remote QA browser has no WebGL. This flag
// and fixture path are removed from production by Vite's DEV constant.
let view:Pick<ReturnType<typeof makeScene>,'render'|'quality'|'setRacer'>;
try{
  if(uiPreview){
    view={render:()=>{},quality:()=>{},setRacer:()=>{}};
    const notice=document.createElement('div');notice.textContent='UI preview · 3D disabled';notice.style.cssText='position:fixed;bottom:4px;left:4px;z-index:20;background:#173b3f;color:#f7d67a;padding:5px 9px;font:11px Arial;pointer-events:none';document.body.append(notice);
  }else view=makeScene(el('world') as HTMLCanvasElement,{low,touch:touchMode});
}
catch(error){el('error').classList.remove('hidden');el('error-detail').textContent=error instanceof Error?error.message:'3D graphics unavailable.';throw error;}
if(touchMode){el('use-item').appendChild(el('shield-status'));el('use-key').textContent='ITEM';el('pause').textContent='Ⅱ Pause';el('quality').textContent='Graphics: Low';view.quality(true);}
function paintTouch(){for(const b of touchButtons){const held=touch.held(b.dataset.drive as TouchAction);b.classList.toggle('held',held);b.setAttribute('aria-pressed',String(held));}}
function clearControls(){keys.clear();touch.clear();paintTouch();}
function syncViewport(){
  document.documentElement.style.setProperty('--game-height',`${innerHeight}px`);
  const portrait=touchMode&&innerHeight>innerWidth;
  document.documentElement.classList.toggle('is-portrait',portrait);
  if(portrait&&mode==='drive')showDialog(false,false);
  clearControls();
}
for(const button of touchButtons){
  button.addEventListener('pointerdown',event=>{
    if(mode!=='drive'||(race&&race.player.finishedAt!==null))return;
    event.preventDefault();touch.press(event.pointerId,button.dataset.drive as TouchAction);
    try{button.setPointerCapture(event.pointerId);}catch{touch.release(event.pointerId);}
    paintTouch();
  });
  const release=(event:PointerEvent)=>{touch.release(event.pointerId);paintTouch();};
  button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);
  button.addEventListener('contextmenu',event=>event.preventDefault());
}
el('auto-go').onclick=()=>{
  autoAccelerate=!autoAccelerate;clearControls();el('auto-go').textContent=`Auto: ${autoAccelerate?'ON':'OFF'}`;
  el('auto-go').setAttribute('aria-pressed',String(autoAccelerate));el('touch-gas').classList.toggle('hidden',autoAccelerate);
  el('device-note').textContent=autoAccelerate?'Touch controls ready. Auto acceleration is on.':'Touch controls ready. Hold GO to accelerate.';
};
el('touch-recover').onclick=()=>recover();
function triggerItem(){if(online?.active){online.action('item');return;}if(mode==='drive'&&race&&useItem(race,race.player))updateUI();}
el('use-item').onclick=triggerItem;
addEventListener('resize',syncViewport);
window.visualViewport?.addEventListener('resize',syncViewport);
addEventListener('pagehide',()=>{sound.hush();clearControls();if(mode==='drive')showDialog(false,false);});
syncViewport();
const formatTime=(value:number)=>{const tenths=Math.round(value*10);return `${Math.floor(tenths/600).toString().padStart(2,'0')}:${((tenths%600)/10).toFixed(1).padStart(4,'0')}`;};
const ordinal=(n:number)=>`${n}${n===1?'st':n===2?'nd':n===3?'rd':'th'}`;
function toast(message:string){el('toast').textContent=message;el('toast').classList.add('show');toastUntil=performance.now()+3000;}
function readInput():Input{return drivingInput(keys,touch,touchMode&&autoAccelerate);}
function startSession(type:'race'|'practice'){
  if(online?.active)online.leave();
  el('overlay').classList.remove('celebration');
  view.setRacer((el('racer-select') as HTMLSelectElement).value);
  if(!uiPreview)sound.unlock();sound.hush();
  sessionType=type;race=type==='race'?createRace((el('racer-select') as HTMLSelectElement).value,(Date.now()^Math.floor(performance.now()*1000))>>>0):null;lastItemEvent=0;
  state=race?race.player.state:createKart(start,startYaw,(el('racer-select') as HTMLSelectElement).value);elapsed=0;accumulator=0;clearControls();mode='drive';
  el('menu').classList.add('hidden');el('overlay').classList.add('hidden');el('hud').classList.remove('hidden');
  el('session-tag').textContent=race?'BAYSIDE / FAMILY RACE':'BAYSIDE / FREE PRACTICE';
  for(const id of ['race-info','leaderboard','item-panel','use-item'])el(id).classList.toggle('hidden',!race);
  (document.activeElement as HTMLElement)?.blur();view.render(state,STEP,'drive',time,0,true,race);updateUI();
  if(touchMode&&innerHeight>innerWidth)showDialog(false);
  if(!race)toast(touchMode?'Steer with the arrows. Hold DRIFT while turning.':'W / ↑ to go. Take it for a spin.');
}
function returnMenu(){if(online?.active)online.leave();el('overlay').classList.remove('celebration');sound.hush();mode='menu';race=null;state=createKart(start,startYaw);clearControls();el('overlay').classList.add('hidden');el('hud').classList.add('hidden');el('menu').classList.remove('hidden');el('start').focus();}
function resume(){if(touchMode&&innerHeight>innerWidth)return;if(!uiPreview)sound.unlock();clearControls();accumulator=0;mode='drive';el('overlay').classList.add('hidden');(document.activeElement as HTMLElement)?.blur();}
function toggleQuality(){low=!low;view.quality(low);el('quality').textContent=`Graphics: ${low?'Low':'Standard'}`;toast(low?'Low graphics · reduced detail, shadows off':'Standard graphics');}
function recover(){
  if(online?.active){online.action('recover');return;}
  if(race){if(race.phase!=='racing'||race.player.finishedAt!==null)return;recoverRacer(race.player);state=race.player.state;}
  else{const p=nearestTrack(state,track);state=createKart(p,Math.atan2(p.tx,p.tz),state.racerId);}
  accumulator=0;view.render(state,STEP,'drive',time,0,true,race);toast('Back on track.');
}
function showDialog(controls:boolean,focus=true){
  sound.hush();const fromGame=mode==='drive'||mode==='pause';if(fromGame)mode='pause';clearControls();
  el('overlay').innerHTML=`<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div class="eyebrow">Cora Kart · ${race?'Family race':'Test drive'}</div><h2 id="dialog-title">${controls?'A quick driving lesson.':'Taking a pit stop?'}</h2>
    ${controls?(touchMode?`<div class="touch-lesson"><p><strong>◀ ▶</strong> Hold an arrow to steer.</p><p><strong>DRIFT</strong> Hold while turning; release when charged for a boost.</p><p><strong>BRAKE</strong> Slow down. Keep holding to reverse.</p><p><strong>Auto accelerate</strong> Drives forward for you. Turn it off to use the GO pedal.</p><p><strong>USE</strong> Activate your item. Pick up ? boxes to get a boost, bolt, road trap or shield.</p><p><strong>Recover</strong> Gets you facing forwards again. Pause stops the whole race.</p></div>`:`<div class="controls-grid"><div><kbd>W</kbd><kbd>↑</kbd></div><div>Accelerate</div><div><kbd>S</kbd><kbd>↓</kbd></div><div>Brake, then reverse</div><div><kbd>A D</kbd><kbd>← →</kbd></div><div>Steer left / right</div><div><kbd>SPACE</kbd></div><div>Hold while turning to drift</div><div><kbd>R</kbd></div><div>Recover to the track</div><div><kbd>E</kbd></div><div>Use your item</div><div><kbd>ESC</kbd></div><div>Pause / resume</div></div><p>Release a charged drift for a boost. Follow the course for three laps. Resetting keeps your race progress and costs you speed. Pick up ? boxes for a boost, bolt, road trap or shield. Free practice has no opponents or items.</p>`):`<p>${online?.active?'Your kart is stopped. The online race continues for everyone else.':race?'The whole race is paused, including all seven opponents.':'The kart and practice timer are paused.'}<br>${race?'Grab ? boxes and use your item to get ahead.':'Free practice has no opponents or items.'} Cora and Sencha have their vehicles. Five family models are still to come.</p>`}
    <div class="dialog-actions"><button class="primary" id="dialog-back">${fromGame?'Resume':'Got it'}</button>${!controls?`<button class="secondary" id="dialog-controls">Controls</button><button class="secondary" id="dialog-restart">Restart ${race?'race':'practice'}</button><button class="secondary" id="dialog-menu">Main menu</button>`:''}</div></div>`;
  soundSettings(el('overlay').querySelector('.dialog')!);
  el('overlay').classList.remove('hidden');el('dialog-back').onclick=()=>{if(fromGame)resume();else{el('overlay').classList.add('hidden');el('controls').focus();}};
  if(!controls){el('dialog-controls').onclick=()=>showDialog(true);el('dialog-restart').onclick=()=>{if(online?.active)toast('Return to the menu to leave this online race.');else startSession(sessionType);};el('dialog-menu').onclick=returnMenu;}if(focus)el('dialog-back').focus();
}
function showResults(preview=false){
  if(!race)return;mode='results';clearControls();accumulator=0;
  const player=race.player,best=Math.min(...player.progress.lapTimes),rows=standings(race);
  el('overlay').innerHTML=`<div class="dialog results-dialog" role="dialog" aria-modal="true" aria-labelledby="results-title"><div class="eyebrow">Bayside circuit · ${preview?'Finish preview':'Race complete'}</div><h2 id="results-title">${player.dnf?"Race complete, "+player.name:ordinal(player.finishPlace!)+" place, "+player.name+"!"}</h2><p>${preview?'Sample standings to preview the celebration.':'Three laps around home. '+(player.finishPlace===1?'Bragging rights secured.':'There’s always the rematch.')}</p><div id="podium-stage" role="img" aria-label="Top three racers with their vehicles and the winner’s trophy"></div><div class="podium-names">${[1,0,2].map(i=>{const r=rows.filter(r=>!r.dnf&&r.finishedAt!==null)[i];return `<span>${r?`${i+1}. ${r.name}`:'—'}</span>`;}).join('')}</div><div class="result-highlights"><span>Your time <strong>${player.finishedAt===null?"—":formatTime(player.finishedAt)}</strong></span><span>Best lap <strong>${Number.isFinite(best)?formatTime(best):"—"}</strong></span></div><table class="results-table"><thead><tr><th>Place</th><th>Racer</th><th>Time</th></tr></thead><tbody>${rows.map(r=>`<tr class="${r.player?'is-you':''}"><td>${r.finishPlace??'—'}</td><td><i style="background:${r.color}"></i>${r.name}${r.player?' <small>YOU</small>':''}</td><td>${r.dnf?'DNF':formatTime(r.finishedAt!)}</td></tr>`).join('')}</tbody></table>${rows.some(r=>r.dnf)?'<p class="results-note">DNF = did not finish before results were closed.</p>':''}<div class="dialog-actions"><button class="primary" id="race-again">${online?.active?"Return to lobby":"Race again"}</button><button class="secondary" id="results-menu">Choose racer</button></div></div>`;
  el('hud').classList.add('hidden');el('overlay').classList.add('celebration');el('overlay').classList.remove('hidden');el('race-again').onclick=()=>{if(online?.active){if(online.isHost)online.action('rematch');else toast('The host will reopen the lobby for the next race.');}else startSession('race');};el('results-menu').onclick=returnMenu;el('race-again').focus();
}
el('racer-select').onchange=()=>{const id=(el('racer-select') as HTMLSelectElement).value;view.setRacer(id);const stats=statsFor(id);el('stat-speed').textContent=`${Math.round(stats.speed*3.6)} km/h`;el('stat-accel').textContent=`${stats.acceleration} m/s²`;el('stat-handling').textContent=stats.handling>=1.38?'Agile':stats.handling<1.25?'Weighty':'Balanced';el('stat-trait').textContent=stats.trait;const racer=roster.find(r=>r.id===id)!;el('garage-name').textContent=`${racer.name} · ${id==='cora'?'Rocket trike':id==='sencha'?'Black 3 Series coupé':id==='saoirse'?'Dublin bus':id==='ellie'?'Doughnut car':id==='keelin'?'Blue Suzuki 4×4':id==='sean'?'White Range Rover':id==='caroline'?'White Nissan Leaf':id==='peanut'?'Hotdog car':'Test kart'}`;el('garage-note').textContent=id==='cora'||id==='sencha'||id==='saoirse'||id==='ellie'||id==='keelin'||id==='sean'||id==='caroline'||id==='peanut'?(id==='sencha'?'Shadow boxing · Black 3 Series coupé':id==='saoirse'?'Microphone performance · Dublin bus':id==='ellie'?'Doughnut snack · Doughnut car':id==='keelin'?'Selfie vlog · Blue Suzuki 4×4':id==='sean'?'Book & cigarette · White Range Rover':id==='caroline'?'Floor mopping · White Nissan Leaf':id==='peanut'?'Barking & jumping · Hotdog car':'Pixie flight · Rocket trike'):'Character and custom vehicle awaiting references';};
el('start').onclick=()=>startSession('race');el('practice').onclick=()=>startSession('practice');el('controls').onclick=()=>showDialog(true);el('pause').onclick=()=>showDialog(false);el('quality').onclick=toggleQuality;
el('finish-skip').onclick=()=>{if(online?.active){toast('Online results appear when the shared race finishes.');return;}if(race&&race.phase==='finishing'){finalizeRace(race);showResults();}};
addEventListener('keydown',e=>{
  if(e.code==='Tab'&&!el('overlay').classList.contains('hidden')){const buttons=Array.from(el('overlay').querySelectorAll<HTMLElement>('button,input,select'));const first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}return;}
  if(e.code==='Escape'&&!e.repeat){e.preventDefault();if(mode==='drive')showDialog(false);else if(mode==='pause')resume();else if(mode==='results')returnMenu();else if(!el('overlay').classList.contains('hidden')){el('overlay').classList.add('hidden');el('controls').focus();}return;}
  if(mode!=='drive')return;
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyR','KeyE'].includes(e.code)){e.preventDefault();keys.add(e.code);}if(e.code==='KeyR'&&!e.repeat)recover();if(e.code==='KeyE'&&!e.repeat)triggerItem();
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{clearControls();if(mode==='drive')showDialog(false,false);});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearControls();if(mode==='drive')showDialog(false,false);}});
el('world').addEventListener('webglcontextlost',e=>{e.preventDefault();if(mode==='drive')showDialog(false,false);el('error').classList.remove('hidden');el('error-detail').textContent='The graphics context was interrupted. Reload this page to restart the game.';});
const mapCanvas=el('minimap') as HTMLCanvasElement,ctx=mapCanvas.getContext('2d')!;
function drawMap(){
  const scale=Math.min(260/(mapBounds.maxX-mapBounds.minX),230/(mapBounds.maxZ-mapBounds.minZ)),centerX=(mapBounds.minX+mapBounds.maxX)/2,centerZ=(mapBounds.minZ+mapBounds.maxZ)/2;
  const map=(x:number,z:number)=>({x:150+(x-centerX)*scale,y:135+(z-centerZ)*scale});ctx.clearRect(0,0,300,270);ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
  track.forEach((p,i)=>{const q=map(p.x,p.z);if(i===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);});ctx.closePath();ctx.strokeStyle='#92b8a7';ctx.lineWidth=12;ctx.stroke();ctx.strokeStyle='#365b5b';ctx.lineWidth=6;ctx.stroke();
  const st=map(start.x,start.z);ctx.fillStyle='#fff3cc';ctx.fillRect(st.x-5,st.y-2,10,4);const h=map(home.x,home.z);ctx.fillStyle='#fbd473';ctx.fillRect(h.x-4,h.y-4,8,8);
  for(const r of race?.racers??[]){if(r.player||r.finishedAt!==null)continue;const p=map(r.state.x,r.state.z);ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fillStyle=r.color;ctx.fill();}
  const p=map(state.x,state.z);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(-state.yaw);ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(-7,-7);ctx.lineTo(7,-7);ctx.closePath();ctx.fillStyle=race?.player.color??'#fbd473';ctx.strokeStyle='#173b3f';ctx.lineWidth=3;ctx.fill();ctx.stroke();ctx.restore();
}
let boardKey='';
function updateUI(){
  el('speed').textContent=Math.round(Math.hypot(state.vx,state.vz)*3.6).toString();el('street-name').textContent=streetAt(state);el('timer').textContent=formatTime(elapsed);
  el('surface').textContent=race?.phase==='countdown'?'READY':race&&race.player.finishedAt!==null?'FINISHED':race&&race.player.stunUntil>race.time?'HIT!':state.boosting>0?'BOOST':state.offroad?'GRASS':state.speed<-.5?'REVERSE':race?'RACING':'PRACTICE';
  el('hud').classList.toggle('drift-active',state.drifting||state.boosting>0);
  const ready=state.charge>=.65;el('drift-label').textContent=state.boosting>0?'BOOST!':state.drifting?(ready?'RELEASE FOR BOOST':'HOLD THAT DRIFT'):state.offroad?'BACK TO THE TARMAC':'FIND YOUR LINE';el('drift-hint').textContent=state.boosting>0?'That’s the idea.':state.drifting?(touchMode?'Release DRIFT when charged':'Let go of Space when charged'):(touchMode?'Hold DRIFT while turning':'Hold Space while turning to drift');
  el('drift-fill').style.width=`${state.boosting>0?100:state.charge/1.6*100}%`;el('drift-fill').style.background=ready||state.boosting>0?'#b9fbe8':'#f7d67a';
  const countdown=race?(race.phase==='countdown'?Math.ceil(race.countdown).toString():race.time<.8?'GO!':''):'';el('countdown').classList.toggle('hidden',!countdown);if(el('countdown').textContent!==countdown)el('countdown').textContent=countdown;
  el('wrong-way').classList.toggle('hidden',!race||race.phase!=='racing'||!wrongWay(race.player));el('finish-note').classList.toggle('hidden',race?.phase!=='finishing'||race?.player.finishedAt===null);
  if(race){
    const r=race.player,details=r.item?itemDetails[r.item]:null,ready=!!r.item&&race.time>=r.itemReadyAt&&race.time>=r.stunUntil&&r.ghost<=0&&r.finishedAt===null&&(race.phase==='racing'||race.phase==='finishing');
    if(touchMode)el('use-key').textContent=details?`${details.icon} ${details.name}`:'NO ITEM';
    el('item-icon').textContent=details?.icon??'?';el('item-name').textContent=details?.name??'No item';el('item-hint').textContent=details?(ready?(touchMode?'Tap USE when you’re ready':'Press E to use'):'Getting ready…'):'Drive through a ? box';
    el('item-panel').style.setProperty('--item-color',details?.color??'#adc8bd');(el('use-item') as HTMLButtonElement).disabled=!ready;el('use-item').setAttribute('aria-label',details?`Use ${details.name}`:'Use item');
    el('shield-status').textContent=r.shieldUntil>race.time?`SHIELD ${(r.shieldUntil-race.time).toFixed(1)}s`:'';el('item-panel').classList.toggle('item-hit',r.stunUntil>race.time);
    const recent=race.items.events.filter(e=>e.racerId===r.id&&e.id>lastItemEvent);const latest=recent[recent.length-1];
    if(latest){lastItemEvent=latest.id;if(mode==='drive')toast(latest.kind==='pickup'?`${itemDetails[latest.item].name} ready · ${touchMode?'tap USE':'press E'}`:latest.kind==='use'?`${itemDetails[latest.item].name} used!`:latest.kind==='blocked'?'Shield blocked a hit!':`Hit by a ${latest.item==='bolt'?'bolt':'road trap'}!`);}
    el('position').textContent=(race.player.finishPlace??playerPlace(race)).toString();el('lap').textContent=`${currentLap(race.player)} / 3`;
    const rows=standings(race),key=rows.map(r=>`${r.id}:${r.finishPlace??0}`).join(',');
    if(key!==boardKey){el('leaderboard').innerHTML=rows.map((r,i)=>`<li class="${r.player?'is-you':''}"><span>${i+1}</span><i style="background:${r.color}"></i><strong>${r.name}</strong>${r.finishedAt!==null?' ✓':r.player?' YOU':''}</li>`).join('');boardKey=key;}
    if(race.phase==='finishing')el('finish-message').textContent=`You finished ${ordinal(race.player.finishPlace!)}!`;
  }
  drawMap();
}
function frame(now:number){
  const rawDt=last?(now-last)/1000:STEP,dt=Math.min(rawDt,.1);last=now;time+=dt;frameCount++;fpsTime+=rawDt;uiTime+=dt;
  const input=mode==='drive'?readInput():neutralInput();
  if(online?.active){online.input(input,now);accumulator=0;}
  else if(mode==='drive'){
    accumulator+=dt;
    while(accumulator>=STEP){accumulator-=STEP;if(race){stepRace(race,input,STEP);state=race.player.state;elapsed=race.time;if(race.phase==='results'){sound.update(state,race,true);showResults();break;}}else{stepKart(state,input,STEP,track,obstacles);applySpeedBumps(state);elapsed+=STEP;}}
  }else accumulator=0;
  sound.update(state,race,mode==='drive'&&!document.hidden);
  const displayRace=online?.active&&race?networkView.render(race,now):race;
  view.render(displayRace?.player.state??state,dt,mode==='menu'?'menu':mode==='pause'?'pause':'drive',time,input.steer,false,displayRace);
  if(uiTime>.08){updateUI();uiTime=0;}if(fpsTime>=.75){el('performance').textContent=`${Math.round(frameCount/fpsTime)} FPS`;fpsTime=0;frameCount=0;}
  if(now>toastUntil)el('toast').classList.remove('show');requestAnimationFrame(frame);
}
function inspectResultsUI(){
  startSession('race');
  for(let n=0;race&&race.phase!=='results'&&n<19000;n++)stepRace(race,neutralInput(),STEP,true);
  if(race){state=race.player.state;elapsed=race.time;showResults();}
}
view.render(state,STEP,'menu',0,0,true);
if(finishPreview){
  race=createRace('cora',2026);
  race.phase='results';race.time=165;
  const order=[race.player,...race.racers.filter(r=>!r.player)];
  order.forEach((r,i)=>{r.finishedAt=147+i*2.4;r.finishPlace=i+1;r.progress.lapTimes=[49,50,48+i*.3];});
  race.finishOrder=order.map(r=>r.id);state=race.player.state;elapsed=race.time;
  el('menu').classList.add('hidden');showResults(true);
}else if(uiPreview?.endsWith('results'))inspectResultsUI();
function inspectItemsUI(){startSession('race');if(race){race.phase='racing';race.player.item='shield';race.player.itemReadyAt=0;updateUI();}}
if(uiPreview?.endsWith('items'))inspectItemsUI();
online=makeOnline({
  racer:()=>(el('racer-select') as HTMLSelectElement).value,
  race:(snapshot,first)=>{
    if(race?.phase==='results'&&snapshot.phase==='results')return;
    race=snapshot;state=race.player.state;elapsed=race.time;
    if(first)networkView.reset();networkView.push(race,performance.now());
    if(first){view.setRacer(race.player.id);lastItemEvent=0;boardKey='';mode='drive';clearControls();el('overlay').classList.remove('celebration');el('overlay').classList.add('hidden');el('menu').classList.add('hidden');el('hud').classList.remove('hidden');el('session-tag').textContent='BAYSIDE / ONLINE RACE';for(const id of ['race-info','leaderboard','item-panel','use-item'])el(id).classList.remove('hidden');}
    if(race.phase==='results')showResults();
  },
  lobby:()=>{mode='menu';race=null;el('overlay').classList.add('hidden');el('overlay').classList.remove('celebration');el('hud').classList.add('hidden');el('menu').classList.remove('hidden');},
  closed:()=>returnMenu(),
});
requestAnimationFrame(frame);
