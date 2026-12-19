/* Starlight, touch & keyboard navigation, and a synthesized soundscape. */
(() => {
  'use strict';
  const hero=document.querySelector('#sky');
  const canvas=document.querySelector('#stardust');
  const ctx=canvas.getContext('2d');
  const lines=document.querySelector('#lines');
  const anchors=[...document.querySelectorAll('.star')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let stopped=reduced.matches;
  try { if(localStorage.getItem('skyStill')==='yes') stopped=true; } catch {}
  let width,height,nodes=[],dust=[],trails=[],meteors=[],ripples=[];
  let px=-2000, py=-2000, driftX=0,driftY=0;
  let visible=true,frame=0,last=0,nextShooting=0,hover=-1;
  const random=(lo,hi)=>lo+Math.random()*(hi-lo);
  const motion = {
    get paused(){return stopped;},
    toggle(){
      stopped=!stopped;
      try { localStorage.setItem('skyStill',stopped?'yes':'no'); } catch {}
      sync();
    }
  };
  window.skyMotion=motion;
  function sync(){
    document.body.classList.toggle('still',stopped);
    if(frame) cancelAnimationFrame(frame);
    frame=0;
    if(stopped){ctx.clearRect(0,0,width,height);trails=[];meteors=[];ripples=[];return;}
    if(visible&&!document.hidden){last=0;frame=requestAnimationFrame(draw);}
  }
  /* The first five points are real links. Remaining points give each branch its shape. */
  function layout(){
    width=hero.clientWidth;
    height=hero.clientHeight;
    const small=width<=640&&height>500;
    const tablet=width/height<=.88&&!small&&height>740;
    const short=height<=500;
    const ratio=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.floor(width*ratio);canvas.height=Math.floor(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const wide=[
      [13,43.5],[30,54.2],[49.2,57.7],[69.8,51.8],[86,40.7],
      [5.7,48],[9,34],[19.4,46.2],[23.7,42.8],[38.4,49.7],[44.2,55.5],[57.5,52],[62.3,54.8],
      [75.5,45.1],[79.6,42.6],[92.6,43.7],[94.5,37.5],[75,39],[16.7,30.3],[20,58.6]
    ];
    const narrow=[
      [16.5,45.8],[28,62.1],[50,50.6],[72.3,62.6],[84.1,44.2],
      [3.2,47.8],[9,39.4],[30,47.6],[34,54.7],[37,57.7],[37.7,52.3],[62,52.4],[63.4,57.7],
      [73.5,53.6],[70,46.1],[96,45.9],[94.5,40.8],[90,56.5],[22,39.4],[12,65.2]
    ];
    const mid=[
      [13,44],[29,55],[49,47.8],[69,56],[86.5,43.2],
      [3,48],[7.1,36],[21,46],[27,44],[38,52],[43,48],[57.1,52],[63.7,50],
      [74,48],[78.8,44.7],[95.5,45.5],[96.6,39],[72.1,40],[17.2,32.6],[17.8,60]
    ];
    const points=small?narrow:tablet?mid:wide;
    if(tablet && height<970)points[2][1]=51.8;
    if(short) points.forEach((p,i)=>{p[1]+= i===0||i===4?0:1.5;});
    nodes=points.map(([x,y])=>[width*x/100,height*y/100]);
    anchors.forEach((el,i)=>{
      el.style.left=points[i][0]+'%';
      el.style.top=points[i][1]+'%';
    });
    const segments=[
      [0,7,8,1],[1,9,10,2],[2,11,12,3],[3,13,14,4],
      [5,0,6,18],[4,15,16],[13,17],[1,19]
    ];
    if(small)segments.splice(6,1);
    lines.setAttribute('viewBox','0 0 '+width+' '+height);
    lines.innerHTML='<defs><radialGradient id="spark"><stop offset="0" stop-color="white"/><stop offset=".23" stop-color="#c6f0ff" stop-opacity=".56"/><stop offset="1" stop-color="#5ca1ff" stop-opacity="0"/></radialGradient></defs>'+
      segments.map((s,i)=>'<path class="'+(i>=4?'branch':'')+'" data-indexes="'+s.filter(n=>n<5).join(' ')+'" d="M'+s.map(n=>nodes[n].join(' ')).join(' L')+'"/>').join('')+
      nodes.slice(5).map(([x,y],i)=>{
        if(small && i===12) return '';
        const r=[1.6,2,1.7,2.45,2.1,1.55,2.25,1.6,2.4,1.6,1.7,1.15,1.7,1.3,1.35][i]*(small?.76:1);
        return '<circle cx="'+x+'" cy="'+y+'" r="'+r*5+'" style="fill:url(#spark)"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
      }).join('');
    dust=Array.from({length:Math.min(240,Math.round(width*height/4700))},()=>({
      x:Math.random()*width, y:Math.random()*height*.74, r:random(.25,1.24), phase:random(0,6.28), v:random(.6,2.2)
    }));
    sync();
  }

  // Generate the soundscape locally, with no audio downloads.
  const speaker=document.querySelector('#sound');
  let audio,bus,enabled=true,playing=false,timer,beat=0,offTimer;
  const notes=[293.66,369.99,440,554.37,659.25];
  function tone(hz,len,vol,attack,detune=0){
    if(!playing||!audio||audio.state!=='running')return;
    const osc=audio.createOscillator(), env=audio.createGain(), start=audio.currentTime+.02;
    osc.frequency.value=hz;osc.detune.value=detune;
    env.gain.setValueAtTime(.0001,start);
    env.gain.exponentialRampToValueAtTime(vol,start+attack);
    env.gain.exponentialRampToValueAtTime(.0001,start+len);
    osc.connect(env);env.connect(bus);
    osc.start(start);osc.stop(start+len+.02);
    osc.onended=()=>{osc.disconnect();env.disconnect();};
  }
  function bell(i){
    if(!playing)return;
    const n=notes[i%5];
    tone(n,2,.085,.035);tone(n*2,1.32,.021,.025);
  }
  function breathe(){
    if(!playing || document.hidden)return;
    const fundamental=[146.83,110,123.47,98][beat%4];
    tone(fundamental,12,.17,2.4);
    tone(fundamental*1.5,12,.10,2.8,2.4);
    tone(fundamental*2,10,.065,2,-3);
    tone(notes[[2,4,3,1,0,4,2,1][beat%8]],7,.075,.55);
    beat++;
  }
  // "On" is a preference. The waves only move when the audio context is running.
  function soundStatus(){
    speaker.setAttribute('aria-pressed',String(enabled));
    speaker.dataset.playing=String(playing);
    document.querySelector('#audio-state').textContent=enabled?'ON':'OFF';
  }
  function syncSound(){
    const audible=enabled && !document.hidden && audio?.state==='running';
    if(playing!==audible){
      playing=audible;
      clearInterval(timer);
      if(playing){
        bus.gain.cancelScheduledValues(audio.currentTime);
        bus.gain.setTargetAtTime(.42,audio.currentTime,.38);
        breathe();
        timer=setInterval(breathe,4800);
      }
    }
    soundStatus();
  }
  function startSound(){
    if(!enabled||document.hidden)return;
    clearTimeout(offTimer);
    try{
      if(!audio){
        const Context=window.AudioContext||window.webkitAudioContext;
        audio=new Context();
        bus=audio.createGain();
        bus.gain.value=.0001;
        bus.connect(audio.destination);
        audio.onstatechange=syncSound;
      }
      if(audio.state!=='running'){
        // A blocked resume may stay pending until a trusted user gesture.
        audio.resume().then(syncSound).catch(syncSound);
      }
      syncSound();
    }catch{
      enabled=false;
      syncSound();
    }
  }
  speaker.onclick=()=>{
    enabled=!enabled;
    if(enabled){
      startSound();
      if(!enabled)window.siteUI.toast(window.siteUI.word('noAudio'));
    }else{
      syncSound();
      if(!audio)return;
      bus.gain.cancelScheduledValues(audio.currentTime);
      bus.gain.setTargetAtTime(.0001,audio.currentTime,.058);
      offTimer=setTimeout(()=>{
        if(!enabled)audio.suspend().catch(()=>{});
      },400);
    }
  };
  function unlock(e){
    if(!enabled || playing || speaker.contains(e.target) || e.repeat || e.isComposing)return;
    startSound();
  }
  window.addEventListener('click',unlock,true);
  window.addEventListener('keydown',unlock,true);
  startSound();
  function highlight(i){
    if(hover===i)return;
    hover=i;
    lines.querySelectorAll('path').forEach(line=>line.classList.toggle('lit',line.dataset.indexes.split(' ').includes(''+i)));
    if(i>=0)bell(i);
  }
  anchors.forEach((a,i)=>{
    a.addEventListener('pointerenter',()=>highlight(i));
    a.addEventListener('pointerleave',()=>highlight(-1));
    a.addEventListener('focus',()=>highlight(i));
    a.addEventListener('blur',()=>highlight(-1));
    a.addEventListener('click',()=>{if(hover!==i)bell(i);highlight(-1);});
  });
  hero.addEventListener('pointermove',e=>{
    if(stopped||e.pointerType==='touch')return;
    const rect=hero.getBoundingClientRect();
    px=e.clientX-rect.left;py=e.clientY-rect.top;
    if(py<height*.76 && trails.length<46)trails.push({x:px,y:py,born:performance.now(),dx:random(-10,10),dy:random(-9,12),r:random(.4,1.45)});
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{px=py=-2000;});
  function shoot(x,y,now,length){
    if(meteors.length>=6)return;
    meteors.push({x,y,start:now,length,life:random(1050,1600),slope:random(.32,.58)});
  }
  hero.addEventListener('click',e=>{
    if(e.target.closest('a,button'))return;
    const rect=hero.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    bell(Math.max(0,Math.floor(x/width*5)));
    if(stopped)return;
    const now=performance.now();
    ripples.push({x,y,born:now});
    shoot(x+width*.12,Math.min(y-height*.03,height*.7),now,Math.min(width*.32,400));
    for(let i=0;i<15;i++){
      const a=i*2.3999,r=random(12,57);
      trails.push({x,y,born:now,dx:Math.cos(a)*r,dy:Math.sin(a)*r,r:random(1,2.35)});
    }
  });
  function dot(x,y,r,opacity){
    ctx.globalAlpha=Math.max(0,Math.min(1,opacity));
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  }
  function draw(now){
    frame=requestAnimationFrame(draw);
    if(now-last<1000/32)return;
    last=now;
    const active=px>=0&&py<height*.76;
    driftX+=((active?px/width-.5:0)*17-driftX)*.09;
    driftY+=((active?py/height-.5:0)*11-driftY)*.09;
    ctx.clearRect(0,0,width,height);ctx.fillStyle='#f1faff';
    for(const s of dust){
      const a=.52+.46*Math.sin(s.phase+now*.001*s.v);
      const x=s.x+driftX*s.r, y=s.y+driftY*s.r;
      dot(x,y,s.r,a);
      if(s.r>1.03){dot(x,y,s.r*2.25,a*.19);dot(x,y,s.r*4.8,a*.07);}
    }
    if(!nextShooting) nextShooting=now+900;
    if(now>nextShooting){
      shoot(random(.22,.95)*width,random(.06,.34)*height,now,Math.min(width*.22,350));
      nextShooting=now+random(5200,9800);
    }
    meteors=meteors.filter(s=>{
      const f=(now-s.start)/s.life;
      if(f>=1) return false;
      const brightness=Math.sin(Math.PI*f);
      const x=s.x-f*s.length,y=s.y+f*s.length*s.slope;
      const tail=s.length*.55*brightness;
      const g=ctx.createLinearGradient(x,y,x+tail,y-tail*s.slope);
      g.addColorStop(0,'#ffffff');g.addColorStop(.21,'#b7e1ffb5');g.addColorStop(1,'#8abfff00');
      ctx.globalAlpha=brightness;ctx.strokeStyle=g;ctx.lineWidth=1.28;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+tail,y-tail*s.slope);ctx.stroke();
      dot(x,y,1.4,brightness);dot(x,y,3.6,brightness*.26);
      return true;
    });
    trails=trails.filter(p=>{
      const f=(now-p.born)/700;if(f>=1)return false;
      dot(p.x+p.dx*f,p.y+p.dy*f,p.r*(1-f),1-f);
      return true;
    });
    ripples=ripples.filter(p=>{
      const f=(now-p.born)/900;if(f>=1)return false;
      ctx.globalAlpha=.75*(1-f);ctx.strokeStyle='#b7deff';ctx.lineWidth=.95;
      ctx.beginPath();ctx.arc(p.x,p.y,6+34*(1-(1-f)**3),0,Math.PI*2);ctx.stroke();
      return true;
    });
    if(active){
      const radius=Math.min(172,width*.18);
      for(const [x,y] of nodes){
        const distance=Math.hypot(px-x,py-y);
        if(distance>radius || distance<15)continue;
        ctx.globalAlpha=.46*(1-distance/radius);ctx.strokeStyle='#c2ecff';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke();
      }
      dot(px,py,3,.75);dot(px,py,8,.13);
    }
    ctx.globalAlpha=1;
  }
  if('IntersectionObserver' in window) new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();}).observe(hero);
  document.addEventListener('visibilitychange',()=>{
    sync();
    if(document.hidden){
      syncSound();
      if(audio)audio.suspend().catch(()=>{});
    }else startSound();
  });
  reduced.addEventListener?.('change',e=>{stopped=e.matches;sync();});
  if('ResizeObserver' in window)new ResizeObserver(layout).observe(hero);
  else window.addEventListener('resize',layout);
  layout();
})();
