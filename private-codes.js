import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getDatabase, ref, set, get, update, onValue, runTransaction, onDisconnect, remove } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBDg4MvoxhBew7KUKbH76AsUwDadmQpyms',
  authDomain: 'ultimate-pong-multiplayer.firebaseapp.com',
  databaseURL: 'https://ultimate-pong-multiplayer-default-rtdb.firebaseio.com',
  projectId: 'ultimate-pong-multiplayer',
  storageBucket: 'ultimate-pong-multiplayer.firebasestorage.app',
  messagingSenderId: '1085157005947',
  appId: '1:1085157005947:web:1567e6760d6ea8291ba0de'
};
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const $ = id => document.getElementById(id);
let roomCode='', side=-1, roomRef=null, unsubscribe=null, raf=0, lastFrame=0, lastSend=0, lastState=0;
let localY=240, remoteY=240, state={x:500,y:240,vx:330,vy:150,scores:[0,0],running:false,over:false};
let canvas,ctx,statusEl,overlay,active=false,host=false,writeBusy=false;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function style(){
 if($('privateCodeStyles'))return;
 const s=document.createElement('style');s.id='privateCodeStyles';s.textContent=`
 #privateCodeOverlay{position:fixed;inset:0;z-index:40;background:radial-gradient(circle at 50% 20%,#25356a,#090d25 72%);display:grid;place-items:center;padding:16px;color:#fff;font-family:system-ui,sans-serif}
 #privateCodeOverlay[hidden]{display:none!important}#privateCodeOverlay .pc-panel{width:min(760px,96vw);background:#121b3beF;border:1px solid #687ab9;border-radius:20px;padding:20px;box-shadow:0 20px 70px #0009;text-align:center}
 #privateCodeOverlay h2{margin:0 0 8px;font-size:clamp(24px,4vw,36px)}#privateCodeOverlay p{color:#cbd5f4}#privateCodeOverlay input{font:800 24px system-ui;letter-spacing:8px;text-align:center;width:190px;padding:10px;border-radius:10px;border:1px solid #8396d0;background:#080f28;color:white}
 #privateCodeOverlay button{border:1px solid #9eb1ef;border-radius:10px;background:#344b88;color:white;font-weight:800;padding:11px 16px;margin:5px;cursor:pointer}#privateCodeOverlay button.primary{background:#ffda70;color:#251936;border-color:#fff0a8}
 #privateCodeOverlay .pc-actions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:12px 0}#privateCodeOverlay .pc-status{min-height:26px;color:#9ef4ff;font-weight:700}
 #privateCodeOverlay canvas{width:100%;max-width:660px;aspect-ratio:1000/480;background:#090f2c;border:2px solid #7185bd;border-radius:12px;display:block;margin:12px auto;touch-action:none}
 #privateCodeOverlay .pc-hidden{display:none!important}#privateCodeOverlay .pc-code{font-size:30px;font-weight:900;letter-spacing:7px;color:#ffe28b}
 `;document.head.append(s);
 overlay=document.createElement('div');overlay.id='privateCodeOverlay';overlay.hidden=true;
 overlay.innerHTML=`<section class="pc-panel"><div id="pcLobby"><h2>🔐 Private Codes</h2><p>Play a live 1-versus-1 match with a friend. Both players enter the same code.</p><div class="pc-actions"><button class="primary" id="pcCreate">Create private code</button></div><p>Or enter your friend's code:</p><input id="pcInput" inputmode="numeric" maxlength="6" placeholder="123" aria-label="Private code"><div class="pc-actions"><button class="primary" id="pcJoin">Join code</button><button id="pcBack">Back</button></div></div><div id="pcWaiting" class="pc-hidden"><h2>Waiting for opponent</h2><p>Send this code to your friend:</p><div class="pc-code" id="pcShownCode"></div><p>Keep this page open. The match starts when the second player joins.</p><button id="pcCancel">Cancel room</button></div><div id="pcMatch" class="pc-hidden"><h2 id="pcMatchTitle">Private Match</h2><p>Code: <b id="pcMatchCode"></b> · Move your paddle with your mouse, touch, or W/S.</p><canvas id="pcCanvas" width="1000" height="480"></canvas><div class="pc-status" id="pcMatchStatus">Connecting…</div><div class="pc-actions"><button id="pcLeave">Leave match</button></div></div><div class="pc-status" id="pcStatus" role="status"></div></section>`;
 document.body.append(overlay);canvas=$('pcCanvas');ctx=canvas.getContext('2d');statusEl=$('pcStatus');
 $('pcCreate').onclick=createRoom;$('pcJoin').onclick=joinRoom;$('pcBack').onclick=close;$('pcCancel').onclick=leave;$('pcLeave').onclick=leave;
 $('pcInput').addEventListener('input',e=>e.target.value=e.target.value.replace(/\D/g,'').slice(0,6));
 canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();localY=clamp((e.clientY-r.top)/r.height*480,45,435);sendPaddle()});
 document.addEventListener('keydown',e=>{if(!active)return;if(['w','W','s','S','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();localY=clamp(localY+((e.key.toLowerCase()==='s'||e.key==='ArrowDown')?24:-24),45,435);sendPaddle()}});
}
function showView(name){for(const id of ['pcLobby','pcWaiting','pcMatch'])$(id).classList.toggle('pc-hidden',id!==name)}
function message(t){statusEl.textContent=t}
function open(){style();overlay.hidden=false;showView('pcLobby');message('');}
function close(){if(active)return;overlay.hidden=true}
function code(){return String(Math.floor(100000+Math.random()*900000))}
async function createRoom(){
 message('Creating your room…');const c=code(),r=ref(db,'privateRooms/'+c);
 try{const snap=await get(r);if(snap.exists())return createRoom();roomCode=c;side=0;host=true;roomRef=r;
 await set(r,{createdAt:Date.now(),players:{one:{joined:true},two:null},paddles:[240,240],state:{x:500,y:240,vx:330,vy:150,scores:[0,0],running:false,over:false}});
 await onDisconnect(r).remove();$('pcShownCode').textContent=c;showView('pcWaiting');message('');watchRoom();
 }catch(e){message('Could not create room. Check your Firebase database rules and connection.');console.error(e)}
}
async function joinRoom(){
 const c=$('pcInput').value.trim();
 if(!/^\d{3,6}$/.test(c)){message('Enter a code with 3–6 numbers.');return}
 message('Checking private room…');
 const r=ref(db,'privateRooms/'+c);
 try{
  // Check first, so a mistyped code is never created as an empty room.
  const roomSnap=await get(r);
  if(!roomSnap.exists()){
   message('Room not found. Double-check the code your sister sees and try again.');
   return;
  }
  const room=roomSnap.val();
  if(!room.players || !room.players.one || room.players.one.joined!==true){
   message('This room is not ready. Ask the room creator to make a new code.');
   return;
  }
  // Claim only player two's slot instead of transacting over the entire room.
  const slotRef=ref(db,`privateRooms/${c}/players/two`);
  const result=await runTransaction(slotRef,current=>{
   if(current && current.joined===true)return;
   return {joined:true,joinedAt:Date.now()};
  });
  if(!result.committed){
   message('That room already has two players. Ask your sister to create a new code.');
   return;
  }
  roomCode=c;side=1;host=false;roomRef=r;
  await onDisconnect(slotRef).remove();
  showView('pcMatch');$('pcMatchCode').textContent=c;
  message('Connected! Waiting for the host to start…');
  watchRoom();
 }catch(e){
  console.error('Private code join failed:',e);
  message(e?.code==='PERMISSION_DENIED'?'Firebase denied access. Check your Realtime Database rules.':'Could not connect to Firebase. Check your internet connection and try again.');
 }
}
function watchRoom(){active=true;unsubscribe=onValue(roomRef,snap=>{if(!snap.exists()){message('The room was closed.');stopLocal();showView('pcLobby');return}const d=snap.val();if(d.players?.one?.joined&&d.players?.two?.joined){showView('pcMatch');$('pcMatchCode').textContent=roomCode;if(host&&!state.running&&!state.over){state={...d.state,running:true};update(roomRef,{state}).catch(console.error)} }
 if(d.state){state=d.state;remoteY=Number((d.paddles||[])[1-side]??240);if(!host){$('pcMatchStatus').textContent=state.over?(state.scores[side]>state.scores[1-side]?'You win!':'Opponent wins!'):'You: '+state.scores[side]+'  —  Friend: '+state.scores[1-side]}}
 if(d.paddles)localY=Number(d.paddles[side]??localY);
 });
 if(host){lastFrame=performance.now();raf=requestAnimationFrame(hostLoop)}else raf=requestAnimationFrame(drawLoop);
}
function sendPaddle(){if(!active||!roomRef)return;const path=ref(db,`privateRooms/${roomCode}/paddles/${side}`);set(path,localY).catch(()=>{});}
function hostLoop(now){if(!active||!host)return;const dt=Math.min(.04,(now-lastFrame)/1000||0);lastFrame=now;
 if(state.running&&!state.over){const p=[45,45],y=[240,240];get(ref(db,`privateRooms/${roomCode}/paddles`)).then(s=>{const v=s.val()||[];p[0]=Number(v[0]??240);p[1]=Number(v[1]??240);});
 state.x+=state.vx*dt;state.y+=state.vy*dt;if(state.y<12||state.y>468){state.vy*=-1;state.y=clamp(state.y,12,468)}
 // Paddle collisions use the latest locally cached paddle positions, refreshed by room updates.
 if(state.x<45&&state.vx<0&&Math.abs(state.y-localY)<62){state.vx=Math.abs(state.vx)*1.035;state.vy+=(state.y-localY)*2.2;state.x=45}
 if(state.x>955&&state.vx>0&&Math.abs(state.y-remoteY)<62){state.vx=-Math.abs(state.vx)*1.035;state.vy+=(state.y-remoteY)*2.2;state.x=955}
 if(state.x<0||state.x>1000){const scorer=state.x<0?1:0;state.scores[scorer]++;if(state.scores[scorer]>=5){state.over=true;state.running=false}else{state.x=500;state.y=240;state.vx=(scorer===0?1:-1)*330;state.vy=(Math.random()-.5)*260}}
 }
 if(now-lastSend>65&&!writeBusy){lastSend=now;writeBusy=true;update(roomRef,{state,paddles:host?[localY,remoteY]:[remoteY,localY]}).catch(console.error).finally(()=>writeBusy=false)}
 draw();raf=requestAnimationFrame(hostLoop);
}
function drawLoop(){if(!active||host)return;draw();raf=requestAnimationFrame(drawLoop)}
function draw(){if(!ctx)return;ctx.clearRect(0,0,1000,480);ctx.fillStyle='#0b1230';ctx.fillRect(0,0,1000,480);ctx.strokeStyle='#ffffff44';ctx.setLineDash([12,12]);ctx.beginPath();ctx.moveTo(500,0);ctx.lineTo(500,480);ctx.stroke();ctx.setLineDash([]);const leftY=host?localY:remoteY,rightY=host?remoteY:localY;ctx.fillStyle='#66f3ff';ctx.fillRect(24,leftY-48,14,96);ctx.fillStyle='#ff72ad';ctx.fillRect(962,rightY-48,14,96);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(state.x,state.y,12,0,Math.PI*2);ctx.fill();ctx.font='bold 42px system-ui';ctx.textAlign='center';ctx.fillText(state.scores?.[side]??0,420,55);ctx.fillText(state.scores?.[1-side]??0,580,55);if(!state.running&&!state.over){ctx.font='bold 22px system-ui';ctx.fillText('Waiting for both players…',500,250)}if(state.over){ctx.font='bold 34px system-ui';ctx.fillText(state.scores[side]>state.scores[1-side]?'YOU WIN!':'YOU LOSE',500,250)}}
function stopLocal(){active=false;host=false;cancelAnimationFrame(raf);unsubscribe?.();unsubscribe=null;}
async function leave(){const old=roomRef,c=roomCode;stopLocal();roomRef=null;roomCode='';side=-1;if(old){try{if(host)await remove(old);else await remove(ref(db,`privateRooms/${c}/players/two`))}catch(e){console.warn(e)}}showView('pcLobby');message('You left the private match.');}
style();
window.PrivateCodeGame={open};
window.addEventListener('beforeunload',()=>{if(active&&roomRef){remove(side===0?roomRef:ref(db,`privateRooms/${roomCode}/players/two`)).catch(()=>{})}});
