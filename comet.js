/* One viewport-relative pointer for the page and modal dialogs. */
(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const root=document.documentElement, layer=$('#cursor-layer'), sheet=$('#sheet');
  const comet=$('#comet'), wake=['#tail-haze','#tail-silk','#tail-thread','#tail-dust'].map($);
  const fine=matchMedia('(any-hover:hover) and (any-pointer:fine)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const colors=matchMedia('(forced-colors: active)');
  const pointer={x:0,y:0};
  let frame=0,previous=0,tail=[],active=false;
  const disabled=()=>!fine.matches||reduced.matches||colors.matches||document.hidden||window.skyMotion?.paused;
  function clearWake(){
    tail=[];previous=0;
    for(const line of wake)line.setAttribute('d','');
  }
  function hide(){
    if(!active)return;
    active=false;
    root.classList.remove('comet-on');
    cancelAnimationFrame(frame);
    frame=0;clearWake();
  }
  // A damped chain gives the comet a long stroke in motion and no tail at rest.
  function trace(dt){
    if(!tail.length)return;
    const first=tail[0];first.x=pointer.x;first.y=pointer.y;
    const follow=1-Math.exp(-dt*42);
    let span=0;
    for(let i=1;i<tail.length;i++){
      const p=tail[i],lead=tail[i-1];
      p.x+=(lead.x-p.x)*follow;p.y+=(lead.y-p.y)*follow;
      span+=Math.hypot(lead.x-p.x,lead.y-p.y);
    }
    if(span<.45){clearWake();return;}
    const pen=(points)=>points.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1)).join('');
    const power=Math.min(1,span/72);
    const strings=[pen(tail),pen(tail.slice(0,10)),pen(tail.map((p,i)=>({
      x:p.x+Math.sin(i*.31)*7*power,y:p.y+Math.sin(i*.29)*10*power
    })))];
    // Pinpoints widen and fade towards the tip of the trail.
    strings.push(tail.slice(3).map((p,i)=>{
      const spread=power*(3+i*.63);
      return 'M'+(p.x+Math.sin(i*3.73)*spread).toFixed(1)+' '+
        (p.y+Math.cos(i*2.41)*spread).toFixed(1)+'h.01';
    }).join(''));
    wake.forEach((el,i)=>{
      el.setAttribute('d',strings[i]);
      el.setAttribute('opacity',power*[.45,.89,.48,.68][i]);
    });
  }
  // Stop requesting frames as soon as the tail catches the pointer.
  function animate(time){
    frame=0;
    if(disabled()){hide();return;}
    const dt=previous?Math.min(.06,(time-previous)/1000):.016;
    previous=time;
    trace(dt);
    if(tail.length)frame=requestAnimationFrame(animate);
  }
  function move(e){
    if(disabled() || e.pointerType==='touch'||e.buttons ||
       e.target.closest?.('iframe,input,textarea,select,[contenteditable="true"]')){
      hide();return;
    }
    const x=e.clientX,y=e.clientY;
    if(!Number.isFinite(x+y))return;
    if(!active || Math.hypot(x-pointer.x,y-pointer.y)>Math.max(360,innerWidth*.46)){
      pointer.x=x;pointer.y=y;clearWake();
    }
    if(!tail.length && (x!==pointer.x || y!==pointer.y)){
      tail=Array.from({length:17},()=>({x:pointer.x,y:pointer.y}));
    }
    pointer.x=x;pointer.y=y;
    const art=!!e.target.closest?.('.work .art');
    comet.style.transform='translate3d('+x+'px,'+y+'px,0)';
    comet.classList.toggle('reverse',x>innerWidth-146);
    comet.classList.toggle('over-art',art);
    comet.classList.toggle('action',!!e.target.closest?.('a,button,summary'));
    layer.classList.toggle('reading',!e.target.closest?.('#sky,.atlas'));
    if(!active){
      active=true;
      root.classList.add('comet-on');
    }
    if(!frame&&tail.length)frame=requestAnimationFrame(animate);
  }
  function sync(){
    hide();
    // Native dialogs live in the top layer. Their pointer must live there too.
    const host=sheet.open?sheet:document.body;
    if(layer.parentElement!==host)host.append(layer);
  }
  window.addEventListener('pointermove',move,{passive:true,capture:true});
  window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')hide();},{passive:true,capture:true});
  window.addEventListener('pointerout',e=>{
    if(!e.relatedTarget || e.relatedTarget.tagName==='IFRAME')hide();
  },true);
  window.addEventListener('pointercancel',hide,true);
  window.addEventListener('keydown',hide,true);
  window.addEventListener('blur',hide);
  window.addEventListener('resize',hide);
  window.addEventListener('scroll',()=>{
    comet.classList.remove('over-art','action');
  },{passive:true,capture:true});
  document.addEventListener('visibilitychange',hide);
  for(const query of [fine,reduced,colors])query.addEventListener?.('change',hide);
  if('MutationObserver' in window){
    const watch=new MutationObserver(sync);
    watch.observe(sheet,{attributes:true,attributeFilter:['open']});
    watch.observe(document.body,{attributes:true,attributeFilter:['class']});
  }
})();
