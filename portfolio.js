/* Map the four projects to three design fields. Only the labels are translated. */
window.createPortfolio = ({projects, papers, word, t, text, safe, icon, byline, link, openProject}) => {
  const root = document.getElementById('works');
  const img = (file,cls) => '<img alt="" draggable="false" loading="lazy" src="assets/art/'+safe(file)+'.webp" class="'+cls+'">';
  const directions = ['interaction','systems','service'];
  // Coordinates in the orbit's 500 unit viewbox. Rays turn towards each cover.
  const places = {
    mindgate:   [107, 82, '80 50 15 50 -15 80', -4],
    ferry:      [393, 82, '420 50 485 50 515 80', -4],
    echovision: [393,418, '420 450 485 450 515 420',504],
    slope:      [107,418, '80 450 15 450 -15 420',504]
  };
  const paths=projects.map(p=>{
    const [x,y,bend,end] = places[p.id];
    const d='M250 250 L'+x+' '+y;
    const edge=(mode,coords)=>'<g class="'+mode+'"><path class="ray" d="'+coords+'"/><path class="light-trail" pathLength="100" d="'+coords+'"/></g>';
    return '<g class="route '+p.area+'" data-route="'+p.id+'">'+
      edge('rays',d+' '+bend)+edge('up-down',d+' V'+end)+
      '<g transform="translate('+x+' '+y+')"><circle class="aura" r="16"/><circle class="junction" r="3.2"/>'+
      '<use class="waystar" href="#shine" x="-11" y="-11" width="22" height="22"/></g></g>';
  }).join('');
  const rings = `
    <svg viewBox="0 0 500 500" aria-hidden="true" class="orbit">
      <g fill="none">
        <circle cx="250" cy="250" r="221" stroke="#a4d3ff" stroke-opacity=".27"/>
        <circle class="ticks" cx="250" cy="250" r="211" stroke="#b3ddff" stroke-opacity=".63" stroke-dasharray="1 8.56" stroke-linecap="round"/>
        <circle cx="250" cy="250" r="122" stroke="#70caff" stroke-opacity=".32"/>
        <g class="sectors" stroke-width="3.25" stroke-linecap="round">
          <circle class="interaction" cx="250" cy="250" r="193" transform="rotate(-146 250 250)" stroke-dasharray="377 840"/>
          <circle class="systems" cx="250" cy="250" r="193" transform="rotate(-26 250 250)" stroke-dasharray="377 840"/>
          <circle class="service" cx="250" cy="250" r="193" transform="rotate(94 250 250)" stroke-dasharray="377 840"/>
        </g>
        ${paths}
        <g class="orbit-light outer">
          <path d="M170 44 A221 221 0 0 1 250 29" stroke="#bceaff" opacity=".46"/>
          <circle cx="250" cy="29" r="3.4"/><use href="#shine" x="240" y="19" width="20" height="20"/>
        </g>
        <g class="orbit-light inner">
          <path d="M325 346 A122 122 0 0 0 372 250" stroke="#e4dfff" opacity=".45"/>
          <circle cx="372" cy="250" r="2.6"/>
        </g>
      </g>
    </svg>`;
  let pinned = '', preview = '';
  function render(){
    preview='';
    root.innerHTML = '<div class="orbit-map">'+rings+
      directions.map(d=>'<button type="button" class="sector '+d+'" data-field="'+d+'" aria-pressed="false">'+word(d)+'</button>').join('')+
      '<button id="insight" aria-pressed="false" aria-label="'+word('insight')+' · '+word('illuminate')+'">'+
        icon('shine')+'<span>'+word('insight')+'</span></button></div>'+
      projects.map((p,i) =>
        '<button id="work-'+i+'" class="work '+safe(p.id)+'" data-project="'+i+'" aria-haspopup="dialog">'+
        '<span class="art"><span class="stage">'+img(p.id,'main-art')+
        (p.id==='mindgate' ? img('mindgate-play','second-art') : p.id==='ferry' ? img('ferry-app','second-art') : '')+'</span></span>'+
        '<span class="work-title">'+text(p.title)+icon('plus')+'</span>'+
        '<span class="work-type">'+text(p.category).split(' · ')[0]+'</span></button>'
      ).join('');
    const core = document.getElementById('insight');
    const fields = [...root.querySelectorAll('[data-field]')];
    const covers = [...root.querySelectorAll('[data-project]')];
    const routes = [...root.querySelectorAll('[data-route]')];
    function paint(){
      const choice=preview || pinned;
      const project=projects.find(p=>p.id===choice);
      const area=project ? project.area : choice;
      root.classList.toggle('lit',choice==='all');
      root.dataset.choice=choice;
      if(area && area!=='all')root.dataset.area=area;
      else delete root.dataset.area;
      core.setAttribute('aria-pressed',pinned==='all');
      fields.forEach(b=>b.setAttribute('aria-pressed',b.dataset.field===pinned));
      const bright=p=>choice==='all' || (project ? choice===p.id : area===p.area);
      covers.forEach(b=>b.classList.toggle('bright',bright(projects[Number(b.dataset.project)])));
      routes.forEach((r,i)=>r.classList.toggle('bright',bright(projects[i])));
    }
    function bind(button,id,open){
      const activate=()=>{ preview=id;paint(); };
      const clear=()=>{ if(preview===id){preview='';paint();} };
      button.onpointerenter=e=>{if(e.pointerType!=='touch')activate();};
      if(open)button.onpointerdown=e=>{if(e.pointerType==='touch')activate();};
      button.onpointerleave=button.onblur=button.onpointercancel=clear;
      button.onfocus=()=>{if(button.matches?.(':focus-visible'))activate();};
      button.onclick=()=>{
        preview='';
        if(open){paint();open();return;}
        pinned=pinned===id?'':id;
        paint();
      };
    }
    bind(core,'all');
    fields.forEach(b=>bind(b,b.dataset.field));
    covers.forEach(b=>{
      const i=Number(b.dataset.project);
      bind(b,projects[i].id,()=>openProject(i));
    });
    root.onkeydown=e=>{
      if(e.key==='Escape'){preview=pinned='';paint();}
    };
    paint();
  }
  function pages(p){
    let output='';
    for(let i=1;i<=p.pages;i+=2){
      let pair='';
      for(let n=i;n<=Math.min(i+1,p.pages);n++){
        const path = 'assets/projects/'+safe(p.id)+'-'+n+'.webp';
        const label = text(p.title)+' · '+word('page').replace('{n}',n);
        pair += '<a href="'+path+'" target="_blank" rel="noopener" aria-label="'+word('workDetail')+' · '+label+'">'+
          '<img alt="'+label+'" src="'+path+'" width="1833" height="1296" decoding="async" loading="'+(n<3?'eager':'lazy')+'"></a>';
      }
      output+='<div class="spread">'+pair+'</div>';
    }
    return '<div class="plates">'+output+'</div>';
  }
  function video(p){
    if(!p.youtube)return '';
    const id=encodeURIComponent(p.youtube);
    return '<div class="video-block"><iframe width="910" height="512" src="https://www.youtube.com/embed/'+id+'" title="'+safe(p.videoTitle)+'" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>'+
      '<a class="text-action" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v='+id+'">'+icon('link')+word('watch')+'</a></div>';
  }
  function relatedResearch(project){
    const entries = papers.filter(p => p.projectCitation?.project === project.id);
    if(!entries.length)return '';
    const items = entries.map(p => {
      const ref = p.projectCitation;
      // Follow the English CV, with the conference name in italics and the city in roman type.
      const venue = t(p.venue);
      const split = venue.lastIndexOf(', ');
      const meeting = (ref.venuePrefix || '') + (split < 0 ? venue : venue.slice(0,split));
      const city = split < 0 ? '' : venue.slice(split);
      const award = ref.showAward ? '<span class="citation-award">'+text(p.note)+'</span>; ' : '';
      const preprint = ref.preprint ? 'Available at <em>'+safe(ref.preprint)+'</em>; ' : '';
      const status = ref.status ? safe(ref.status)+'; ' : '';
      const doi = p.url ? ' '+link(p.url,text(ref.linkText || p.url),'citation-link')+'.' : '';
      return '<li>'+byline(p.authors)+' ('+text(p.year)+'). '+text(p.title)+'. '+
        award+preprint+status+'presented at <em>'+safe(meeting)+'</em>'+safe(city)+'.'+doi+'</li>';
    }).join('');
    return '<section class="project-research" aria-labelledby="related-heading">'+
      '<h3 id="related-heading">'+text(word('relatedResearch'))+'</h3>'+
      '<ul lang="en" role="list">'+items+'</ul></section>';
  }
  function detail(index){
    const p=projects[index];
    return '<div class="project-intro"><p class="lead">'+text(p.lead)+'</p><p>'+text(p.body)+'</p></div>'+
      relatedResearch(p)+pages(p)+video(p)+
      '<button class="text-action" id="next-work">'+word('nextWork')+' · '+text(projects[(index+1)%projects.length].title)+'</button>';
  }
  return {render,detail};
};
