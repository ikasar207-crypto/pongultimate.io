// Shared catalog and power rules for the browser and the authoritative match server.
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.PongContent=api;
})(globalThis,function(){
  const skinData=[
    ['classic','Classic White','#ffffff','#a6f5ff','#41b9d5','plain'],
    ['soccer','Soccer Ball','#ffffff','#d4e8f4','#243651','soccer'],
    ['comet','Comet','#fff4a1','#ff9a40','#c83c35','comet'],
    ['aqua','Aqua Pulse','#bafff4','#22dfd0','#087dba','rings'],
    ['ember','Ember Core','#fff1a1','#ff6b35','#8e2348','facets'],
    ['lime','Lime Circuit','#edff9a','#7ce22d','#177448','grid'],
    ['violet','Violet Nova','#f0c7ff','#a55bff','#492ba7','stars'],
    ['solar','Solar Flare','#fff5aa','#ffb12c','#e75332','rays'],
    ['rose','Rose Quartz','#fff0f1','#ff86ad','#ac417e','facets'],
    ['arctic','Arctic Glass','#efffff','#80dfff','#3288c9','cracks'],
    ['copper','Copper Storm','#ffe0ad','#cf703c','#713b47','bands'],
    ['jade','Jade Orbit','#c2ffd8','#29b989','#137663','rings'],
    ['crimson','Crimson Wave','#ffc5c5','#e83352','#7e1746','waves'],
    ['ocean','Ocean Prism','#b4f8ff','#2989ff','#3a37ac','facets'],
    ['lemon','Electric Lemon','#ffffb1','#f6ed32','#a7a91e','bolts'],
    ['mint','Mint Matrix','#d5ffed','#53dba9','#158e89','grid'],
    ['magenta','Magenta Flux','#ffd3f6','#ed40ae','#8138ad','spiral'],
    ['saturn','Saturn Rings','#fff2ca','#e4ad62','#a06058','rings'],
    ['tundra','Blue Tundra','#e5f6ff','#74aaff','#3653a6','spots'],
    ['tiger','Neon Tiger','#ffe39b','#ff893b','#763246','bands'],
    ['galaxy','Galaxy Dust','#e7d6ff','#6755cb','#25215f','stars'],
    ['ruby','Ruby Hex','#ffbdcf','#d82053','#7d1645','hex'],
    ['emerald','Emerald Grid','#a7ffbd','#19bd69','#086b52','grid'],
    ['sunset','Sunset Swirl','#ffd598','#ff6e72','#9d4298','spiral'],
    ['frost','Frostbite','#efffff','#55c8e9','#2377a7','cracks'],
    ['lava','Lava Spiral','#ffe06a','#f64c26','#6e203e','spiral'],
    ['pearl','Pearl Shift','#fff8ec','#d2baf3','#88aadd','bands'],
    ['cobalt','Cobalt Spark','#c5e1ff','#3676f6','#202b85','bolts'],
    ['peach','Peach Prism','#ffe2bc','#ff9b80','#c85b93','facets'],
    ['storm','Storm Marble','#dce8f8','#748eae','#333f68','waves'],
    ['aurora','Aurora Veil','#b9ffe1','#35b8ce','#9250de','waves'],
    ['gold','Golden Hour','#fff2a1','#eab844','#ad6434','bands'],
    ['plasma','Plasma Coil','#ffd1ff','#ca4bfa','#6330c2','spiral'],
    ['chrome','Shadow Chrome','#f0f4ff','#8293a8','#242b43','bands'],
    ['desert','Desert Circuit','#ffe0ae','#d49553','#8a523d','grid'],
    ['lantern','Ice Lantern','#edffff','#80f2ec','#2978b7','hex'],
    ['candy','Candy Orbit','#fff0ff','#ff78bf','#b166e6','rings'],
    ['dragon','Dragon Scale','#d6ff8e','#58af42','#286947','hex'],
    ['bloom','Cosmic Bloom','#ffd6fa','#bf64db','#5e4fbb','stars'],
    ['quantum','Quantum Mesh','#c0ffff','#3bc9f0','#5651c5','hex'],
    ['midnight','Midnight Tide','#b4daff','#3166a3','#152750','waves'],
    ['crown','Solar Crown','#fff7c4','#ffca39','#dd6837','rays'],
    ['toxic','Toxic Lime','#f1ff9b','#92ec27','#3b8e39','spots'],
    ['thunder','Thunder Core','#f1e8ff','#9565ef','#443291','bolts'],
    ['lunar','Lunar Halo','#f2f0ff','#b6b6eb','#6d71aa','rings'],
    ['phoenix','Phoenix Flame','#fff3a4','#ff6943','#b32353','rays'],
    ['spectrum','Spectrum Rift','#c3fff8','#51b5ff','#ec4fa9','spiral'],
    ['diamond','Diamond Dust','#ffffff','#9ae9ff','#5a83d5','facets'],
    ['supernova','Supernova','#fff5aa','#ff6eac','#703be0','stars'],
    ['celestial','Celestial Crown','#fff1ae','#e6a9ff','#5460dc','rays']
  ];
  // RNG-only designs. Each row contains a name, three colors and a surface pattern.
  const bonusSkinData={
    Common:[
      ['Citrus Pop','#fff4ae','#ffac36','#d96429','ribbon'],
      ['Berry Milk','#fff0fa','#ef83ba','#a83c83','petals'],
      ['Seafoam Drift','#dcfff4','#58d6b4','#238798','waves'],
      ['Sandstone Swirl','#ffebc8','#dca16d','#925d49','spiral'],
      ['Mint Chip','#deffe2','#6bd399','#287658','spots'],
      ['Peach Cream','#fff0d5','#ff9d72','#d35c67','bands'],
      ['Blueberry Drop','#dbe4ff','#8098f2','#4949a5','petals'],
      ['Honeydew Glass','#efffc1','#a7d958','#5e9636','facets'],
      ['Cherry Soda','#ffe0db','#f45a71','#ac284c','ribbon'],
      ['Cloud Pearl','#ffffff','#c1def6','#769bc6','rings']
    ],
    Uncommon:[
      ['Lagoon Tiles','#cafff7','#23c7c7','#17798c','mosaic'],
      ['Copper Fern','#ffe1ae','#d78050','#76603e','petals'],
      ['Grape Static','#f0caff','#a855e4','#59349e','bolts'],
      ['Kiwi Circuit','#e8ff99','#70d249','#23834b','grid'],
      ['Coral Ribbon','#ffe3cd','#ff7c69','#b54476','ribbon'],
      ['Glacier Honey','#e4ffff','#8bd5ed','#e7aa52','orbit'],
      ['Saffron Dunes','#fff1a6','#e89a27','#9c5934','waves'],
      ['Periwinkle Bloom','#e6dcff','#9a91ef','#5861ac','petals'],
      ['Jellyfish Glow','#d0fff7','#39bcca','#7957b6','vortex'],
      ['Rosewood Tile','#ffd9ce','#bf6965','#774353','mosaic']
    ],
    Rare:[
      ['Neon Estuary','#b7fff4','#13cfbd','#1d78ae','circuit'],
      ['Sapphire Rain','#d6efff','#458aff','#233e9c','cracks'],
      ['Amethyst Kite','#f0ccff','#ad62f1','#6436a9','crystal'],
      ['Scarlet Circuit','#ffd4bc','#f1464d','#8b234e','circuit'],
      ['Auric Reef','#fff0a7','#f5ad41','#187f88','mosaic'],
      ['Polar Current','#e5ffff','#45c7ed','#3667b9','orbit'],
      ['Electric Orchid','#ffe0fa','#e448bd','#713cbd','bolts'],
      ['Verdant Lens','#baffbb','#28bc65','#167c78','rings'],
      ['Moonstone Fan','#f3edff','#9fa9ec','#6460ad','sunburst'],
      ['Tidal Vortex','#bcffff','#26a9dc','#314f9c','vortex']
    ],
    Mythic:[
      ['Astral Koi','#ffe6bd','#ff725c','#b13171','ribbon'],
      ['Dream Prism','#ffddff','#be68ee','#5942bb','crystal'],
      ['Obsidian Bloom','#ffe3f5','#b754b6','#35284e','petals'],
      ['Mirage Loom','#fce1ad','#e8849f','#765fc3','mosaic'],
      ['Storm Halo','#e5efff','#728fe5','#343c84','orbit'],
      ['Infernal Lotus','#fff1aa','#fa6942','#982948','petals'],
      ['Phantom Circuit','#d7fff9','#41b8b2','#503b9a','circuit'],
      ['Lunar Shatter','#f5f2ff','#9b9de6','#4b508f','crystal'],
      ['Siren Spiral','#c9fff6','#29a8c7','#7958d4','vortex'],
      ['Royal Comet','#fff1b0','#f29c37','#a03c86','sunburst']
    ],
    Legendary:[
      ['Imperial Sun','#fff4b1','#f6ae24','#c15428','sunburst'],
      ['Dragon Aurora','#c5ffdc','#22c987','#593fa4','crystal'],
      ['Thunder Regent','#e4dcff','#765ff3','#302989','bolts'],
      ['Ruby Citadel','#ffd6c5','#e73c53','#811a55','mosaic'],
      ['Ocean Monarch','#c8fbff','#18a6df','#22478f','orbit'],
      ['Golden Eclipse','#fff3ac','#df9b24','#58396e','halo'],
      ['Violet Throne','#f4d1ff','#a14bee','#472588','petals'],
      ['Emerald Crown','#caffbc','#20b769','#0e625b','crystal'],
      ['Solar Archive','#ffe5a2','#ef7441','#893e74','circuit'],
      ['Pearl Dynasty','#fff4e5','#d7a6ec','#7264b8','ribbon']
    ],
    Unreal:[
      ['Reality Fold','#e6feff','#48d7f4','#8055d8','vortex'],
      ['Prism Break','#ffe3ef','#ff55a8','#4a5ae2','crystal'],
      ['Null Horizon','#f0e8ff','#8059d8','#2b215c','halo'],
      ['Chromatic Rift','#d9ffb5','#3bdca5','#cc4ddd','ribbon'],
      ['Quantum Petal','#ffd6f6','#d24dea','#6741c8','petals'],
      ['Gravity Weave','#d4faff','#5496f2','#483182','circuit'],
      ['Void Lantern','#f1ceff','#9548cb','#271c50','sunburst'],
      ['Time Fracture','#fff0b1','#ff975f','#8450d3','cracks'],
      ['Spectral Engine','#d3fff0','#35c7bb','#6c43cb','orbit'],
      ['Paradox Bloom','#ffc8de','#f04c88','#5542a6','mosaic']
    ],
    Ungodly:[
      ['Abyss Sovereign','#e6d6ff','#7344db','#201342','halo'],
      ['Oblivion Prism','#ffffff','#a885ff','#402d91','crystal'],
      ['Dragon Singularity','#e6ffa5','#58c84e','#4930a2','vortex'],
      ['Eternal Tempest','#d7efff','#4c7cf4','#322a83','bolts'],
      ['Inferno Emperor','#fff0a6','#ff5c33','#8e204d','sunburst'],
      ['Void Cathedral','#ffdaf8','#ce4ebc','#392267','mosaic'],
      ['Astral Leviathan','#c5fff5','#16bfd3','#51359d','orbit'],
      ['Dark Matter Bloom','#e4c9ff','#8c43dc','#251345','petals'],
      ['Infinity Coil','#fff0c4','#ef9a54','#7645c5','vortex'],
      ['Singularity Gate','#b8ffff','#21bdd8','#362174','circuit']
    ],
    Celestial:[
      ['Heavenforge','#fff8d0','#f5bf56','#9e69dc','sunburst'],
      ['Seraph Prism','#ffffff','#9ae7ff','#c277ef','crystal'],
      ['Celestial Meridian','#fff2bc','#77d4fb','#6853d8','orbit'],
      ['Empyrean Bloom','#fff0fa','#f793d7','#895ce4','petals'],
      ['Starseed Halo','#f6ffde','#8ae6c4','#6281da','halo'],
      ['Divine Aurora','#e4ffff','#4de1bb','#c05bf0','ribbon'],
      ['Ethereal Crown','#fff3c7','#eeb659','#a356c7','mosaic'],
      ['Heavenfall','#e9f3ff','#82a8ff','#8854d3','vortex'],
      ['Astral Sanctuary','#fff0de','#ff9bd4','#7766e7','circuit'],
      ['First Light Ascendant','#ffffff','#ffe17d','#a96df2','crystal']
    ]
  };

  // Shop price rebalance: increase costs progressively without making them excessive.
  // Examples: 10 -> 20, 50 -> 70, and 100 -> 125 coins.
  function adjustedSkinPrice(base){
    if(base<=0)return 0;
    let increase;
    if(base<=10)increase=10;
    else if(base<=50)increase=10+(base-10)*0.25;
    else if(base<=100)increase=20+(base-50)*0.10;
    else increase=25+(base-100)*0.10;
    return Math.round(base+increase);
  }
  const originalSkins=skinData.map(([id,name,a,b,d,pattern],i)=>({
    id,name,colors:[a,b,d],pattern,price:adjustedSkinPrice(Math.round(i*150/49)),index:i
  }));
  const bonusSkins=Object.entries(bonusSkinData).flatMap(([rarity,rows])=>rows.map(([name,a,b,d,pattern])=>({
    id:'rng-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name,colors:[a,b,d],pattern,
    price:null,rngOnly:true,rarity
  })));
  bonusSkins.forEach((s,i)=>s.index=originalSkins.length+i);
  const skins=[...originalSkins,...bonusSkins];
  const skinMap=new Map(skins.map(s=>[s.id,s]));
  function paintSkin(c,x,y,r,id,turn=0){
    const s=skinMap.get(id)||skins[0],[a,b,d]=s.colors;
    c.save();c.translate(x,y);c.scale(r,r);
    c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.clip();
    let base=c.createRadialGradient(-.35,-.4,.03,.12,.15,1.28);
    base.addColorStop(0,a);base.addColorStop(.5,b);base.addColorStop(1,d);c.fillStyle=base;c.fillRect(-1,-1,2,2);
    c.save();c.rotate(turn);c.strokeStyle=a;c.fillStyle=d;c.lineWidth=.09;c.globalAlpha=.78;
    const circle=(xx,yy,rr)=>{c.beginPath();c.arc(xx,yy,rr,0,Math.PI*2);c.fill()};
    const poly=(xx,yy,rr,n,angle=0)=>{c.beginPath();for(let i=0;i<n;i++){
      let t=angle+i*2*Math.PI/n,px=xx+Math.cos(t)*rr,py=yy+Math.sin(t)*rr;
      i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();c.fill()};
    const stroke=pts=>{c.beginPath();pts.forEach(([xx,yy],i)=>i?c.lineTo(xx,yy):c.moveTo(xx,yy));c.stroke()};
    switch(s.pattern){
      case 'ribbon':
        for(let j=-3;j<=3;j++){
          let y=j*.42;c.beginPath();c.moveTo(-1.5,y-.2);
          c.bezierCurveTo(-.65,y-.8,.2,y+.8,1.5,y+.05);
          c.bezierCurveTo(.2,y+1.04,-.65,y-.55,-1.5,y+.05);
          c.fillStyle=j%2?a:d;c.fill();
        }break;
      case 'petals':
        for(let i=0;i<12;i++){
          c.save();c.rotate(i*Math.PI/6+(s.index%4)*.05);
          c.beginPath();c.ellipse(0,-.56,.16,.42,0,0,Math.PI*2);c.fillStyle=i%2?a:d;c.fill();c.restore();
        }
        c.fillStyle=a;circle(0,0,.19);break;
      case 'orbit':
        for(let i=0;i<4;i++){
          c.save();c.rotate(i*Math.PI/4+.2);c.strokeStyle=i%2?a:d;c.lineWidth=.045;
          c.beginPath();c.ellipse(0,0,.9,.25,0,0,Math.PI*2);c.stroke();
          c.fillStyle=a;circle(.88,0,.07);c.restore();
        }
        c.fillStyle=d;circle(0,0,.15);break;
      case 'vortex':
        c.strokeStyle=a;c.lineWidth=.085;
        for(let j=0;j<5;j++){
          c.beginPath();
          for(let i=0;i<100;i++){let t=i/99,r=t*1.3,ang=j*2*Math.PI/5+t*4.5;
            let xx=Math.cos(ang)*r,yy=Math.sin(ang)*r;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}
          c.stroke();
        }
        c.fillStyle=d;circle(0,0,.15);break;
      case 'mosaic':
        for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
          let xx=i*.32+(j%2)*.16,yy=j*.28;
          c.fillStyle=(i+j)%3===0?a:d;poly(xx,yy,.18,4,Math.PI/4);
        }break;
      case 'circuit':
        c.strokeStyle=a;c.lineWidth=.048;c.fillStyle=d;
        for(let i=-4;i<=4;i++){
          let x=i*.27,sg=i%2?1:-1;
          stroke([[x,-1.3],[x,-.42],[x+sg*.22,-.2],[x+sg*.22,.38],[x,.6],[x,1.3]]);
          circle(x+sg*.22,-.2,.075);circle(x,.6,.07);
        }break;
      case 'crystal':
        for(let i=0;i<16;i++){
          let t=i*Math.PI/8,tw=t+.22,r=.24+(i%3)*.13;
          c.beginPath();c.moveTo(Math.cos(t)*r,Math.sin(t)*r);
          c.lineTo(Math.cos(t-.08)*1.2,Math.sin(t-.08)*1.2);
          c.lineTo(Math.cos(tw)*.8,Math.sin(tw)*.8);c.closePath();c.fillStyle=i%2?a:d;c.fill();
        }
        c.fillStyle=a;poly(0,0,.25,6,.3);break;
      case 'sunburst':
        for(let i=0;i<20;i++){
          c.save();c.rotate(i*Math.PI/10);c.fillStyle=i%2?a:d;
          c.beginPath();c.moveTo(-.045,-.17);c.lineTo(-.12,-.75);c.lineTo(0,-1.3);c.lineTo(.12,-.75);c.closePath();c.fill();c.restore();
        }
        c.fillStyle=a;circle(0,0,.21);break;
      case 'halo':
        c.strokeStyle=a;c.lineWidth=.045;
        for(let i=0;i<4;i++){
          c.beginPath();c.arc(0,0,.25+i*.22,0,Math.PI*2);c.stroke();
          for(let j=0;j<8;j++){let t=j*Math.PI/4+i*.22;c.fillStyle=d;
            poly(Math.cos(t)*(.25+i*.22),Math.sin(t)*(.25+i*.22),.055,4,t)}
        }
        c.fillStyle=a;poly(0,0,.13,4,0);break;

      case 'soccer':
        c.fillStyle='#243651';c.strokeStyle='#536b86';c.lineWidth=.045;poly(0,0,.32,5,-1.57);
        for(let i=0;i<5;i++){let t=i*2*Math.PI/5-1.57,xx=Math.cos(t)*.98,yy=Math.sin(t)*.98;
          stroke([[Math.cos(t)*.3,Math.sin(t)*.3],[xx,yy]]);poly(xx,yy,.29,5,t)}break;
      case 'comet':case 'bands':
        c.fillStyle=d;for(let i=-4;i<=4;i++){c.save();c.translate(0,i*.39);c.rotate(-.42);c.fillRect(-2,-.09,4,.17);c.restore()}break;
      case 'rings':
        c.strokeStyle=a;for(let i=0;i<4;i++){c.beginPath();c.ellipse(0,0,.25+i*.25,.12+i*.2,-.45,0,7);c.stroke()}break;
      case 'grid':
        c.strokeStyle=a;c.lineWidth=.055;for(let i=-4;i<=4;i++){stroke([[i*.28,-1.5],[i*.28,1.5]]);stroke([[-1.5,i*.28],[1.5,i*.28]])}break;
      case 'stars':
        c.fillStyle=a;for(let i=0;i<25;i++){let xx=Math.sin(i*12.37+s.index)*1.1,yy=Math.cos(i*7.13+s.index)*1.1;
          if(i%3===0)poly(xx,yy,.12,4,.78);else circle(xx,yy,.035+(i%3)*.018)}break;
      case 'rays':
        c.fillStyle=a;for(let i=0;i<16;i++){let t=i*Math.PI/8;c.beginPath();c.moveTo(0,0);
          c.lineTo(Math.cos(t)*1.6,Math.sin(t)*1.6);c.lineTo(Math.cos(t+.17)*1.6,Math.sin(t+.17)*1.6);c.fill()}break;
      case 'hex':case 'facets':
        for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
          let xx=i*.37+(j%2)*.18,yy=j*.31;
          c.fillStyle=(i+j)%3===0?a:d;poly(xx,yy,.205,s.pattern==='hex'?6:3,.5);
        }break;
      case 'waves':
        c.strokeStyle=a;for(let j=-5;j<=5;j++){c.beginPath();for(let i=-30;i<=30;i++){
          let xx=i/20,yy=j*.27+Math.sin(xx*5+j*.7)*.10;i===-30?c.moveTo(xx,yy):c.lineTo(xx,yy)}c.stroke()}break;
      case 'spiral':
        c.strokeStyle=a;c.lineWidth=.10;c.beginPath();for(let i=0;i<240;i++){
          let t=i*.085,rr=i/170,xx=Math.cos(t)*rr,yy=Math.sin(t)*rr;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke();break;
      case 'bolts':
        c.strokeStyle=a;c.lineWidth=.13;for(let j=-3;j<=3;j++)stroke([[j*.45-.15,-1.3],[j*.45+.13,-.45],[j*.45-.12,-.05],[j*.45+.16,1.3]]);break;
      case 'spots':
        c.fillStyle=d;for(let i=0;i<30;i++)circle(Math.sin(i*5.7+s.index)*1.1,Math.cos(i*8.3)*1.1,.08+(i%4)*.035);break;
      case 'cracks':
        c.strokeStyle=a;c.lineWidth=.065;for(let i=0;i<9;i++){let t=i*2*Math.PI/9;
          stroke([[0,0],[Math.cos(t)*.38,Math.sin(t)*.38],[Math.cos(t+.3)*.7,Math.sin(t+.3)*.7],[Math.cos(t)*1.3,Math.sin(t)*1.3]])}break;
    }
    c.restore();
    let shine=c.createRadialGradient(-.38,-.45,.01,-.18,-.2,1.1);
    shine.addColorStop(0,'rgba(255,255,255,.72)');shine.addColorStop(.3,'rgba(255,255,255,.12)');
    shine.addColorStop(.72,'rgba(0,0,0,0)');shine.addColorStop(1,'rgba(12,16,50,.35)');
    c.fillStyle=shine;c.fillRect(-1,-1,2,2);c.restore();
  }
  const powers=[
    ['Fire boost','#ff8c36','fire','Speeds up the ball and leaves a fiery trail.'],
    ['Ice','#60dfff','ice','Freezes the opposing paddle for 1.7 seconds.'],
    ['Gravity slow','#b179ff','cloud','Slows the ball for 2 seconds.'],
    ['Shield','#ff4f68','shield','Protects your goal for 4 seconds or one blocked shot.'],
    ['Paddle size','#f85dbc','size','Enlarges your paddle for 4 seconds.'],
    ['Ball boost','#66ef70','ball','Accelerates the ball and gives it a soccer pattern.'],
    ['Bonus coin','#ffd962','bulb','Awards 3 coins to the player who collects it.'],
    ['Lightning','#ff359d','bolt','Gives the ball a quick speed burst.'],
    ['Time slow','#a08cff','clock','Slows the ball for 2 seconds to give more reaction time.'],
    ['Dark field','#ee70ff','star','Darkens the opponent’s half for 2.2 seconds.'],
    ['Seeker','#50f5bb','new10','For 3 seconds, bends your outgoing shot toward the opposing goal.','⌖'],
    ['Mini paddle','#ff739e','new11','Shrinks the opposing paddle to 58% size for 4 seconds.','↕'],
    ['Reverse drive','#ffac72','new12','Reverses the opponent’s paddle controls for 3 seconds.','⇄'],
    ['Ricochet','#72dfff','new13','Wall bounces accelerate your outgoing shot for 4 seconds.','↯'],
    ['Overcharge','#ffe46b','new14','Your next paddle hit launches a much faster shot. Expires after 6 seconds.','ϟ'],
    ['Gravity well','#b58aff','new15','Pulls the ball toward the horizontal centerline for 3 seconds.','◎'],
    ['Portal gates','#53efdf','new16','For 3 seconds, the ball wraps from one horizontal wall to the other.','◫'],
    ['Shield breaker','#ff586b','new17','Your next shot can pass through an opposing shield or guard. Expires after 6 seconds.','◇'],
    ['Heavy field','#c395ff','new18','Slows the opposing paddle to 55% speed for 4 seconds.','⬇'],
    ['Curve shot','#ff82c8','new19','Adds a sideways curve to your outgoing ball for 3 seconds.','∿'],
    ['Stasis','#8eeaff','new20','Stops the ball in place for 0.45 seconds.','Ⅱ'],
    ['Rail shot','#ffce65','new21','Your next paddle hit fires a fast, flat shot. Expires after 6 seconds.','→'],
    ['Wide goal','#ff95a7','new22','Expands the opposing goal by 30 units for 4 seconds.','↔'],
    ['Tiny goal','#75f2b5','new23','Shrinks your own goal by 38 units for 4 seconds.','⊙'],
    ['Auto guard','#56baff','new24','Automatically reflects one shot at your goal. Expires after 5 seconds.','◈'],
    ['Phase ball','#cf83ff','new25','Your next shot passes through the opposing paddle once. Expires after 6 seconds.','◌'],
    ['Mirror strike','#84e8ff','new26','Reverses the aim angle on your next paddle hit. Expires after 6 seconds.','≋'],
    ['Orbital bumper','#ffc36d','new27','Creates a moving center bumper that reflects the ball for 3 seconds.','◉'],
    ['Eclipse paddle','#a7a9ff','new28','Makes the opponent’s own paddle nearly invisible to them for 3 seconds.','◐'],
    ['Rewind','#8cafff','new29','Returns the ball to a recent position and direction, or reverses it if no history is available.','↶'],
    ['Baseball Curve','#ff7565','new30','Turns the ball into a baseball that bends its flight for up to 3 seconds, or until a paddle hit.','⚾'],
    ['Split Ball','#bd82ff','new31','Splits the ball into two smaller balls. The first goal ends the rally.','⑂']
  ].map(([name,col,icon,description,symbol])=>({name,col,icon,description,symbol}));
  powers.push(...[    ['Comet Dash','#ff9b52','new32','Launches the ball forward with a sharp speed burst.','☄'],
    ['Anchor Drop','#77d9ff','new33','Cuts the ball speed dramatically for a short, controllable rally.','⚓'],
    ['Polarity Flip','#79f0e8','new34','Instantly reverses the ball’s horizontal direction.','⇆'],
    ['Sky Flip','#c69aff','new35','Flips the ball vertically to surprise the opponent.','↕'],
    ['Chaos Angle','#ff6c9e','new36','Sends the ball off at a fresh unpredictable angle.','✣'],
    ['Center Warp','#8df2d5','new37','Warps the ball to the center of the arena.','◎'],
    ['Goal Warp','#ffc45e','new38','Warps the ball close to the opponent’s goal line.','➤'],
    ['Curve Burst','#ff83c8','new39','Gives the ball a strong temporary curve.','∿'],
    ['Pocket Ball','#a8e4ff','new40','Turns the ball tiny for a harder-to-track shot.','•'],
    ['Twin Spark','#d3a0ff','new41','Creates a second mini-ball moving on a different angle.','⑂'],
    ['Freeze Tag','#6ddcff','new42','Freezes the opposing paddle briefly.','❄'],
    ['Paddle Jam','#ff7e9b','new43','Temporarily slows the opposing paddle.','⏸'],
    ['Reverse Controls+','#ffad72','new44','Reverses the opponent’s controls for a longer burst.','⇄'],
    ['Paddle Stretch','#75f0b6','new45','Makes your paddle extra wide for a short time.','↔'],
    ['Paddle Squeeze','#d59cff','new46','Shrinks the opposing paddle for a short time.','↕'],
    ['Quick Step','#ffe16d','new47','Moves your paddle instantly toward the ball.','⚡'],
    ['Backstep','#8bc4ff','new48','Moves the opponent’s paddle away from the ball.','↶'],
    ['Paddle Swap','#f39bff','new49','Swaps both paddle positions.','⇋'],
    ['Paddle Lock','#ff9a73','new50','Locks the opponent’s paddle briefly.','▣'],
    ['Paddle Boost','#7df2d0','new51','Gives your paddle a temporary speed boost.','»'],
    ['Goal Guard','#ff718e','new52','Adds a temporary goal shield for your side.','⬡'],
    ['Goal Crush','#b98aff','new53','Temporarily narrows the opponent’s goal.','⊙'],
    ['Goal Expand','#7be8ff','new54','Temporarily expands your goal opening.','◉'],
    ['Goal Shift','#ffcb72','new55','Shifts both goal targets to new positions.','↕'],
    ['Goal Magnet','#8de5c7','new56','Pulls the next incoming ball toward your goal center.','⌖'],
    ['Goal Mirage','#d69cff','new57','Moves your goal target sharply to a new position.','◇'],
    ['Shield Recharge','#ff7f9d','new58','Refreshes your goal shield and stripe barrier.','⛨'],
    ['Double Barrier','#6ccfff','new59','Creates a longer-lasting goal barrier.','▤'],
    ['Safe Zone','#a8f3b5','new60','Moves your goal center toward the safer side of the arena.','⌂'],
    ['Crosswind','#d4a1ff','new61','Adds a sudden vertical gust to the ball.','〰'],
    ['Coin Shower','#ffd75a','new62','Awards 5 bonus coins when collected.','＄'],
    ['Coin Jackpot','#ffe58a','new63','Awards 12 bonus coins when collected.','★'],
    ['Lucky Bounce','#8df0a5','new64','Adds a lucky speed and angle boost.','🍀'],
    ['Risky Riches','#ff9a62','new65','Awards coins and sends the ball flying faster.','♦'],
    ['Golden Trail','#f7d36b','new66','Awards coins and gives the ball a golden glow.','✦'],
    ['Bonus Spin','#c9a0ff','new67','Awards coins and sharply changes the ball angle.','✧'],
    ['Treasure Pop','#ffbc72','new68','Awards a coin burst and briefly slows the rival.','♜'],
    ['Double-or-Nothing','#ff6e9c','new69','Awards coins and reverses the ball direction.','Ⅱ'],
    ['Starfall','#9bdcff','new70','Awards coins and gives your next shot extra speed.','✷'],
    ['Vault Key','#a7efcf','new71','Awards coins and refreshes your shield.','⚿'],
    ['Echo Ball','#8cdcff','new72','Creates a mini echo ball behind the main ball.','◌'],
    ['Prism Split','#d6a0ff','new73','Splits the ball into two smaller angled balls.','✣'],
    ['Orbit Buddy','#ffc16d','new74','Adds a second ball that starts orbiting away from the main shot.','◉'],
    ['Heavy Orb','#ff9a6a','new75','Makes the ball heavy and drives it downward.','●'],
    ['Feather Orb','#b8f4ff','new76','Lifts the ball and gives it a floaty upward launch.','❋'],
    ['Pinball Pop','#7ee7d1','new77','Bounces the ball away from the nearest wall.','⌁'],
    ['Ricochet+','#ffe17a','new78','Adds a stronger ricochet speed boost.','↯'],
    ['Boomerang','#ff86c7','new79','Reverses the ball’s vertical direction twice as sharply.','↩'],
    ['Homing Spark','#91b9ff','new80','Bends the ball toward the opponent’s goal target.','⌖'],
    ['Phase Dash','#d0a0ff','new81','Passes the ball through the next paddle contact.','◍'],
    ['Time Bubble','#b69aff','new82','Slows the whole rally briefly.','◷'],
    ['Time Surge','#fff078','new83','Speeds up the ball for a quick rally.','»'],
    ['Darkout','#8e6aff','new84','Darkens the opponent’s half for longer.','◐'],
    ['Flashbang','#f5f4ff','new85','Flashes the opponent’s side and briefly disrupts tracking.','✹'],
    ['Fog Bank','#9cb7d8','new86','Adds a temporary misty field over the court.','☁'],
    ['Heat Wave','#ff8954','new87','Adds a fiery speed surge to the ball.','♨'],
    ['Frost Wave','#8beaff','new88','Freezes the opponent and slows the ball.','❄'],
    ['Gravity Pulse','#b68cff','new89','Pulls the ball toward the centerline more strongly.','◎'],
    ['Zero Gravity','#b4f4ff','new90','Lifts the ball into a high floating arc.','✧'],
    ['Storm Front','#9db8ff','new91','Adds a burst of unpredictable vertical movement.','ϟ'],
    ['Teleport Swap','#d4a0ff','new92','Swaps the ball to the opposite side of the court.','⇄'],
    ['Mirror World','#82e9e2','new93','Mirrors the ball’s vertical position and direction.','▥'],
    ['Time Rewind+','#9fc3ff','new94','Rewinds the ball to a recent position.','↶'],
    ['Quantum Jump','#d0a4ff','new95','Jumps the ball to a random safe point.','✧'],
    ['Sidewinder','#ff8dc0','new96','Moves the ball sideways and changes its angle.','〽'],
    ['Vertical Spike','#ff9c5d','new97','Fires the ball sharply upward.','↑'],
    ['Ground Slam','#ffb36d','new98','Fires the ball sharply downward.','↓'],
    ['Sonic Boom','#fff07b','new99','Adds a powerful forward burst and shockwave.','≋'],
    ['Nova Burst','#ff83bb','new100','Creates a dramatic burst and launches the ball faster.','✹'],
    ['Phase Shift','#8ce9ff','new101','Switches the ball’s vertical lane instantly.','◈'],
    ['Lucky Shield','#ff8da7','new102','Grants a shield and a paddle speed boost.','⛨'],
    ['Double Speed','#ffdf65','new103','Doubles the ball’s speed for a short burst.','»'],
    ['Slow Motion','#b4a0ff','new104','Slows the opponent’s paddle and the ball.','Ⅱ'],
    ['Paddle Magnet','#8ce5db','new105','Pulls your paddle toward the ball’s projected path.','⌖'],
    ['Rival Drag','#ff9b80','new106','Drags the opponent’s paddle away from the ball.','⇣'],
    ['Goal Roulette','#d9a0ff','new107','Randomizes both goal positions.','◉'],
    ['Ball Roulette','#ffe17a','new108','Randomizes the ball’s speed and direction.','🎲'],
    ['Chaos Core','#f38dff','new109','Combines a random warp with a speed burst.','✣'],
    ['Supernova Core','#ff9b62','new110','Explodes outward in a burst and launches a fast shot.','☼'],
    ['Final Form','#a8f2dc','new111','Grants a shield, speed burst, and a bonus coin.','♛']
  ].map(([name,col,icon,description,symbol])=>({name,col,icon,description,symbol})));
  function createFx(){return {elapsed:0,side:[{},{}],global:{}}}
  function tickFx(fx,dt){
    fx.elapsed+=dt;
    for(let group of [...fx.side,fx.global])for(let key of Object.keys(group)){
      group[key]=Math.max(0,group[key]-dt);if(!group[key])delete group[key];
    }
  }
  function applyFx(fx,k,side,ball,history=[]){
    let a=fx.side[side],enemy=fx.side[1-side],g=fx.global;
    switch(k){
      case 10:a.seek=3;break;case 11:enemy.shrink=4;break;case 12:enemy.reverse=3;break;
      case 13:a.ricochet=4;break;case 14:a.charge=6;break;case 15:g.gravity=3;break;
      case 16:g.portal=3;break;case 17:a.pierce=6;break;case 18:enemy.heavy=4;break;
      case 19:a.curve=3;break;case 20:g.stasis=.45;break;case 21:a.rail=6;break;
      case 22:enemy.open=4;break;case 23:a.narrow=4;break;case 24:a.guard=5;break;
      case 25:a.phase=6;break;case 26:a.mirror=6;break;case 27:g.bumper=3;break;
      case 28:enemy.eclipse=3;break;
      case 29:{
        let frame=history[Math.max(0,history.length-15)];
        if(frame?.ball)Object.assign(ball,frame.ball);
        else {ball.vx=-ball.vx;ball.vy=-ball.vy}
      }break;
    }
  }
  const paddleScale=(fx,side)=>fx.side[side].shrink? .58:1;
  const speedScale=(fx,side)=>fx.side[side].heavy? .55:1;
  const goalRadius=(fx,side)=>92+(fx.side[side].open?30:0)-(fx.side[side].narrow?38:0);
  const ballRadius=b=>b.small?9.3:15;
  function baseballCurve(b,side){
    b.form='baseball';b.color='#fff0dd';b.curveTime=3;
    b.curveDir=b.vy>0?-1:b.vy<0?1:side===0?1:-1;
  }
  function splitBall(b,side){
    if(b.small)return null;
    const twin={...b,small:true,lastTouch:side};
    b.small=true;b.lastTouch=side;
    b.y=Math.max(9.3,Math.min(470.7,b.y-10));
    twin.y=Math.max(9.3,Math.min(470.7,twin.y+10));
    b.vy=Math.max(-500,b.vy-130);twin.vy=Math.min(500,twin.vy+130);
    return twin;
  }
  function moveBall(fx,b,dt,goals){
    if(fx.global.stasis)return false;
    if(b.curveTime>0){
      b.vy+=b.curveDir*330*Math.min(dt,b.curveTime);
      b.curveTime=Math.max(0,b.curveTime-dt);
      if(!b.curveTime&&b.form==='baseball')b.form='';
    }
    if(fx.global.gravity)b.vy+=(240-b.y)*2.8*dt;
    for(let side=0;side<2;side++){
      let a=fx.side[side],direction=side===0?1:-1;
      if(b.vx*direction>0){
        if(a.seek)b.vy+=(goals[1-side]-b.y)*4*dt;
        if(a.curve)b.vy+=Math.sin(fx.elapsed*8)*850*dt;
      }
    }
    return true;
  }
  function wallBounce(fx,b,lastTouch){
    const radius=ballRadius(b);
    if(fx.global.portal){b.y=b.y<240?480-radius:radius;return 'portal'}
    b.y=Math.max(radius,Math.min(480-radius,b.y));b.vy=-b.vy;
    if(fx.side[lastTouch]?.ricochet){b.vx*=1.22;b.vy*=1.08}
    return 'bounce';
  }
  // Sweep the ball against the rounded rectangle of a moving paddle.
  function sweepPaddle(x,y,dx,dy,px,py,halfW,halfH,r,paddleDy,side){
    const sign=side===0?1:-1,rx=x-px,ry=y-py,vy=dy-paddleDy,eps=1e-8;
    if(dx*sign>=-eps)return null;
    let best=Infinity;
    const accept=t=>{if(t>=-eps&&t<=1+eps&&t<best)best=Math.max(0,Math.min(1,t))};
    const nearX=Math.max(-halfW,Math.min(halfW,rx)),nearY=Math.max(-halfH,Math.min(halfH,ry));
    if(rx*sign>=-halfW&&Math.hypot(rx-nearX,ry-nearY)<=r+eps)accept(0);
    const front=sign*(halfW+r),tf=(front-rx)/dx;
    if(Math.abs(ry+vy*tf)<=halfH+eps)accept(tf);
    for(const sy of [-1,1]){
      if(Math.abs(vy)>eps){
        const t=(sy*(halfH+r)-ry)/vy,at=rx+dx*t;
        if(Math.abs(at)<=halfW+eps)accept(t);
      }
      for(const sx of [-1,1]){
        const cx=sx*halfW,cy=sy*halfH,ux=rx-cx,uy=ry-cy;
        const a=dx*dx+vy*vy,b=2*(ux*dx+uy*vy),c=ux*ux+uy*uy-r*r,disc=b*b-4*a*c;
        if(a>eps&&disc>=0){
          const t=(-b-Math.sqrt(disc))/(2*a),xx=rx+dx*t-cx,yy=ry+vy*t-cy;
          if(xx*sx>=-eps&&yy*sy>=-eps)accept(t);
        }
      }
    }
    return Number.isFinite(best)?best:null;
  }
  function moveWithPaddles(fx,b,dt,factor,goals,paddles,heights,previous,onPaddle,onWall){
    if(!moveBall(fx,b,dt,goals))return;
    const radius=ballRadius(b),eps=1e-8;
    let remaining=dt,elapsed=0;
    for(let n=0;n<16&&remaining>eps;n++){
      const dx=b.vx*remaining*factor,dy=b.vy*remaining*factor;
      if(b.passPaddle!==undefined&&(b.vx*(b.passPaddle===0?-1:1)<=0||
        (b.passPaddle===0?b.x<62-radius:b.x>938+radius)))delete b.passPaddle;
      let time=1,type='',side=b.vx<0?0:1;
      function candidate(t,kind){if(t>=-eps&&t<=time+eps){time=Math.max(0,Math.min(1,t));type=kind}}
      if(dy<0)candidate((radius-b.y)/dy,'wall');
      else if(dy>0)candidate((480-radius-b.y)/dy,'wall');
      if(dx!==0)candidate(((side===0?radius:1000-radius)-b.x)/dx,'goal');
      if(dx!==0&&b.passPaddle!==side){
        const old=previous?.[side]??paddles[side],delta=paddles[side]-old;
        const py=old+delta*(elapsed/dt),pdy=delta*(remaining/dt);
        const px=side===0?75:925;
        const t=sweepPaddle(b.x,b.y,dx,dy,px,py,13,heights[side]/2,radius,pdy,side);
        if(t!==null)candidate(t,'paddle');
      }
      b.x+=dx*time;b.y+=dy*time;
      const used=remaining*time;elapsed+=used;remaining-=used;
      if(!type)return;
      if(type==='goal'){b.x=side===0?radius-1e-6:1000-radius+1e-6;return}
      if(type==='wall'){wallBounce(fx,b,b.lastTouch??0);onWall();continue}
      if(skipPaddle(fx,side)){b.passPaddle=side;continue}
      const old=previous?.[side]??paddles[side],py=old+(paddles[side]-old)*(elapsed/dt);
      onPaddle(side,b.y-py,heights[side]/2);
    }
  }
  function skipPaddle(fx,side){
    let a=fx.side[1-side];if(!a.phase)return false;delete a.phase;return true;
  }
  function paddleShot(fx,side,b,off,half){
    let a=fx.side[side];
    if(a.charge){b.vx*=1.42;b.vy*=1.16;delete a.charge}
    if(a.rail){b.vy=0;b.vx*=1.18;delete a.rail}
    if(a.mirror){b.vy=-Math.max(-1,Math.min(1,off/half))*350;delete a.mirror}
  }
  function defendGoal(fx,side,attacker,shieldActive){
    if(fx.side[attacker]?.pierce&&(shieldActive||fx.side[side].guard)){
      delete fx.side[attacker].pierce;return false;
    }
    if(shieldActive)return true;
    if(fx.side[side].guard){delete fx.side[side].guard;return true}
    return false;
  }
  const bumper=fx=>fx.global.bumper?{x:500,y:240+105*Math.sin(fx.elapsed*2.8),r:23}:null;
  function bump(fx,b){
    let p=bumper(fx);if(!p)return false;
    let dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy),r=p.r+ballRadius(b);
    if(d>=r)return false;
    if(d<.01){dx=1;dy=0;d=1}
    let nx=dx/d,ny=dy/d,dot=b.vx*nx+b.vy*ny;
    if(dot>=0)return false;
    b.x=p.x+nx*(r+1);b.y=p.y+ny*(r+1);b.vx-=2*dot*nx;b.vy-=2*dot*ny;return true;
  }
  return {skins,skinMap,paintSkin,powers,createFx,tickFx,applyFx,paddleScale,speedScale,goalRadius,
    ballRadius,baseballCurve,splitBall,moveBall,wallBounce,sweepPaddle,moveWithPaddles,skipPaddle,paddleShot,defendGoal,bumper,bump};
});
