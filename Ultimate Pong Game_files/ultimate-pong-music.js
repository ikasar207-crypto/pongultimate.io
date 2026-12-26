// Background music uses a supplied audio file. No music is synthesized here.
(() => {
  const audio=new Audio();audio.loop=true;audio.preload='metadata';
  let enabled=true,volume=.25,localTrack=null,sharedUrl=null,objectUrl=null,controls=null,revision=0,status='';
  try{
    const prefs=JSON.parse(localStorage.getItem('ultimate-pong-music-settings')||'{}');
    enabled=prefs.enabled!==false;
    if(Number.isFinite(prefs.volume))volume=Math.max(0,Math.min(1,prefs.volume));
  }catch{}
  audio.volume=volume;
  function savePrefs(){
    try{localStorage.setItem('ultimate-pong-music-settings',JSON.stringify({enabled,volume}))}catch{}
  }
  const dbReady=new Promise(resolve=>{
    try{
      const req=indexedDB.open('ultimate-pong-music',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('tracks');
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve(null);
    }catch{resolve(null)}
  });
  async function readTrack(){
    const db=await dbReady;if(!db)return null;
    return new Promise(resolve=>{
      try{const req=db.transaction('tracks','readonly').objectStore('tracks').get('background');
        req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>resolve(null)}catch{resolve(null)}
    });
  }
  async function writeTrack(file){
    const db=await dbReady;if(!db)return false;
    return new Promise(resolve=>{
      try{const tx=db.transaction('tracks','readwrite'),store=tx.objectStore('tracks');
        file?store.put(file,'background'):store.delete('background');
        tx.oncomplete=()=>resolve(true);tx.onerror=()=>resolve(false);tx.onabort=()=>resolve(false);
      }catch{resolve(false)}
    });
  }
  function render(){
    if(!controls)return;
    controls.querySelector('.musicTrackName').textContent=localTrack?localTrack.name||'Personal audio track':
      sharedUrl?'Game background track':'No background track installed';
    const play=controls.querySelector('.musicPlay');
    play.disabled=!localTrack&&!sharedUrl;
    play.textContent=enabled&&!audio.paused?'Pause music':'Play music';
    controls.querySelector('.musicRemove').disabled=!localTrack;
    controls.querySelector('.musicStatus').textContent=status;
  }
  async function play(){
    if(!enabled||!audio.getAttribute('src')||document.hidden||!audio.paused)return;
    try{await audio.play();status='';render()}
    catch{status='Press Play music to start audio.';render()}
  }
  function setSource(){
    audio.pause();audio.removeAttribute('src');
    if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=null}
    if(localTrack){objectUrl=URL.createObjectURL(localTrack);audio.src=objectUrl}
    else if(sharedUrl)audio.src=sharedUrl;
    else audio.load();
    render();if(enabled)void play();
  }
  audio.addEventListener('play',render);
  audio.addEventListener('pause',render);
  audio.addEventListener('error',()=>{status='This audio file could not be played.';render()});
  // Browsers normally require a click or key press before playing audio.
  document.addEventListener('pointerdown',event=>{if(enabled&&!event.target.closest?.('.musicPlay'))void play()},{capture:true});
  document.addEventListener('keydown',event=>{if(enabled&&!event.target.closest?.('.musicPlay'))void play()},{capture:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();else if(enabled)void play()});
  (async()=>{
    const initial=revision;
    const stored=await readTrack();
    if(initial!==revision)return;
    localTrack=stored;
    if(location.protocol==='http:'||location.protocol==='https:'){
      try{const response=await fetch('/music-info');
        if(response.ok){const info=await response.json();sharedUrl=info.url||null}}catch{}
    }
    if(initial===revision)setSource();
  })();
  function createControls(){
    const panel=document.createElement('section');panel.className='backgroundMusicTools';
    panel.innerHTML='<strong>Background music</strong><div class="musicTrackName"></div>'+
      '<label>Music volume <input class="musicVolume" type="range" min="0" max="100"></label>'+
      '<div class="soundRow"><button type="button" class="musicPlay">Play music</button>'+
      '<button type="button" class="musicRemove">Remove personal track</button></div>'+
      '<label>Choose your audio file <input class="musicFile" type="file" accept="audio/*,.mp3,.ogg,.wav,.m4a,.flac"></label>'+
      '<small>Personal tracks are saved in this browser.</small><div class="musicStatus" role="status"></div>';
    controls=panel;
    const volumeInput=panel.querySelector('.musicVolume');volumeInput.value=Math.round(volume*100);
    volumeInput.oninput=()=>{volume=Number(volumeInput.value)/100;audio.volume=volume;savePrefs()};
    panel.querySelector('.musicPlay').onclick=()=>{
      if(!audio.paused){enabled=false;audio.pause();status='Music paused.'}
      else{enabled=true;status='';void play()}
      savePrefs();render();
    };
    panel.querySelector('.musicFile').onchange=async event=>{
      const file=event.target.files?.[0];event.target.value='';if(!file)return;
      if(!file.type.startsWith('audio/')&&!/\.(mp3|ogg|wav|m4a|flac)$/i.test(file.name)){
        status='Choose an audio file.';render();return;
      }
      revision++;localTrack=file;enabled=true;status='';savePrefs();setSource();
      if(!await writeTrack(file)){status='Playing for this session. Browser storage is unavailable.';render()}
    };
    panel.querySelector('.musicRemove').onclick=async()=>{
      revision++;localTrack=null;status='';setSource();
      if(!await writeTrack(null)){status='Could not remove the saved track from browser storage.';render()}
    };
    render();return panel;
  }
  // Original upbeat, feel-good instrumental loop for playing Pong.
  // It is generated locally with Web Audio; no external song or genre imitation.
  let musicContext=null,musicMaster=null,musicTimer=null,musicOn=false,musicBar=0;
  const tempo=104,beat=60/tempo;
  const progressions=[
    {chord:[261.63,329.63,392.00],bass:130.81,melody:[523.25,587.33,659.25,587.33,493.88,523.25,587.33,659.25]},
    {chord:[196.00,246.94,293.66],bass:98.00,melody:[493.88,587.33,659.25,587.33,440.00,493.88,587.33,659.25]},
    {chord:[220.00,261.63,329.63],bass:110.00,melody:[523.25,659.25,783.99,659.25,587.33,523.25,493.88,523.25]},
    {chord:[174.61,220.00,261.63],bass:87.31,melody:[440.00,523.25,587.33,659.25,587.33,523.25,493.88,440.00]}
  ];
  function tone(freq,when,duration,level,type='triangle',endFreq=null){
    const osc=musicContext.createOscillator(),gain=musicContext.createGain();
    osc.type=type;osc.frequency.setValueAtTime(freq,when);
    if(endFreq)osc.frequency.exponentialRampToValueAtTime(endFreq,when+duration);
    gain.gain.setValueAtTime(.0001,when);gain.gain.exponentialRampToValueAtTime(level,when+.018);
    gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
    osc.connect(gain);gain.connect(musicMaster);osc.start(when);osc.stop(when+duration+.03);
  }
  function noiseHit(when,duration,level,highpass){
    const length=Math.ceil(musicContext.sampleRate*duration),buffer=musicContext.createBuffer(1,length,musicContext.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length);
    const src=musicContext.createBufferSource(),filter=musicContext.createBiquadFilter(),gain=musicContext.createGain();
    src.buffer=buffer;filter.type='highpass';filter.frequency.value=highpass;
    gain.gain.setValueAtTime(level,when);gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
    src.connect(filter);filter.connect(gain);gain.connect(musicMaster);src.start(when);src.stop(when+duration);
  }
  function scheduleMusicBar(){
    if(!musicOn||!musicContext)return;
    const now=musicContext.currentTime+.04,bar=progressions[musicBar++%progressions.length];
    // Warm, bright chord stabs and a gentle repeating bass groove.
    for(let beatIndex=0;beatIndex<4;beatIndex++){
      const t=now+beatIndex*beat;
      bar.chord.forEach((f,i)=>tone(f,t,.34,.025,'sine'));
      tone(bar.bass*(beatIndex%2?1.5:1),t,.28,.085,'triangle');
      // Light kick on the first and third beats, soft snare on the others.
      if(beatIndex===0||beatIndex===2)tone(105,t,.16,.10,'sine',48);
      else noiseHit(t,.10,.025,1400);
      noiseHit(t+beat/2,.035,.008,6500);
    }
    // A catchy, simple melodic hook that changes with each chord.
    bar.melody.forEach((f,i)=>{
      const t=now+i*(beat/2)+.02;
      tone(f,t,.22,i%4===0?.052:.034,'triangle');
    });
    musicTimer=setTimeout(scheduleMusicBar,beat*4*1000);
  }
  async function toggleCalm(){
    if(musicOn){musicOn=false;if(musicTimer)clearTimeout(musicTimer);musicTimer=null;
      if(musicMaster&&musicContext)musicMaster.gain.setTargetAtTime(0,musicContext.currentTime,.18);return false}
    const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return false;
    try{
      if(!musicContext){musicContext=new AudioCtx();musicMaster=musicContext.createGain();musicMaster.gain.value=0;musicMaster.connect(musicContext.destination)}
      await musicContext.resume();musicOn=true;musicMaster.gain.setTargetAtTime(.72,musicContext.currentTime,.22);scheduleMusicBar();return true;
    }catch{return false}
  }
  window.PongMusic={createControls,toggleCalm,isCalmPlaying:()=>calmOn};
})();
