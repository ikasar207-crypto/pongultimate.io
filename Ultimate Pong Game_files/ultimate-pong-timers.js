// The HUD reads the actual match effects, so countdowns follow pauses and online play.
(() => {
  const stageEl = document.getElementById('stage');
  const style = document.createElement('style');
  style.textContent = `
    .effectDock{position:absolute;top:12%;width:clamp(100px,15%,204px);max-height:57%;overflow:auto;z-index:3;
      padding:9px;background:#11132dea;border:1px solid #a4a5ef66;border-radius:13px;box-shadow:0 5px 18px #08061c70;
      scrollbar-width:thin;scrollbar-color:#7476ac transparent;touch-action:none;color:#f6f4ff;user-select:none}
    .effectDock.left{left:1.1%;border-color:#72e5ff88}
    .effectDock.right{right:1.1%;border-color:#ff83c488}
    .effectDock.left .effectDockTitle{color:#91eaff}
    .effectDock.right .effectDockTitle{color:#ff9dd4}
    .effectDock[hidden],.reverseWarning[hidden]{display:none!important}
    .effectDockTitle{margin:0 0 7px;font-size:clamp(9px,.8vw,12px);font-weight:850;letter-spacing:.1em;text-transform:uppercase;color:#c8ceff}
    .effectCard{padding:6px 5px;margin-top:4px;border-radius:7px;background:#ffffff0c;border-left:3px solid var(--effect-color,#86e5ff)}
    .effectOwner{font-size:clamp(8px,.7vw,11px);font-weight:700;color:#c3c6e5;line-height:1.2}
    .effectLine{display:flex;align-items:baseline;justify-content:space-between;gap:4px;margin-top:2px}
    .effectName{font-size:clamp(10px,.88vw,14px);font-weight:800;line-height:1.18;overflow-wrap:anywhere}
    .effectTime{font-size:clamp(10px,.85vw,13px);font-weight:850;white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--effect-color,#86e5ff)}
    .effectTrack{height:4px;border-radius:9px;overflow:hidden;background:#ffffff20;margin-top:5px}
    .effectFill{height:100%;border-radius:9px;background:var(--effect-color,#86e5ff);transform-origin:left;transition:transform .1s linear}
    .reverseWarning{position:absolute;z-index:3;left:50%;bottom:8%;transform:translateX(-50%);pointer-events:none;
      padding:8px 16px;border-radius:10px;background:#311c24ed;border:2px solid #ffac72;box-shadow:0 0 18px #ff895d60;
      color:#ffe2c7;font-size:clamp(12px,1.3vw,20px);font-weight:900;white-space:nowrap;text-align:center}
    .reverseWarning.normal{background:#123333ed;border-color:#72e9bc;color:#adffdf;box-shadow:0 0 15px #72e9bc45}
    .effectAnnouncer{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    @media(max-width:700px){.effectDock{top:13%;width:min(31%,116px);padding:5px;max-height:50%}.effectCard{padding:4px}.reverseWarning{bottom:5%;padding:6px 9px}}
    @media(prefers-reduced-motion:reduce){.effectFill{transition:none}}
  `;
  document.head.append(style);
  const docks=['left','right'].map(side=>{
    const dock=document.createElement('aside');
    dock.className='effectDock '+side;dock.hidden=true;dock.tabIndex=0;
    dock.setAttribute('aria-label',side+' side active power-ups and remaining time');
    const title=document.createElement('div');title.className='effectDockTitle';
    const list=document.createElement('div');dock.append(title,list);stageEl.append(dock);
    let touchY=null;
    dock.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){touchY=e.clientY;dock.setPointerCapture(e.pointerId)}});
    dock.addEventListener('pointermove',e=>{if(touchY!==null&&e.pointerType==='touch'){dock.scrollTop+=touchY-e.clientY;touchY=e.clientY}});
    for(const name of ['pointerup','pointercancel'])dock.addEventListener(name,()=>{touchY=null});
    return {dock,title,list};
  });
  const warning = document.createElement('div'); warning.className = 'reverseWarning'; warning.hidden = true;
  const announce = document.createElement('div'); announce.className = 'effectAnnouncer';
  announce.setAttribute('role','status'); announce.setAttribute('aria-live','polite');
  stageEl.append(warning,announce);

  // Each duration matches the effect's actual game rule.
  const sideEffects = {seek:[10,3],shrink:[11,4],reverse:[12,3],ricochet:[13,4],charge:[14,6],
    pierce:[17,6],heavy:[18,4],curve:[19,3],rail:[21,6],open:[22,4],narrow:[23,4],guard:[24,5],
    phase:[25,6],mirror:[26,6],eclipse:[28,3]};
  const courtEffects = {gravity:[15,3],portal:[16,3],stasis:[20,.45],bumper:[27,3]};
  const cards = new Map(), effectOwners=new Map();
  let flashes = [], serial = 0, wasReversed = false, normalUntil = 0, lastUpdate = 0;
  window.PowerTimers = {record(kind,side){
    if(side===0||side===1)effectOwners.set(kind,side);
    if([6,7,29].includes(kind))flashes.push({kind,side,id:++serial,until:performance.now()+1500});
  }};

  function owner(i){return i===playerSide()?'You':opponent==='cpu'?'CPU':opponent==='local'?'Player 2':'Opponent'}
  function createCard(){
    const card=document.createElement('div');card.className='effectCard';
    const who=document.createElement('div');who.className='effectOwner';
    const line=document.createElement('div');line.className='effectLine';
    const name=document.createElement('span');name.className='effectName';
    const time=document.createElement('span');time.className='effectTime';
    const track=document.createElement('div');track.className='effectTrack';track.setAttribute('aria-hidden','true');
    const fill=document.createElement('div');fill.className='effectFill';track.append(fill);
    line.append(name,time);card.append(who,line,track);
    return {card,who,name,time,track,fill};
  }
  function update(now){
    if(now-lastUpdate<90){requestAnimationFrame(update);return}lastUpdate=now;
    const active=!['home','ready','end'].includes(phase);
    if(!active){
      warning.hidden=true;flashes=[];effectOwners.clear();wasReversed=false;normalUntil=0;announce.textContent='';
      for(const {dock,list} of docks){dock.hidden=true;list.replaceChildren()}
      cards.clear();requestAnimationFrame(update);return;
    }
    const rows=[];
    function add(id,kind,side,remaining,total,label){
      if(!kinds[kind]||!(remaining>0))return;
      rows.push({id,kind,side:side===1?1:0,who:owner(side),remaining,total,label});
    }
    const source=(kind,fallback)=>effectOwners.get(kind)??fallback;
    const mine=playerSide();
    // Put the player's effects first, especially reversed controls.
    for(const i of [mine,1-mine]){
      const group=powerFx.side[i]||{};
      if(group.reverse)add('reverse'+i,12,i,group.reverse,3);
      if(freeze[i]>0)add('freeze'+i,1,i,freeze[i],1.7);
      if(shield[i]>0)add('shield'+i,3,i,shield[i],4);
      if(wide[i]>0)add('wide'+i,4,i,wide[i],4);
      for(const [key,[kind,total]] of Object.entries(sideEffects))if(key!=='reverse'&&group[key])add(key+i,kind,i,group[key],total);
    }
    if(slow>0)add('slow',slowKind,source(slowKind,lastTouch),slow,2);
    if(darkTime>0)add('dark',9,darkSide,darkTime,2.2);
    for(const [key,[kind,total]] of Object.entries(courtEffects))if(powerFx.global[key])add(key,kind,source(kind,lastTouch),powerFx.global[key],total);
    if(ball.form==='fire'||ball.form==='soccer'){
      const kind=ball.form==='fire'?0:5;add('ball',kind,source(kind,ball.lastTouch??lastTouch),1,1,'Until hit');
    }
    for(const [i,b] of [ball,...extraBalls].entries())if(b.form==='baseball'&&b.curveTime>0)add('baseball'+i,30,source(30,b.lastTouch??lastTouch),b.curveTime,3);
    if(extraBalls.length)add('split',31,source(31,lastTouch),1,1,'Until goal');
    flashes=flashes.filter(f=>f.until>now);
    for(const f of flashes)add('flash'+f.id,f.kind,f.side,(f.until-now)/1000,1.5,'Instant');

    const live=new Set(rows.map(r=>r.id));
    for(const [id,item] of cards)if(!live.has(id)){item.card.remove();cards.delete(id)}
    const counts=[0,0];
    rows.forEach(r=>{
      const list=docks[r.side].list,index=counts[r.side]++;
      let item=cards.get(r.id);
      if(!item){item=createCard();cards.set(r.id,item)}
      if(list.children[index]!==item.card)list.insertBefore(item.card,list.children[index]||null);
      item.card.style.setProperty('--effect-color',kinds[r.kind].col);
      item.who.textContent=r.who;item.name.textContent=kinds[r.kind].name;
      item.time.textContent=r.label||Math.max(0.1,Math.ceil(r.remaining*10)/10).toFixed(1)+'s';
      item.track.hidden=!!r.label;
      item.fill.style.transform='scaleX('+Math.min(1,r.remaining/r.total)+')';
    });
    docks.forEach(({dock,title},i)=>{
      dock.hidden=counts[i]===0;title.textContent=owner(i)+' · Active power-ups';
    });
    const reversed=Number(powerFx.side[mine]?.reverse)||0;
    if(reversed>0){
      if(!wasReversed)announce.textContent='Your controls are reversed.';
      wasReversed=true;normalUntil=0;warning.hidden=false;warning.classList.remove('normal');
      warning.textContent='⇄ Controls reversed · '+(Math.ceil(reversed*10)/10).toFixed(1)+'s';
    }else{
      if(wasReversed){wasReversed=false;normalUntil=now+1800;announce.textContent='Your controls are normal again.'}
      warning.hidden=now>=normalUntil;
      if(!warning.hidden){warning.classList.add('normal');warning.textContent='✓ Controls normal'}
    }
    requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
})();
