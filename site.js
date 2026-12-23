/* Small, build-free renderer. All editable copy lives in content.js and papers.js. */
(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const sections = $$('.stories > .page').map(section => section.id);
  const locales = ['sc', 'tc', 'en'];
  const data = window.SITE;
  const sheet = $('#sheet');
  let locale = locales.indexOf('en'), selection = 'all', currentProject = 0;
  try {
    const saved = localStorage.getItem('preferredLang');
    if (locales.includes(saved)) locale = locales.indexOf(saved);
  } catch {}
  // A language-specific link opens once without changing a visitor's saved preference.
  const requested = new URLSearchParams(location.search).get('lang');
  if (locales.includes(requested)) locale = locales.indexOf(requested);
  const t = v => Array.isArray(v) ? v[locale] : v;
  const word = id => t(data.text[id]);
  const safe = raw => String(raw ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const text = v => safe(t(v));
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
  const link = (url, title, cls = '') => '<a class="'+cls+'" target="_blank" rel="noopener noreferrer" href="'+safe(t(url))+'">'+title+'</a>';
  const jump = (id, cls = '') => '<a class="'+cls+'" href="#'+id+'" data-i="'+id+'">'+word(id)+'</a>';
  const stars = $('#stars');
  $('#inner-nav').innerHTML = sections.map(id => jump(id)).join('');
  sections.forEach((id, i) => {
    const anchor = document.createElement('a');
    anchor.className = 'star';
    anchor.href = '#'+id;
    anchor.innerHTML = '<span class="beacon" aria-hidden="true"><i></i>'+icon('shine')+'</span><span class="star-name" data-i="'+id+'"></span>';
    anchor.style.setProperty('--delay', (-i * 1.82) + 's');
    stars.append(anchor);
  });
  const toast = msg => {
    const el = $('#notice');
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(()=> el.classList.remove('on'), 2000);
  };
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); toast(word('copied')); }
    catch {
      const aux = document.createElement('textarea');
      aux.className = 'clipboard';
      aux.value = value;
      document.body.append(aux);
      aux.select();
      let success = false;
      try { success = document.execCommand('copy'); } catch {}
      aux.remove();
      if(success) toast(word('copied'));
      else window.prompt(word('copyFailed'),value);
    }
  }

  // Use only the dates supplied. Undated videos follow the dated coverage.
  const coverage = data.press.map(p => {
    const date = p.date || '';
    const sortKey = /^\d{4}\.\d{1,2}(?:\.\d{1,2})?$/.test(date)
      ? date.split('.').map(part=>part.padStart(2,'0')).join('-') : '';
    return {...p, sortKey};
  }).sort((a,b)=>b.sortKey.localeCompare(a.sortKey));
  const gallery = window.createGallery(data.photos,t,word);
  const portfolio = window.createPortfolio({
    projects:data.projects, papers:window.PAPERS, word,t,text,safe,icon,byline,link,
    openProject:index=>showSheet('project',index)
  });

  // Keep the same photograph, filter and scroll context across language changes.
  function translate(update) {
    document.documentElement.lang = ['zh-Hans','yue-Hant-HK','en'][locale];
    document.body.dataset.language = locales[locale];
    document.title = word('name');
    $('meta[name="description"]').content = word('name')+' | '+word('bio1').replace(/([。.]).*$/, '$1');
    $$('[data-locale]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.locale === locales[locale]));
    $$('[data-i]').forEach(n=>n.textContent = word(n.dataset.i));
    $$('[data-label]').forEach(n=>n.setAttribute('aria-label',word(n.dataset.label)));
    const slogan = word('slogan');
    $$('#slogan span').forEach((part,i)=>part.textContent = slogan[i]);
    $('#slogan').setAttribute('aria-label',slogan.join(locales[locale]==='en'?' ':'，'));
    $('#scholar').href = data.scholar;
    $('#email').textContent = data.email;
    $('#email').href = 'mailto:'+data.email;
    $('#profiles').innerHTML = data.profiles.map(([label,url])=>link(url,text(label))).join('');
    gallery.localize();
    renderPapers();
    portfolio.render();
    $('#press').innerHTML = coverage.map(p => {
      const date = p.sortKey ? '<time datetime="'+p.sortKey+'">'+text(p.date)+'</time>' : '';
      return link(p.url,date+'<span class="headline">'+text(p.title)+'</span>','press-item');
    }).join('');
    if(update && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      for(const target of $$('.identity, .star-name, .stories')){
        target.animate?.([{opacity:.43},{opacity:1}],{duration:270,easing:'ease-out'});
      }
    }
  }
  $$('.languages button').forEach(b=>b.addEventListener('click',()=>{
    if (b.dataset.locale === locales[locale]) return;
    const ref = $$('.page, #sky, .paper, .press-item, .work').filter(el => {
      const rect = el.getBoundingClientRect();
      return rect.top <= innerHeight*.38 && rect.bottom > innerHeight*.38;
    }).pop();
    const before = ref?.getBoundingClientRect().top;
    const storyIndex = $$('.press-item').indexOf(ref);
    locale = locales.indexOf(b.dataset.locale);
    try { localStorage.setItem('preferredLang',locales[locale]); } catch {}
    if(locales.includes(requested)){
      const url = new URL(location.href);
      url.searchParams.set('lang',locales[locale]);
      try { history.replaceState(history.state,'',url); } catch {}
    }
    translate(true);
    if(ref && ref.id !== 'sky') {
      let next = ref;
      if(storyIndex >= 0) next = $$('.press-item')[storyIndex];
      else if(!ref.isConnected) next = ref.dataset.index ? $('.paper[data-index="'+ref.dataset.index+'"]') : $('#'+ref.id);
      if(next) window.scrollBy(0,next.getBoundingClientRect().top-before);
    }
    updateBar();
  }));

  // Preserve the original author order and the two English bylines used in the CV.
  function byline(authors) {
    return text(authors).replace(/董嘉[骐騏]|Dong, J\.(?: J\.)?/g,'<strong>$&</strong>');
  }
  function renderPapers(){
    // Keep the original index for language switches, even when items move in the list.
    const entries = window.PAPERS.map((p,i)=>({p,i,date:String(p.sortDate || p.year)}))
      .sort((a,b)=>b.date.localeCompare(a.date));
    const blocks = [['conference','presentations'],['journal','researchArticle']];
    $('#papers').innerHTML=blocks.map(([kind,heading])=>{
      const rows = entries.map(({p,i}) => {
        if(p.kind!==kind) return '';
        const src = p.url ? link(p.url,icon('link')+word('paperLink'),'paper-link') : '';
        return '<article class="paper" data-index="'+i+'"><time>'+p.year+'</time><div>'+
          '<p class="byline">'+byline(p.authors)+'</p>'+
          '<h4 class="paper-title">'+text(p.title)+'</h4>'+
          '<p class="venue">'+text(p.venue)+'</p>'+
          '<div class="paper-meta"><span>'+text(p.note)+'</span>'+src+'</div></div></article>';
      }).join('');
      return '<section class="paper-group" data-kind="'+kind+'"'+(selection==='all'||selection===kind?'':' hidden')+'>'+
        '<h3>'+word(heading)+'</h3>'+rows+'</section>';
    }).join('');
  }
  $$('.filters button').forEach(btn=>btn.onclick=()=>{
    selection = btn.dataset.filter;
    $$('.filters button').forEach(b=>b.setAttribute('aria-pressed', b===btn));
    $$('.paper-group').forEach(group=>group.hidden=selection!=='all' && selection!==group.dataset.kind);
  });
  $('#copy-mail').onclick=()=>copy(data.email);
  const openButton=$('#open-menu');
  function showSheet(type, index){
    sheet.className = type;
    const content=$('#sheet-body');
    const title=$('#sheet-title');
    if(type==='menu'){
      title.textContent = word('menu');
      content.innerHTML = '<nav>'+sections.map(id=>jump(id)).join('')+'</nav>'+
        '<button class="text-action" data-open="cv">'+icon('book')+word('cv')+'</button>'+
        '<button class="text-action" id="motion">'+icon('shine')+word(window.skyMotion.paused?'motion':'quiet')+'</button>';
      $('#motion').onclick=()=>{
        window.skyMotion.toggle();
        $('#motion').innerHTML=icon('shine')+word(window.skyMotion.paused?'motion':'quiet');
      };
    } else if(type==='cv'){
      title.textContent = word('cv');
      content.innerHTML='<p class="cv-name">'+word('name')+' · '+word('otherName')+'</p>'+
        '<a class="cv-mail" href="mailto:'+safe(data.email)+'">'+safe(data.email)+'</a>'+
        Object.entries(data.cv).map(([name,items])=>
          '<h3 id="cv-'+name+'">'+word(name)+'</h3><dl>'+items.map(([date,detail,school])=>{
            const logo=school ? '<img class="school-mark" src="assets/'+safe(school)+'.png" alt="" width="46" height="46">' : '';
            return '<div><dt>'+text(date)+'</dt><dd>'+logo+'<span>'+text(detail)+'</span></dd></div>';
          }).join('')+'</dl>').join('');
    } else if(type==='project'){
      currentProject=index;
      title.textContent=t(data.projects[index].title);
      content.innerHTML=portfolio.detail(index);
      $('#next-work').onclick=()=>showSheet('project',(currentProject+1)%data.projects.length);
    }
    if(!sheet.open){
      document.body.classList.add('locked');
      gallery.cover(true);
      sheet.showModal();
    }
    sheet.scrollTop=0;
    $('#close').focus({preventScroll:true});
  }
  document.addEventListener('click',e=>{
    const opener=e.target.closest('[data-open]');
    if(opener)showSheet(opener.dataset.open);
    const a=e.target.closest('a[href^="#"]');
    if(!a)return;
    const destination=$(a.getAttribute('href'));
    if(!destination)return;
    e.preventDefault();
    if(sheet.open)sheet.close();
    const href=a.getAttribute('href');
    if(location.hash!==href){
      try { history.pushState(null,'',href); } catch { location.hash=href; }
    }
    destination.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    destination.setAttribute('tabindex','-1');
    destination.focus({preventScroll:true});
  });
  openButton.onclick=()=>showSheet('menu');
  $('#close').onclick=()=>sheet.close();
  sheet.addEventListener('close',()=>{
    if(sheet.open)return;
    if(sheet.className==='project') $('#sheet-body').replaceChildren();
    document.body.classList.remove('locked');
    gallery.cover(false);
  });
  sheet.onclick=e=>{
    if(e.target!==sheet)return;
    const box=sheet.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)sheet.close();
  };
  function updateBar(){
    const inside=window.scrollY>$('#sky').offsetHeight*.78;
    $('#bar').classList.toggle('solid',window.scrollY>55);
    $('#bar').classList.toggle('inside',inside);
    if(!inside) return;
    let active=sections.filter(id=>$('#'+id).getBoundingClientRect().top<innerHeight*.36).pop();
    if(innerHeight + window.scrollY > document.documentElement.scrollHeight-5) active='contact';
    $$('#inner-nav a').forEach(a=>a.classList.toggle('here',a.hash==='#'+active));
  }
  translate(false);
  addEventListener('scroll',updateBar,{passive:true});
  addEventListener('resize',updateBar);
  updateBar();
  addEventListener('load',()=>{
    if(location.hash==='#education'||location.hash==='#awards'){
      showSheet('cv');
      $('#cv-'+location.hash.slice(1))?.scrollIntoView({block:'center'});
    }else if(location.hash==='#video') $('#media').scrollIntoView();
  });
  window.siteUI={toast,word};
})();
