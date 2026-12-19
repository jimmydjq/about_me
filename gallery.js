/* All six small photographs share a single, stable frame. Only opacity changes. */
window.createGallery = function createGallery(photos, t, word) {
  const frame = document.getElementById('photo');
  const strip = document.getElementById('photo-tabs');
  const toggle = document.getElementById('play-photos');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cache = [];
  let current = 0, target = 0, request = 0;
  let automatic = !reduced.matches, timer, onScreen = false, covered = false;
  const slides = photos.map(([file], i) => {
    const img = document.createElement('img');
    img.decoding = 'async';
    img.draggable = false;
    img.dataset.origin = file;
    img.className = i ? 'slide' : 'slide visible';
    img.setAttribute('aria-hidden', i !== 0);
    frame.append(img);
    return img;
  });
  function prepare(i) {
    if (cache[i]) return cache[i];
    const img = slides[i];
    cache[i] = new Promise(resolve => {
      img.onload = async () => {
        try { await img.decode?.(); } catch { /* Safari can discard a decode when backgrounded. */ }
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = 'assets/' + photos[i][0] + '.webp';
    });
    return cache[i];
  }
  const dots = photos.map((_, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.photo = i;
    btn.onclick = () => select(i);
    strip.append(btn);
    return btn;
  });
  function localize() {
    toggle.dataset.label = automatic ? 'pausePhotos' : 'playPhotos';
    toggle.setAttribute('aria-label', word(toggle.dataset.label));
    toggle.title = word(toggle.dataset.label);
    toggle.dataset.playing = String(automatic);
    dots.forEach((dot,i) => {
      const label = t(photos[i][1]);
      dot.setAttribute('aria-label', (i+1) + ' / ' + photos.length + ' · ' + label);
      dot.setAttribute('aria-pressed', i === current);
      slides[i].alt = label;
    });
  }
  function schedule() {
    clearTimeout(timer);
    if (automatic && onScreen && !covered && !document.hidden && photos.length > 1) {
      timer = setTimeout(() => select(target + 1), 6000);
    }
  }
  async function select(i) {
    clearTimeout(timer);
    const ticket = ++request;
    target = (i + photos.length) % photos.length;
    const next = target;
    const ready = await prepare(next);
    if (ticket !== request) return;
    if (ready && current !== next) {
      slides.forEach((img, j) => {
        img.classList.toggle('last', j === current);
        img.classList.toggle('visible', j === next);
        img.setAttribute('aria-hidden', j !== next);
      });
      current = next;
      localize();
    }
    schedule();
  }
  // Decode ahead of the first visit. Keep the current frame until the requested one is ready.
  prepare(0);
  if ('IntersectionObserver' in window) {
    const preload = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      slides.forEach((_,i) => prepare(i));
      preload.disconnect();
    }, { rootMargin:'640px' });
    preload.observe(frame);
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting && entry.intersectionRatio >= .3;
      schedule();
    },{threshold:[0,.3]}).observe(frame);
  } else {
    onScreen = true;
    slides.forEach((_,i) => prepare(i));
    schedule();
  }
  const setAuto = value => { automatic = value; localize(); schedule(); };
  toggle.onclick = () => setAuto(!automatic);
  reduced.addEventListener?.('change', e => setAuto(!e.matches));
  document.addEventListener('visibilitychange',schedule);
  let start, swipedAt = -Infinity;
  frame.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
    clearTimeout(timer);
  }, {passive:true});
  frame.addEventListener('touchend', e => {
    if(!start) { schedule(); return; }
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>32 && Math.abs(dx)>Math.abs(dy)*1.2){
      swipedAt=performance.now();
      select(target+(dx<0?1:-1));
    } else schedule();
  },{passive:true});
  frame.addEventListener('touchcancel',()=>{start=null;schedule();},{passive:true});
  frame.onclick=()=>{ if(performance.now()-swipedAt>350)select(target+1); };
  frame.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      select(target+(e.key==='ArrowLeft'?-1:1));
    }
  };
  return {localize, cover(value){ covered=value; schedule(); }};
};
