/* Project starfield, touch ripples and cover parallax. */
(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const atlas=$('.atlas'), map=$('#works'), sky=$('#project-sky'), ctx=sky.getContext('2d');
  if(!ctx)return;
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const tau=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const pointer={x:0,y:0,near:false};
  let w=0,h=0,clock=0,previous=0,frame=0,visible=!('IntersectionObserver' in window);
  let stars=[],dust=[],sparks=[],pulses=[],tilted=null,driftX=0,driftY=0,light=0;
  const paused=()=>window.skyMotion?.paused||document.hidden||document.body.classList.contains('locked');
  const dim=()=>paused()||reduce.matches;
  const ice='#c0e7ff', white='#fffaff', warm='#ffe5bc';
  function glow(x,y,r,tint,power){
    ctx.globalAlpha=clamp(power,0,1);
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,tint);g.addColorStop(.22,tint+'66');g.addColorStop(1,tint+'00');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function dot(x,y,r,opacity,color=white){
    ctx.globalAlpha=clamp(opacity,0,1);
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function star(x,y,r,a){
    glow(x,y,r*9,'#77bdff',a*.48);
    dot(x,y,r,a);
    ctx.globalAlpha=clamp(a*.83,0,1);
    ctx.fillRect(x-.38,y-4.6*r,.76,9.2*r);
    ctx.fillRect(x-3*r,y-.32,6*r,.64);
  }
  function resetTilt(){
    if(tilted){
      tilted.style.setProperty('--tilt-x','0deg');
      tilted.style.setProperty('--tilt-y','0deg');
      tilted=null;
    }
  }
  function leave(){
    pointer.near=false;
    resetTilt();
  }
  function size(){
    const width=sky.clientWidth,height=sky.clientHeight;
    if(!width||!height)return;
    const scale=Math.min(window.devicePixelRatio||1,2,Math.sqrt(3300000/(width*height)));
    if(w===width&&h===height&&sky.width===Math.round(w*scale))return;
    w=width;h=height;
    sky.width=Math.round(w*scale);sky.height=Math.round(h*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    leave();pulses=[];sparks=[];
    let seed=6133;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    stars=Array.from({length:Math.min(530,Math.round(w*h/1360))},(_,i)=>({
      x:rand()*w,y:rand()*h,r:i%29===0?1.36:.24+rand()**2*.87,
      depth:rand(),phase:rand()*tau,speed:.6+rand()*1.7
    }));
    dust=Array.from({length:clamp(Math.round(w*h/426),840,2400)},(_,i)=>({
      t:rand(),phase:rand()*tau,flow:.003+.008*rand(),band:i%3,
      offset:(rand()+rand()+rand()-1.5)*(.02+.105*rand()),
      size:.44+rand()**3*1.31,dx:0,dy:0
    }));
    if(visible)draw(0);
  }
  // The three layers cross at the main star, but each has a different speed and depth.
  function stream(dt){
    const time=clock, compact=w<=760, fade=1-Math.exp(-dt*7.5);
    const reach=clamp(w*.155,116,218);
    for(const p of dust){
      const t=(p.t+time*p.flow)%1, u=t-.5;
      const twist=Math.sin(u*9-time*.29+p.band*1.8)*(.022+Math.abs(u)*.075);
      let x=t*w, y=h*(.5-u*(compact ? .28 : .48)+twist+p.offset+
        .009*Math.sin(11*t+time*.42+p.phase));
      let vx=0,vy=0,charge=0;
      if(pointer.near){
        const a=x-pointer.x,b=y-pointer.y,dist=Math.sqrt(a*a+b*b);
        if(dist<reach){
          const f=(1-dist/reach)**2;
          // A soft vortex draws the stream behind and around the moving star.
          vx=(-a*.82-b*.96)*f;
          vy=(-b*.82+a*.96)*f;
          charge=f*1.75;
        }
      }
      for(const wave of pulses){
        const a=x-wave.x,b=y-wave.y,d=Math.sqrt(a*a+b*b)||1;
        const glow=Math.max(0,1-Math.abs(d-wave.radius)/64)*wave.strength;
        vx+=a/d*glow*32;vy+=b/d*glow*32;charge+=glow*1.6;
      }
      p.dx+=(vx-p.dx)*fade;p.dy+=(vy-p.dy)*fade;
      x+=p.dx+driftX*(.3+.2*p.band);y+=p.dy+driftY*(.3+.2*p.band);
      const a=Math.min(1,6*t,6*(1-t));
      const r=p.size*(1+.52*charge);
      ctx.fillStyle=p.band===0?'#92caff':p.band===1?'#dedfff':'#fff1d9';
      ctx.globalAlpha=a*Math.min(1,.35+.19*Math.sin(time*1.65+p.phase)+light*.21+.47*charge);
      ctx.fillRect(x,y,r,r);
    }
  }
  function draw(dt){
    if(!w||!h)return;
    const focus=map.dataset.choice==='all' ? 1 : (map.dataset.choice ? .55 : 0);
    light+=(focus-light)*(1-Math.exp(-dt*5));
    driftX+=((pointer.near?(pointer.x/w-.5)*34:0)-driftX)*.11;
    driftY+=((pointer.near?(pointer.y/h-.5)*29:0)-driftY)*.11;
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    glow(w*.5,h*.5,Math.min(325,w*.34),'#3276ae',.15+.24*light);
    if(pointer.near)glow(pointer.x,pointer.y,Math.min(w*.28,146),'#4890cd',.23);
    const nearby=[];
    for(const s of stars){
      const x=s.x+driftX*s.depth, y=s.y+driftY*s.depth;
      let a=.52+.34*Math.sin(clock*s.speed+s.phase);
      if(pointer.near){
        const d=Math.hypot(x-pointer.x,y-pointer.y);
        if(d<138&&d>9&&s.r>.48)nearby.push({x,y,d});
      }
      for(const wave of pulses){
        a+=Math.max(0,1-Math.abs(Math.hypot(x-wave.x,y-wave.y)-wave.radius)/58)*wave.strength;
      }
      if(s.r>1.2)star(x,y,s.r,a);else dot(x,y,s.r,a,ice);
    }
    stream(dt);
    for(const s of nearby.sort((a,b)=>a.d-b.d).slice(0,3)){
      const alpha=1-s.d/138;
      ctx.globalAlpha=.51*alpha;ctx.strokeStyle=ice;ctx.lineWidth=.82;
      ctx.beginPath();ctx.moveTo(pointer.x,pointer.y);ctx.lineTo(s.x,s.y);ctx.stroke();
      dot(s.x,s.y,1.8,alpha);glow(s.x,s.y,6,ice,.35*alpha);
    }
    sparks=sparks.filter(s=>{
      const f=(clock-s.born)/s.life;
      if(f>=1)return false;
      const advance=1-(1-f)**3;
      const x=s.x+s.vx*advance,y=s.y+s.vy*advance+f*f*8;
      const a=(1-f)**1.42;
      if(s.flare)star(x,y,s.r*a,a);else dot(x,y,s.r*a,a,s.tint);
      return true;
    });
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  }

  function animate(time){
    frame=requestAnimationFrame(animate);
    if(previous&&time-previous<(pointer.near||pulses.length?12:30))return;
    const dt=previous?Math.min(.055,(time-previous)/1000):.016;
    previous=time;clock+=dt;
    for(const wave of pulses){
      const f=Math.min(1,(clock-wave.start)/1.65);
      wave.radius=7+wave.limit*(1-(1-f)**2);
      wave.strength=1-f;
    }
    pulses=pulses.filter(p=>p.strength>0);
    draw(dt);
  }
  function sync(){
    cancelAnimationFrame(frame);
    frame=previous=0;
    const run=visible&&!dim();
    atlas.classList.toggle('in-view',run);
    if(!run){
      leave();sparks=[];pulses=[];
      driftX=driftY=0;
      for(const p of dust)p.dx=p.dy=0;
      if(visible)draw(0);
    }else{size();frame=requestAnimationFrame(animate);}
  }
  function sprinkle(x,y,n,reach){
    for(let i=0;i<n&&sparks.length<110;i++){
      const angle=Math.random()*tau, velocity=(.22+.78*Math.random())*reach;
      sparks.push({x,y,vx:Math.cos(angle)*velocity,vy:Math.sin(angle)*velocity,
        born:clock,life:.37+Math.random()*.65,r:.48+Math.random()*1.29,
        flare:Math.random()<.08,tint:Math.random()<.27?warm:ice});
    }
  }
  function move(e){
    if(dim()||!visible)return;
    const rect=sky.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    const tracked=fine.matches&&e.pointerType!=='touch';
    if(!pointer.near){pointer.x=x;pointer.y=y;}
    const dx=x-pointer.x,dy=y-pointer.y;
    const dist=Math.hypot(dx,dy);
    if(dist>2){
      for(let j=0;j<Math.min(8,Math.ceil(dist/7));j++){
        const f=Math.random();sprinkle(x-dx*f,y-dy*f,1,18);
      }
    }
    pointer.x=x;pointer.y=y;pointer.near=true;
    if(!tracked)return;
    const cover=e.target.closest('.work');
    if(tilted!==cover)resetTilt();
    if(cover){
      const b=cover.getBoundingClientRect();
      tilted=cover;
      const u=clamp((e.clientX-b.left)/b.width-.5,-.5,.5);
      const v=clamp((e.clientY-b.top)/b.height-.5,-.5,.5);
      cover.style.setProperty('--tilt-x',(-16*v).toFixed(2)+'deg');
      cover.style.setProperty('--tilt-y',(21*u).toFixed(2)+'deg');
    }
  }
  atlas.addEventListener('pointermove',move,{passive:true});
  atlas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')move(e);},{passive:true});
  atlas.addEventListener('pointerleave',leave);
  atlas.addEventListener('pointercancel',leave);
  atlas.addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave();});
  atlas.addEventListener('click',e=>{
    if(dim()||e.target.closest('[data-project]'))return;
    const rect=sky.getBoundingClientRect();
    let x=e.clientX-rect.left,y=e.clientY-rect.top;
    const source=e.target.closest('button');
    if(source){
      const b=source.getBoundingClientRect();x=b.left+b.width/2-rect.left;y=b.top+b.height/2-rect.top;
    }
    pulses.push({x,y,start:clock,radius:6,strength:1,limit:Math.min(580,Math.max(w*.52,h*.45))});
    if(pulses.length>3)pulses.shift();
    sprinkle(x,y,44,Math.min(150,w*.21));
  });
  if('ResizeObserver' in window)new ResizeObserver(size).observe(sky);
  window.addEventListener('resize',size);
  window.addEventListener('scroll',leave,{passive:true});
  window.addEventListener('blur',leave);
  reduce.addEventListener?.('change',sync);
  if('MutationObserver' in window)new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;sync();
  }).observe(atlas);
  document.addEventListener('visibilitychange',sync);
  size();sync();
})();
