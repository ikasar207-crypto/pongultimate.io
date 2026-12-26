// Friends and private matches. The server owns match physics and account data.
window.PongOnline=(()=>{
  const online=location.protocol==='http:'||location.protocol==='https:';
  const $id=id=>document.getElementById(id);
  const root=$id('stage');
  const style=document.createElement('style');
  style.textContent=
    '.stage:has(.socialOverlay:not([hidden])){touch-action:auto}'+
    '.socialOverlay{z-index:15;padding:12px;touch-action:auto;user-select:text}'+
    '.socialOverlay[hidden]{display:none!important}'+
    '.socialOverlay .socialBox{width:min(520px,96%);max-height:95%;overflow:auto;text-align:left;padding:20px;display:block;transform:none;position:relative;left:auto;top:auto}'+
    '.socialBox h2{margin:0 0 6px}.socialBox h3{margin:18px 0 8px;font-size:16px;color:#ffe18c}'+
    '.socialBox p,.socialBox small{color:#ccd4ee;line-height:1.4}.socialBox form,.socialBox label{display:grid;gap:6px}'+
    '.socialBox form{gap:10px}.socialBox input,.socialBox select{width:100%;min-width:0;border:1px solid #6676a0;border-radius:8px;padding:9px;background:#111a38;color:white;font:inherit}'+
    '.socialBox button{background:#364675;border:1px solid #7484bd;border-radius:9px;padding:7px 11px;font-size:13px;font-weight:750}'+
    '.socialBox button:hover{filter:brightness(1.2)}.socialBox button.primary{background:#ffd461;color:#251839;border-color:#ffe9a4}'+
    '.socialBox .socialRow{display:flex;gap:7px;align-items:center;flex-wrap:wrap}.socialBox .socialRow>span:first-child{flex:1;min-width:90px;overflow-wrap:anywhere}'+
    '.socialBox .socialLine{padding:8px 0;border-bottom:1px solid #ffffff19}.socialBox .socialHead{display:flex;justify-content:space-between;align-items:center;gap:12px}'+
    '.socialBox .socialStatus{min-height:20px;color:#a1f5ff;font-size:13px;overflow-wrap:anywhere}'+
    '.socialBox .socialEmpty{font-size:13px;color:#aab6d5}.socialBox .socialActions{display:flex;gap:8px;flex-wrap:wrap}'+
    '.socialBox .socialActions button{flex:1}.socialBox .shareUrl{font-size:12px}'+
    '.inviteToast{position:absolute;z-index:13;right:3%;top:9%;max-width:min(330px,90%);padding:12px;border:1px solid #b69cf5;border-radius:12px;background:#20294c;box-shadow:0 8px 22px #05091c99;display:flex;gap:7px;align-items:center;flex-wrap:wrap}'+
    '.inviteToast[hidden]{display:none!important}.inviteToast span{flex-basis:100%;font-size:14px}.inviteToast button{background:#435788;border:1px solid #8194c4;border-radius:8px;padding:6px 10px}'+
    '#friendsNav .friendBadge{display:inline-grid;place-items:center;min-width:16px;height:16px;border-radius:12px;background:#ff627e;color:#201331;font-size:10px}';
  document.head.append(style);
  const overlay=document.createElement('div');
  overlay.className='modal socialOverlay';overlay.hidden=true;
  overlay.innerHTML=
    '<section class="dialog socialBox" role="dialog" aria-modal="true" aria-labelledby="socialTitle">'+
    '<div class="socialHead"><h2 id="socialTitle">Friends &amp; profile</h2><button type="button" class="socialClose" aria-label="Close friends">✕</button></div>'+
    '<div class="socialStatus" role="status" aria-live="polite"></div>'+
    '<div class="authArea"><p>Create a username to add friends and play private matches. Use a unique password on a trusted network.</p>'+
    '<form class="authForm"><label>Username<input name="username" minlength="3" maxlength="20" pattern="[A-Za-z0-9_]{3,20}" autocomplete="username" required></label>'+
    '<label>Password<input name="password" type="password" minlength="8" maxlength="128" autocomplete="current-password" required></label>'+
    '<div class="socialActions"><button class="primary authSubmit" type="submit">Sign in</button><button class="authSwitch" type="button">Create account</button></div></form></div>'+
    '<div class="accountArea" hidden><div class="socialHead"><strong class="signedName"></strong><button class="signOut">Sign out</button></div>'+
    '<h3>Find a friend</h3><form class="searchForm"><label>Search username<input name="query" minlength="2" maxlength="20" placeholder="Enter a username" required></label><button type="submit">Search</button></form>'+
    '<div class="searchResults"></div><h3>Friend requests</h3><div class="requestList"></div>'+
    '<h3>Private match invites</h3><div class="inviteList"></div><h3>Friends</h3><div class="friendList"></div>'+
    '<h3>Share the game</h3><p>Friends on the same network can open one of these addresses.</p><div class="shareList"></div></div></section>';
  root.append(overlay);
  const toast=document.createElement('div');toast.className='inviteToast';toast.hidden=true;toast.setAttribute('role','status');root.append(toast);
  const q=s=>overlay.querySelector(s),status=q('.socialStatus');
  const nav=document.createElement('button');nav.id='friendsNav';nav.className='pill';nav.title='Friends and private matches';
  $id('guest').before(nav);
  let me=null,social=null,register=false,searchText='',searchResults=[],lastSocial='',pollBusy=false;
  let room=null,remoteSide=0,remoteState=null,boostSeq=0,eventSeq=0,syncBusy=false,syncTimer=null,ignoredRoom=null,failSince=0;
  let openFocus=null;
  const setStatus=t=>{status.textContent=t||''};
  function button(label,action,primary=false){
    let b=document.createElement('button');b.type='button';b.textContent=label;
    if(primary)b.className='primary';
    b.onclick=async()=>{try{await action()}catch(e){setStatus(e.message)}};return b;
  }
  function row(parent,label,actions=[]){
    let r=document.createElement('div');r.className='socialRow socialLine';
    let name=document.createElement('span');name.textContent=label;r.append(name,...actions);parent.append(r);
  }
  function empty(parent,label){let p=document.createElement('p');p.className='socialEmpty';p.textContent=label;parent.append(p)}
  function navUpdate(){
    nav.replaceChildren(document.createTextNode('👥 Friends'));
    let n=(social?.incoming.length||0)+(social?.invites.length||0);
    if(n){let badge=document.createElement('span');badge.className='friendBadge';badge.textContent=n;nav.append(badge)}
    $id('guest').textContent=me?'♙ '+me.username:'♙ Profile';
  }
  async function api(path,data){
    if(!online)throw Error('Open the local web address in Edge to use friends.');
    let r=await fetch('/api/'+path,data===undefined?{cache:'no-store'}:{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store',keepalive:path==='match/leave'
    });
    let result=await r.json();
    if(!r.ok){let error=Error(result.error||'Request failed.');error.status=r.status;throw error}
    return result;
  }
  function show(){
    openFocus=document.activeElement;overlay.hidden=false;updateToast();setStatus('');authView();q('.socialClose').focus();
    if(online){if(me)refresh().catch(e=>setStatus(e.message));loadShare()}
    else setStatus('Friends require the local web address: http://ultimate-pong-game.localhost:28766/');
  }
  function close(){overlay.hidden=true;updateToast();openFocus?.focus?.()}
  function authView(){
    q('.authArea').hidden=!!me;q('.accountArea').hidden=!me;
    q('.authSubmit').textContent=register?'Create account':'Sign in';
    q('.authSwitch').textContent=register?'Use existing account':'Create account';
    q('.authForm [name=password]').autocomplete=register?'new-password':'current-password';
    if(me)q('.signedName').textContent='Signed in as '+me.username;
    navUpdate();
  }
  async function refresh(){
    if(!me||pollBusy)return;pollBusy=true;
    try{
      let data=await api('social');social=data;navUpdate();updateToast();
      let signature=JSON.stringify([data.friends,data.incoming,data.invites,data.outgoing]);
      if(signature!==lastSocial){lastSocial=signature;renderLists()}
      if(data.room&&data.room!==room&&data.room!==ignoredRoom)join(data.room);
      if(!data.room)ignoredRoom=null;
    }catch(e){
      if(e.status===401){me=social=null;lastSocial='';authView();updateToast();setStatus('Please sign in again.')}
      throw e;
    }finally{pollBusy=false}
  }
  async function action(path,data,message){
    await api(path,data);setStatus(message);await refresh();
  }
  function updateToast(){
    toast.replaceChildren();let invite=social?.invites[0];
    toast.hidden=!invite||!overlay.hidden||!!room;
    if(toast.hidden)return;
    let label=document.createElement('span');label.textContent=invite.from.username+' invited you to a private match.';
    toast.append(label,button('Accept match',()=>action('invite/respond',{id:invite.id,accept:true},'Joining match…')),
      button('Decline',()=>action('invite/respond',{id:invite.id,accept:false},'Invite declined.')));
  }
  function renderLists(){
    if(!social)return;
    let requests=q('.requestList'),invites=q('.inviteList'),friends=q('.friendList');
    requests.replaceChildren();invites.replaceChildren();friends.replaceChildren();
    for(let u of social.incoming)row(requests,u.username,[
      button('Accept',()=>action('friend/respond',{id:u.id,accept:true},'Friend added.'),true),
      button('Decline',()=>action('friend/respond',{id:u.id,accept:false},'Request declined.'))
    ]);
    if(!social.incoming.length)empty(requests,'No pending friend requests.');
    for(let i of social.invites)row(invites,i.from.username+' invited you',[
      button('Accept match',async()=>{await action('invite/respond',{id:i.id,accept:true},'Joining match…');close()},true),
      button('Decline',()=>action('invite/respond',{id:i.id,accept:false},'Invite declined.'))
    ]);
    if(!social.invites.length)empty(invites,'No private match invitations.');
    for(let u of social.friends){
      let pending=social.outgoing.some(i=>i.to.id===u.id);
      row(friends,u.username,[button(pending?'Invite again':'Invite to match',
        ()=>action('invite',{id:u.id},'Private match invitation sent.'),true)]);
    }
    if(!social.friends.length)empty(friends,'Search for a username to add your first friend.');
  }
  function renderSearch(){
    let list=q('.searchResults');list.replaceChildren();
    for(let u of searchResults){
      let actions=[];
      if(u.relation==='none')actions=[button('Add friend',async()=>{
        await action('friend/request',{id:u.id},'Friend request sent.');await search(searchText);
      },true)];
      else {let label={friend:'Friends',sent:'Request sent',received:'Request received'}[u.relation]||'';let t=document.createElement('small');t.textContent=label;actions=[t]}
      row(list,u.username,actions);
    }
    if(searchText&&!searchResults.length)empty(list,'No matching usernames.');
  }
  async function search(text){
    searchText=text;searchResults=(await api('search?q='+encodeURIComponent(text))).users;renderSearch();
  }
  async function loadShare(){
    let list=q('.shareList');list.replaceChildren();
    try{
      let info=await api('info'),urls=[...new Set([...(location.hostname==='127.0.0.1'||location.hostname==='localhost'||location.hostname.endsWith('.localhost')?[]:[location.origin+'/ultimate-pong-game/']),...info.urls])];
      if(!urls.length){empty(list,'No LAN address was found.');return}
      for(let url of urls){
        let line=document.createElement('div');line.className='socialRow socialLine';
        let input=document.createElement('input');input.className='shareUrl';input.readOnly=true;input.value=url;input.setAttribute('aria-label','Game address');
        input.style.flex='1';input.style.width='180px';
        line.append(input,button('Copy',async()=>{try{await navigator.clipboard.writeText(url);setStatus('Address copied.')}catch{input.focus();input.select();setStatus('Address selected. Press Ctrl+C to copy.')}}));
        list.append(line);
      }
    }catch(e){empty(list,e.message)}
  }
  q('.authSwitch').onclick=()=>{register=!register;setStatus('');authView()};
  q('.authForm').onsubmit=async e=>{
    e.preventDefault();let form=e.currentTarget,submit=q('.authSubmit');submit.disabled=true;
    try{
      let data=new FormData(form),r=await api(register?'register':'login',{username:data.get('username'),password:data.get('password')});
      me=r.user;form.reset();register=false;lastSocial='';authView();setStatus('Signed in.');await refresh();await loadShare();
    }catch(err){setStatus(err.message)}finally{submit.disabled=false}
  };
  q('.searchForm').onsubmit=async e=>{
    e.preventDefault();try{let text=new FormData(e.currentTarget).get('query').trim();if(text.length<2)throw Error('Enter at least two characters.');await search(text);setStatus('')}catch(err){setStatus(err.message)}
  };
  q('.signOut').onclick=async()=>{
    try{if(room)await leave();await api('logout',{});me=social=null;lastSocial='';searchResults=[];searchText='';q('.searchResults').replaceChildren();authView();setStatus('Signed out.')}catch(e){setStatus(e.message)}
  };
  q('.socialClose').onclick=close;
  overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
  document.addEventListener('keydown',e=>{
    if(overlay.hidden)return;
    e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close()}
  },true);
  nav.onclick=show;$id('guest').onclick=show;$id('friendsCard').onclick=show;
  function join(id){
    if(room===id)return;
    room=id;remoteState=null;eventSeq=0;boostSeq=0;failSince=0;
    close();if(!$id('modal').hidden)closeDialog();
    enterGame('classic','remote');stage.classList.remove('ready');hideMenu();
    phase='countdown';paused=false;items=[];target=mid;pointerActive=false;
    root.classList.add('remoteMatch');syncControls();
    if(syncTimer)clearInterval(syncTimer);
    syncTimer=setInterval(sync,70);sync();
  }
  async function sync(){
    if(!room||syncBusy)return;
    let current=room;syncBusy=true;
    try{
      let state=await api('match/sync',{target,boostSeq,after:eventSeq,skin:ballSkin});
      if(room!==current)return;
      failSince=0;remoteSide=state.side;apply(state);
    }catch(e){
      if(room!==current)return;
      if(!failSince)failSince=Date.now();
      if(Date.now()-failSince>8000){await leave();goHome();openDialog('Connection lost','The private match connection was lost. Check your network and try again.')}
    }finally{syncBusy=false}
  }
  function apply(state){
    let changed=!remoteState||phase!==state.phase;
    remoteState=state;phase=state.phase;phaseTime=state.time;
    scores=[...state.scores];goalSide=state.goalSide;winner=state.winner;goalCenters=[...state.goalCenters];
    powerFx=state.fx;items=state.items;shield=[...state.shield];freeze=[...state.freeze];wide=[...state.wide];stripe=[...state.stripe];
    slow=state.slow;slowKind=state.slowKind??2;darkTime=state.darkTime;darkSide=state.darkSide;
    if(changed){ball={...state.ball};paddles=[...state.paddles];trail=[]}
    if(changed||extraBalls.length!==(state.extraBalls||[]).length)extraBalls=(state.extraBalls||[]).map(b=>({...b}));
    if(phase==='end'&&changed){
      showMenu(winner===remoteSide?'You win!':'Opponent wins','Back home',state.forfeit?'The other player left the match.':'Private match complete.');
    }
    for(let e of state.events){
      if(e.seq<=eventSeq)continue;
      if(e.type==='goal'){SFX.play(e.side===remoteSide?'goal_for':'goal_against');addBurst(goalSide===0?0:W,state.ball.y,cyan,true)}
      else if(e.type==='powerup'){
        let kind=kinds[e.kind];if(kind){
          window.PowerTimers?.record(e.kind,e.side);
          SFX.play('pickup');notify(kind.name);addBurst(e.x,e.y,kind.col);
          if(e.kind===6&&e.side===remoteSide)earnCoin(e.x,e.y,3);
        }
      }
      else if(e.type==='match_end')SFX.play(e.side===remoteSide?'match_win':'match_loss');
      else if(e.type==='match_loss')SFX.play(e.side===remoteSide?'match_loss':'match_win');
      else SFX.play(e.type,e.side===0?-.8:e.side===1?.8:0);
    }
    eventSeq=state.seq;
  }
  function stepOnline(dt){
    if(!remoteState)return;
    let dir=(keys.has('s')||keys.has('ArrowDown')?1:0)-(keys.has('w')||keys.has('ArrowUp')?1:0);
    if(dir){pointerActive=false;target=clamp(target+dir*900*dt,PH/2,H-PH/2)}
    let f=Math.min(1,dt*24),s=remoteState;
    for(let i=0;i<2;i++)paddles[i]+=(s.paddles[i]-paddles[i])*f;
    if(phase==='play'){
      ball.x+=(s.ball.x-ball.x)*f;ball.y+=(s.ball.y-ball.y)*f;
      ball.vx=s.ball.vx;ball.vy=s.ball.vy;ball.color=s.ball.color;ball.skin=s.ball.skin;ball.form=s.ball.form;ball.small=s.ball.small;ball.curveTime=s.ball.curveTime;ball.curveDir=s.ball.curveDir;
        for(let i=0;i<extraBalls.length;i++){
          const b=extraBalls[i],t=s.extraBalls[i];if(!t)continue;
          b.x+=(t.x-b.x)*f;b.y+=(t.y-b.y)*f;
          for(const key of ['vx','vy','color','skin','form','small','curveTime','curveDir'])b[key]=t[key];
        }
      if(Math.floor(clock*45)!==Math.floor((clock-dt)*45)){trail.unshift({x:ball.x,y:ball.y});if(trail.length>10)trail.pop()}
    }
  }
  async function leave(){
    if(!room)return;
    ignoredRoom=room;room=null;remoteState=null;eventSeq=0;
    clearInterval(syncTimer);syncTimer=null;root.classList.remove('remoteMatch');
    try{await api('match/leave',{})}catch{}
  }
  navUpdate();authView();
  if(online){
    api('session').then(r=>{me=r.user;authView();if(me)return refresh()}).catch(()=>{});
    setInterval(()=>{if(me)refresh().catch(()=>{})},2000);
  }
  return {isOpen:()=>!overlay.hidden,get side(){return remoteSide},step:stepOnline,leave,
    boost:()=>{if(room&&phase==='play')boostSeq++},show};
})();
