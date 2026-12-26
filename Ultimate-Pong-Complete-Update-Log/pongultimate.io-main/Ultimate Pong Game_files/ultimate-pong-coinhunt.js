(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const page = $('coinHuntPage'), canvas = $('huntCanvas');
  if (!page || !canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 1000, H = 480;
  const player = { x: 500, y: 240, tx: 500, ty: 240, r: 13 };
  const keys = new Set();
  let active = false, paused = false, remaining = 60, earned = 0, last = 0, raf = 0;
  let coins = [], particles = [], mapPulse = 0;
  const landmarks = [
    {x:150,y:115,n:'Fountain',c:'#66d9e8'}, {x:500,y:95,n:'Flower Grove',c:'#e99bda'},
    {x:845,y:135,n:'Treasure Cove',c:'#f4c85d'}, {x:190,y:365,n:'Mushroom Patch',c:'#e88c75'},
    {x:770,y:365,n:'Crystal Pond',c:'#7ad9d2'}
  ];
  const rand = (a,b) => a + Math.random()*(b-a);
  function spawnCoin(){
    const roll=Math.random();
    return {x:rand(42,958),y:rand(45,435),r:roll>.94?14:roll>.76?11:8,value:roll>.94?5:roll>.76?3:1,type:roll>.94?'treasure':roll>.76?'star':'coin',phase:rand(0,6.28)};
  }
  function reset(){ coins=Array.from({length:34},spawnCoin);particles=[];earned=0;remaining=60;player.x=player.tx=500;player.y=player.ty=240;updateStats(); }
  function updateStats(){ $('huntTime').textContent=Math.ceil(remaining)+'s';$('huntEarned').textContent=earned; }
  function open(){
    if(active) return;
    page.hidden=false; $('stage').classList.add('coinHuntOpen'); $('landing').hidden=true; $('selectPanel').hidden=true;
    reset();active=false;paused=false;showOverlay('Coin Garden','Explore the garden and collect the glowing coins. Gold = 1, stars = 3, treasure = 5. The mini-map in the corner shows your location.');
    $('huntPause').hidden=true;draw();
  }
  function showOverlay(title,hint){$('huntTitle').textContent=title;$('huntHint').textContent=hint;$('huntOverlay').hidden=false;}
  function close(){active=false;paused=false;cancelAnimationFrame(raf);page.hidden=true;$('stage').classList.remove('coinHuntOpen');keys.clear();}
  function start(){if(remaining<=0)reset();active=true;paused=false;$('huntOverlay').hidden=true;$('huntPause').hidden=false;$('huntPause').textContent='Pause';last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);}
  function finish(){active=false;remaining=0;updateStats();$('huntPause').hidden=true;showOverlay('Time is up!','You collected '+earned+' coins this run. Your coins have been added to your wallet.');}
  function togglePause(){if(!active&&!paused)return;if(active){active=false;paused=true;cancelAnimationFrame(raf);$('huntPause').textContent='Resume';showOverlay('Paused','Take a break. Resume when you are ready.');}else{paused=false;start();}}
  function collect(){for(let i=coins.length-1;i>=0;i--){let q=coins[i];if(Math.hypot(player.x-q.x,player.y-q.y)<player.r+q.r+3){earned+=q.value;if(typeof window.earnCoin==='function')window.earnCoin(q.x,q.y,q.value,false);else if(typeof earnCoin==='function')earnCoin(q.x,q.y,q.value,false);particles.push({x:q.x,y:q.y,t:0,v:q.value});coins.splice(i,1);coins.push(spawnCoin());updateStats();}}}
  function rounded(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
  function drawCoin(q,t){let bob=Math.sin(t*3+q.phase)*2;ctx.save();ctx.translate(q.x,q.y+bob);if(q.type==='treasure'){ctx.fillStyle='#9d5d2a';rounded(-12,-9,24,18,4);ctx.fill();ctx.fillStyle='#ffd66c';ctx.fillRect(-12,-3,24,5);ctx.fillStyle='#fff1a1';ctx.fillRect(-3,-5,6,9);}else{ctx.beginPath();ctx.arc(0,0,q.r,0,Math.PI*2);ctx.fillStyle=q.type==='star'?'#fff0a0':'#ffc83d';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff5b4';ctx.stroke();if(q.type==='star'){ctx.fillStyle='#a56a20';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('★',0,1)}else{ctx.fillStyle='#a66b18';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('1',0,1)}}ctx.restore();}
  function drawMap(){const x=816,y=15,w=168,h=100;ctx.save();ctx.fillStyle='#101b2bdc';ctx.strokeStyle='#d5e6c888';ctx.lineWidth=2;rounded(x,y,w,h,10);ctx.fill();ctx.stroke();ctx.save();ctx.beginPath();ctx.roundRect(x+5,y+5,w-10,h-10,7);ctx.clip();ctx.fillStyle='#315d4c';ctx.fillRect(x+5,y+5,w-10,h-10);ctx.strokeStyle='#9bd6a0';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+18,y+78);ctx.bezierCurveTo(x+58,y+20,x+108,y+90,x+150,y+24);ctx.stroke();for(const l of landmarks){ctx.fillStyle=l.c;ctx.beginPath();ctx.arc(x+l.x/W*(w-12)+6,y+l.y/H*(h-12)+6,3.5,0,Math.PI*2);ctx.fill()}ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+player.x/W*(w-12)+6,y+player.y/H*(h-12)+6,4.5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();ctx.fillStyle='#fff';ctx.font='bold 9px sans-serif';ctx.fillText('GARDEN MAP',x+8,y+11);ctx.restore();}
  function draw(t=0){ctx.clearRect(0,0,W,H);let bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#356b58');bg.addColorStop(1,'#193e3b');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    // Garden paths and clear collection lanes
    ctx.strokeStyle='#b4a36a';ctx.lineWidth=42;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-20,245);ctx.bezierCurveTo(180,160,270,330,470,235);ctx.bezierCurveTo(670,140,780,310,1020,190);ctx.stroke();ctx.strokeStyle='#e2d49a';ctx.lineWidth=3;ctx.setLineDash([10,13]);ctx.stroke();ctx.setLineDash([]);
    for(let i=0;i<90;i++){let x=(i*137)%1000,y=(i*83)%480;ctx.fillStyle=i%3?'#78ad65':'#9bc878';ctx.globalAlpha=.25;ctx.beginPath();ctx.arc(x,y,2+(i%3),0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
    landmarks.forEach(l=>{ctx.fillStyle='#163d39aa';ctx.beginPath();ctx.arc(l.x,l.y,39,0,Math.PI*2);ctx.fill();ctx.fillStyle=l.c;ctx.beginPath();ctx.arc(l.x,l.y,27,0,Math.PI*2);ctx.fill();ctx.fillStyle='#173c37';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(l.n,l.x,l.y+49)});
    coins.forEach(q=>drawCoin(q,t/1000));
    particles.forEach(p=>{ctx.globalAlpha=Math.max(0,1-p.t/.65);ctx.fillStyle='#fff2a0';ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.fillText('+'+p.v,p.x,p.y-p.t*45);ctx.globalAlpha=1});
    // player avatar
    ctx.save();ctx.shadowColor='#8ff8ff';ctx.shadowBlur=18;ctx.fillStyle='#68efff';ctx.beginPath();ctx.arc(player.x,player.y,player.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#efffff';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#143d50';ctx.beginPath();ctx.arc(player.x-4,player.y-2,2,0,Math.PI*2);ctx.arc(player.x+4,player.y-2,2,0,Math.PI*2);ctx.fill();ctx.restore();drawMap();
  }
  function loop(now){if(!active)return;let dt=Math.min(.04,(now-last)/1000||0);last=now;remaining=Math.max(0,remaining-dt);let speed=260*dt;if(keys.has('ArrowLeft')||keys.has('a'))player.tx-=speed;if(keys.has('ArrowRight')||keys.has('d'))player.tx+=speed;if(keys.has('ArrowUp')||keys.has('w'))player.ty-=speed;if(keys.has('ArrowDown')||keys.has('s'))player.ty+=speed;player.tx=Math.max(18,Math.min(W-18,player.tx));player.ty=Math.max(18,Math.min(H-18,player.ty));player.x+=(player.tx-player.x)*Math.min(1,dt*12);player.y+=(player.ty-player.y)*Math.min(1,dt*12);collect();particles.forEach(p=>p.t+=dt);particles=particles.filter(p=>p.t<.65);updateStats();draw(now);if(remaining<=0){finish();draw(now);return}raf=requestAnimationFrame(loop);}
  function move(e){const r=canvas.getBoundingClientRect();player.tx=Math.max(0,Math.min(W,(e.clientX-r.left)/r.width*W));player.ty=Math.max(0,Math.min(H,(e.clientY-r.top)/r.height*H));}
  canvas.addEventListener('pointermove',e=>{if(active)move(e)});canvas.addEventListener('pointerdown',e=>{if(active){canvas.setPointerCapture?.(e.pointerId);move(e)}});
  window.addEventListener('keydown',e=>{if(page.hidden)return;let k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){e.preventDefault();keys.add(k)}if(k==='escape'){e.preventDefault();close();$('landing').hidden=false}});
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  $('coinHuntCard').addEventListener('click',open);$('coinHuntHome').addEventListener('click',()=>{close();$('landing').hidden=false});$('huntStart').addEventListener('click',start);$('huntPause').addEventListener('click',togglePause);
  window.PongCoinHunt={close,open};
})();
