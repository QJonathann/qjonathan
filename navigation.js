'use strict';
// A single field canvas survives page and language changes. The six ordinary
// HTML links remain usable without this enhancement and in separate tabs.
(()=>{
  const root=document.documentElement;
  const local=location.protocol==='file:';
  const pageKey=file=>file.split(/[.-]/)[0];
  // The hosting root follows the script, including on nested project pages.
  const base=new URL('.',document.currentScript.src);
  const slugs={
  "o-mnie": [
    "about",
    "pl/o-mnie"
  ],
  "projekty": [
    "projects",
    "pl/projekty"
  ],
  "droga": [
    "experience",
    "pl/doswiadczenie"
  ],
  "wiecej": [
    "more",
    "pl/pozostale"
  ],
  "kontakt": [
    "contact",
    "pl/kontakt"
  ]
};
  const paths=Object.keys(pagePaths).length?pagePaths:Object.fromEntries(Object.entries({
    'index.html':'','index-pl.html':'pl/',
    'ekg.html':'projects/ecg-analysis/','usv.html':'projects/ultrasonic-vocalisations/',
    'ekg-pl.html':'pl/projekty/analiza-ekg/','usv-pl.html':'pl/projekty/wokalizacje-ultradzwiekowe/'
  }).map(([file,slug])=>[file,base.pathname+slug]));
  const home=lang=>lang==='pl'?'index-pl.html':'index.html';
  const byPath=new Map();
  const bySlug=new Map();
  for(const [file,path] of Object.entries(paths)){
    if(path!==base.pathname)byPath.set(path.slice(0,-1),file);
    byPath.set(path,file);
    byPath.set(path+'index.html',file);
    byPath.set(base.pathname+file,file);
  }
  // Every section has a language-specific URL. Recognise bookmarks from v1.6.1.
  for(const [id,[en,pl]] of Object.entries(slugs)){
    for(const [slug,file] of [[en,home('en')],[pl,home('pl')],[pl.slice(3),home('pl')]]){
      for(const suffix of ['','/','/index.html'])bySlug.set(base.pathname+slug+suffix,{file,hash:'#'+id});
    }
  }
  function parse(url){
    const path=url.pathname;
    if(local)return {file:path.split('/').pop(),hash:url.hash};
    const section=bySlug.get(path);
    if(section)return {file:section.file,hash:url.hash||section.hash};
    return {file:byPath.get(path),hash:url.hash};
  }
  const initial=local?parse(location).file:bySlug.has(location.pathname)?home(root.lang):byPath.get(location.pathname);
  let current=initial, homeState, printing, activeTransition, serial=0;
  const motion=()=>!reduce.matches&&!btn.classList.contains('stopped');
  const all=(selector,node=document)=>Array.from(node.querySelectorAll(selector));
  const plots=()=>all('canvas[data-plot]').map(target=>({target}));
  const known=file=>Object.hasOwn(localViews,file);
  const expanded=()=>all('main details').map(d=>d.open);
  function address(file,hash=''){
    if(local)return file!==initial?'#@'+file+(hash?':'+hash.slice(1):''):file+hash;
    const id=hash.slice(1);
    if(pageKey(file)==='index'&&Object.hasOwn(slugs,id))return base.pathname+slugs[id][file===home('pl')?1:0];
    return paths[file]+(id==='start'||id==='main'?'':hash);
  }
  function route(){
    const match=local&&location.hash.match(/^#@([a-z-]+\.html)(?::([a-z-]+))?$/);
    if(match)return {file:match[1],hash:match[2]?'#'+match[2]:''};
    return parse(location);
  }
  // Turn old anchors into real paths for clicks, keyboard, copy and new tabs.
  function rewriteLinks(){
    if(local)return;
    for(const a of all('a[href]')){
      if(a===language)continue;
      const href=a.getAttribute('href');
      if(href==='#main')continue;
      const u=new URL(href,base);
      if(u.origin!==location.origin)continue;
      const dest=href.startsWith('#')?{file:current,hash:href}:parse(u);
      if(!known(dest.file)){
        if(!href.startsWith('/'))a.href=u.href;
        continue;
      }
      if(dest.hash)a.dataset.anchor=dest.hash.slice(1);
      a.href=address(dest.file,dest.hash);
    }
    const other=pageKey(current)+(root.lang==='en'?'-pl':'')+'.html';
    language.href=paths[other];
    previousSection=undefined;
  }
  if(!local)languagePath=id=>address(home(root.lang==='en'?'pl':'en'),id?'#'+id:'');
  if(!local)requestedSection=()=>bySlug.get(location.pathname)?.hash.slice(1);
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
    rewriteLinks();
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
      if(row&&row.getBoundingClientRect().bottom>innerHeight)row.scrollIntoView({block:'center',behavior:'instant'});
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
    const changingDuringScroll=languageOnly&&pendingSection&&mode==='push';
    clearMenuTarget();
    const saved=changingDuringScroll?{open:old.open,section:hash.slice(1),top:header.offsetHeight}:fromHistory||(mode==='initial'?null:languageOnly?old:previous);
    const expand=backward&&(returning||fromHistory?.section==='projekty')?project:null;
    const swapPlot=!!expand||oldKey==='index'&&!languageOnly;
    const animate=motion()&&mode!=='initial';
    if(mode==='push'){
      setHistory(old,location.href,true);
      if(!setHistory({file},address(file,hash),languageOnly)){
        location.assign(address(file,hash));
        return;
      }
    }
    if(languageOnly||!local)preferences.set('lang',file.includes('-pl.')?'pl':'en');
    const id=++serial;
    if(activeTransition){
      activeTransition.skipTransition();
      root.classList.remove('opening','closing');
    }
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
    // During a view transition the browser may send clicks on the stationary
    // header to its snapshot. The live controls stay in the same position.
    if(activeTransition&&event.isTrusted&&event.button===0&&!event.target.closest('a,button')&&
       !event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){
      const control=all('a,button',header).find(el=>{
        const r=el.getBoundingClientRect();
        return r.width&&r.height&&event.clientX>=r.left&&event.clientX<=r.right&&
          event.clientY>=r.top&&event.clientY<=r.bottom&&getComputedStyle(el).visibility==='visible';
      });
      if(control){
        event.preventDefault();
        activeTransition.skipTransition();
        control.click();
        return;
      }
    }
    const link=event.target.closest('a[href]');
    if(!link||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||link.hasAttribute('download')||link.target)return;
    const href=link.getAttribute('href');
    if(href==='#main'&&!local){
      const main=document.getElementById('main');
      if(main){event.preventDefault();main.tabIndex=-1;main.focus({preventScroll:true});main.scrollIntoView({behavior:'instant'})}
      return;
    }
    if(local&&href.startsWith('#')){
      if(current===initial)return;
      const section=document.getElementById(href.slice(1));
      if(!section)return;
      event.preventDefault();
      setHistory(remember(),location.href,true);
      setHistory({file:current},address(current,href));
      section.scrollIntoView({behavior:motion()?'smooth':'instant'});
      return;
    }
    const url=new URL(link.href,location.href);
    if(url.origin!==location.origin||url.protocol!==location.protocol)return;
    const {file,hash}=parse(url);
    if(!known(file))return;
    if(!local&&current===file&&pageKey(current)==='index'){
      const id=hash.slice(1)||'start';
      const section=document.getElementById(id);
      if(!section)return;
      event.preventDefault();
      const next=address(file,hash);
      if(location.pathname!==next||location.hash){
        setHistory(remember(),location.href,true);
        if(!setHistory({file},next)){location.assign(next);return}
      }
      followMenu(id);
      updateLocation();
      section.tabIndex=-1;
      section.focus({preventScroll:true});
      section.scrollIntoView({behavior:motion()?'smooth':'instant',block:'start'});
      return;
    }
    event.preventDefault();
    move(file,hash);
  },true);
  addEventListener('popstate',event=>{
    clearMenuTarget();
    const {file,hash}=route();
    if(!known(file))return;
    if(!local)preferences.set('lang',file.endsWith('-pl.html')?'pl':'en');
    if(file===current){
      if(!event.state&&hash&&!local)return;
      if(event.state?.open)all('main details').forEach((d,i)=>d.open=!!event.state.open[i]);
      restoreScroll(hash,event.state?.open?event.state:null);
      updateLocation();
      return;
    }
    move(file,hash,event.state?.open?event.state:null,'pop');
  });
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  const first=route();
  if(!local&&known(first.file)){
    preferences.set('lang',first.file.endsWith('-pl.html')?'pl':'en');
    const cleanURL=new URL(address(first.file,first.hash),location.origin);
    const clean=cleanURL.pathname+location.search+cleanURL.hash;
    if(clean!==location.pathname+location.search+location.hash)setHistory({file:first.file},clean,true);
    if(first.file===current){
      rewriteLinks();
      if(first.hash)restoreScroll(first.hash,null);
      updateLocation();
    }
  }
  if(first.file!==current&&known(first.file))move(first.file,first.hash,null,'initial');
})();
