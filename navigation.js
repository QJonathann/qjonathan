'use strict';
// A single field canvas survives page and language changes. The six ordinary
// HTML links remain usable without this enhancement and in separate tabs.
(()=>{
  const root=document.documentElement;
  const local=location.protocol==='file:';
  const pageKey=file=>file.split(/[.-]/)[0];
  const routed=Object.keys(pagePaths).length>0;
  const byPath=new Map(Object.entries(pagePaths).map(([file,path])=>[path,file]));
  const resolveFile=path=>routed?byPath.get(path.replace(/\/index\.html$/,'/')):path.split('/').pop()||'index.html';
  const initial=resolveFile(location.pathname);
  let current=initial, homeState, printing, activeTransition, serial=0;
  const motion=()=>!reduce.matches&&!btn.classList.contains('stopped');
  const all=(selector,node=document)=>Array.from(node.querySelectorAll(selector));
  const plots=()=>all('canvas[data-plot]').map(target=>({target}));
  const known=file=>Object.hasOwn(localViews,file);
  const expanded=()=>all('main details').map(d=>d.open);
  const address=(file,hash)=>local&&file!==initial?'#@'+file+(hash?':'+hash.slice(1):''):(pagePaths[file]||file)+hash;
  function route(){
    const match=local&&location.hash.match(/^#@([a-z-]+\.html)(?::([a-z-]+))?$/);
    if(match)return {file:match[1],hash:match[2]?'#'+match[2]:''};
    return {file:resolveFile(location.pathname),hash:location.hash};
  }
  function remember(){
    const anchor=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.42).pop();
    const state={file:current,y:scrollY,open:expanded(),section:anchor?.id,top:anchor?.getBoundingClientRect().top};
    if(hero)homeState=state;
    return state;
  }
  function setHistory(state,url,replace=false){
    try{
      const next=local&&url===initial?location.pathname:url;
      history[replace?'replaceState':'pushState'](state,'',next);
      return true;
    }catch{return false}
  }
  function restoreScroll(hash,saved){
    let top=saved?.y||0;
    const anchor=document.getElementById(saved?.section||hash.slice(1));
    if(anchor&&saved?.section)top=scrollY+anchor.getBoundingClientRect().top-saved.top;
    else if(anchor&&!saved)top=scrollY+anchor.getBoundingClientRect().top-header.offsetHeight;
    window.scrollTo({top:Math.max(0,top),behavior:'instant'});
  }
  function syncElement(element,source,contents=true){
    for(const a of Array.from(element.attributes))if(!source.hasAttribute(a.name))element.removeAttribute(a.name);
    for(const a of source.attributes)element.setAttribute(a.name,a.value);
    if(contents)element.replaceChildren(...source.childNodes);
  }
  function mount(file,hash,saved,expand,languageOnly){
    const doc=new DOMParser().parseFromString(localViews[file].replaceAll('<!--stroke-->',strokeHTML),'text/html');
    const next=selector=>doc.querySelector(selector);
    root.lang=doc.documentElement.lang;
    const metadata='title, meta[name="description"], meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"], link[rel="alternate"], script[type="application/ld+json"]';
    for(const el of all(metadata,document.head))el.remove();
    document.head.append(...all(metadata,doc.head));
    document.body.className=doc.body.className;
    toggle(false);
    for(const selector of ['.skip','.wordmark','#links','.language','.tools .pill','#menu','main','footer']){
      syncElement(select(selector),next(selector));
    }
    select('nav').setAttribute('aria-label',next('nav').getAttribute('aria-label'));
    btn.dataset.play=next('#pause').dataset.play;
    btn.dataset.pause=next('#pause').dataset.pause;
    current=file;
    for(const [i,d] of all('main details').entries())d.open=!!saved?.open?.[i];
    if(expand){
      const row=select('[data-project="'+expand+'"]');
      if(row)row.open=true;
    }
    select('main').classList.add('restored');
    all('main details[open]').forEach(d=>d.classList.add('restored'));
    preferences.bindPage();
    restoreScroll(hash,saved);
    if(expand&&(!saved||!saved.open?.[expand==="usv"?0:1])){
      const row=select('[data-project="'+expand+'"]');
      if(row)row.scrollIntoView({block:'center',behavior:'instant'});
    }
    attachPage();
    plotObserver.disconnect();
    const drawing=plots();
    for(const {target} of drawing)plotObserver.observe(target);
    renderPlots(drawing);
    if(languageOnly)language.focus({preventScroll:true});
    else{
      const focus=(expand&&select('[data-project="'+expand+'"] summary'))||document.getElementById(hash.slice(1))||select('main h1');
      if(focus){
        if(!focus.matches('summary'))focus.tabIndex=-1;
        focus.focus({preventScroll:true});
      }
    }
  }
  function pair(project){
    const parent=hero?select('[data-project="'+project+'"]'):select('.detail');
    if(!parent)return [];
    return [parent.querySelector(hero?'.entry-title':'h1'),parent.querySelector('figure')].filter(el=>el?.offsetWidth);
  }
  function mark(nodes){
    nodes.forEach((el,i)=>el.style.viewTransitionName=i?'signal-plot':'project-title');
  }
  function fade(node){
    node?.animate?.([{opacity:0},{opacity:1}],{duration:270,easing:'ease-out'});
  }
  function move(file,hash,fromHistory=null,mode='push'){
    if(!known(file))return;
    const oldKey=pageKey(current),nextKey=pageKey(file);
    const languageOnly=nextKey===oldKey;
    const backward=nextKey==='index'&&!languageOnly;
    const project=backward?oldKey:nextKey;
    const old=remember();
    const returning=backward&&hash==='#projekty';
    const previous=returning&&homeState?.section==='projekty'?homeState:null;
    const saved=fromHistory||(languageOnly?old:previous);
    const expand=backward&&(returning||fromHistory?.section==='projekty')?project:null;
    const swapPlot=!!expand||oldKey==='index'&&!languageOnly;
    const animate=motion()&&mode!=='initial';
    if(mode==='push'){
      setHistory(old,location.href,true);
      if(!setHistory({file},address(file,hash),languageOnly)){
        location.assign((pagePaths[file]||file)+hash);
        return;
      }
    }
    if(languageOnly)preferences.set('lang',file.includes('-pl.')?'pl':'en');
    const id=++serial;
    activeTransition?.skipTransition();
    activeTransition=null;
    root.classList.add('swapping');
    const before=swapPlot?pair(project):[];
    const change=()=>{
      if(id!==serial)return;
      mount(file,hash,saved,expand,languageOnly);
    };
    const cleanup=()=>{
      if(id!==serial)return;
      for(const node of all('[style*="view-transition-name"]'))node.style.removeProperty('view-transition-name');
      root.classList.remove('swapping','opening','closing');
      activeTransition=null;
    };
    if(animate&&swapPlot&&document.startViewTransition&&before.length===2){
      root.classList.add(backward?'closing':'opening');
      mark(before);
      const transition=document.startViewTransition(()=>{
        change();
        if(id===serial)mark(pair(project));
      });
      activeTransition=transition;
      transition.finished.then(cleanup,cleanup);
      return;
    }
    // A transform-based fallback also works in local files and older engines.
    const positions=before.map(el=>el.getBoundingClientRect());
    try{
      change();
      if(animate){
        fade(select('main'));
        if(swapPlot)pair(project).forEach((el,i)=>{
          const a=positions[i],b=el.getBoundingClientRect();
          if(!a||!b.width||!b.height)return;
          const transform='translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+a.width/b.width+','+a.height/b.height+')';
          el.animate?.([{transformOrigin:'0 0',transform},{transformOrigin:'0 0',transform:'none'}],{duration:650,easing:'cubic-bezier(.22,.75,.22,1)'});
        });
      }
    }finally{cleanup()}
  }

  // Print all the text, then restore exactly the previously open disclosures.
  addEventListener('beforeprint',()=>{
    if(printing)return;
    printing=all('main details:not(.project-row)').map(d=>[d,d.open]);
    for(const [d] of printing)d.open=true;
  });
  addEventListener('afterprint',()=>{
    for(const [d,open] of printing||[])d.open=open;
    printing=null;
  });
  document.addEventListener('click',event=>{
    event.target.closest('summary')?.parentElement.classList.remove('restored');
    const link=event.target.closest('a[href]');
    if(!link||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||link.hasAttribute('download')||link.target)return;
    const href=link.getAttribute('href');
    if(href.startsWith('#')){
      if(!local||current===initial)return;
      const section=document.getElementById(href.slice(1));
      if(!section)return;
      event.preventDefault();
      setHistory(remember(),location.href,true);
      setHistory({file:current},address(current,href));
      section.scrollIntoView({behavior:motion()?'smooth':'instant'});
      return;
    }
    const url=new URL(link.href,location.href),file=resolveFile(url.pathname);
    if(!known(file)||url.origin!==location.origin||url.protocol!==location.protocol)return;
    event.preventDefault();
    move(file,url.hash);
  },true);
  addEventListener('popstate',event=>{
    const {file,hash}=route();
    if(!known(file))return;
    if(file===current){
      if(!event.state&&hash&&!local)return;
      if(event.state?.open)all('main details').forEach((d,i)=>d.open=!!event.state.open[i]);
      restoreScroll(hash,event.state?.open?event.state:null);
      return;
    }
    move(file,hash,event.state?.open?event.state:null,'pop');
  });
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  const first=route();
  if(first.file!==current&&known(first.file))move(first.file,first.hash,null,'initial');
})();

