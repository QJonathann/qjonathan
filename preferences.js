'use strict';
const preferences=(()=>{
  const key='jcf.portfolio.';
  function get(name){
    try{return localStorage.getItem(key+name)}catch{return null}
  }
  function set(name,value){
    try{localStorage.setItem(key+name,value)}catch{}
  }
  // An explicit Polish URL stays Polish, including links sent to other people.
  const path=location.pathname.split('/').pop();
  const here=document.documentElement.lang;
  const offline=location.protocol==='file:';
  const params=new URLSearchParams(location.search);
  const missing=!!document.querySelector('meta[name=robots][content=noindex]');
  if(offline){
    if(params.get('lang')===here)set('lang',here);
    if(['yes','no'].includes(params.get('motion')))set('paused',params.get('motion'));
    if(!missing&&params.has('motion')){
      try{history.replaceState(null,'',location.pathname+location.hash)}catch{}
    }
    document.addEventListener('click',event=>{
      if(event.defaultPrevented)return;
      const a=event.target.closest('a[href]');
      if(!a||a.hasAttribute('download')||a.protocol!=='file:'||a.getAttribute('href').startsWith('#'))return;
      const to=new URL(a.href);
      if(!to.pathname.endsWith('.html'))return;
      if(!to.pathname.endsWith('404.html'))to.searchParams.set('lang',a.hreflang||document.documentElement.lang);
      to.searchParams.set('motion',get('paused')||'no');
      a.href=to.href;
    });
  }
  if(offline&&!missing&&document.querySelector('.hero')&&(!path||path==='index.html')&&get('lang')==='pl'&&here==='en'&&!location.search&&!location.hash.startsWith('#@')){
    const other=document.querySelector('.language')?.getAttribute?.('href');
    location.replace((other||'index-pl.html')+location.hash);
  }
  function bindPage(){
    const here=document.documentElement.lang;
    const link=document.querySelector('.language');
    if(link)link.onclick=e=>{if(!e.defaultPrevented)set('lang',link.hreflang)};
    const button=document.querySelector('#copy-email');
    if(!button)return;
    const status=document.querySelector('.copy-status');
    const manual=document.querySelector('#manual-email');
    const address=button.dataset.email;
    let timer;
    async function copy(){
      try{
        await navigator.clipboard.writeText(address);
        return true;
      }catch{
        const tmp=document.createElement('textarea');
        tmp.value=address;
        tmp.style.cssText='position:fixed;left:0;top:0;opacity:0;font-size:16px';
        document.body.append(tmp);
        try{
          tmp.focus({preventScroll:true});tmp.select();
          return document.execCommand('copy');
        }catch{return false}
        finally{tmp.remove();button.focus({preventScroll:true})}
      }
    }
    button.addEventListener('click',async()=>{
      if(button.dataset.busy)return;
      button.dataset.busy="1";
      clearTimeout(timer);
      if(await copy()){
        manual.hidden=true;
        status.textContent=here==='pl'?'Skopiowano adres e-mail.':'Email address copied.';
        timer=setTimeout(()=>status.textContent='',2200);
      }else{
        status.textContent=here==='pl'?'Skopiuj zaznaczony adres.':'Copy the selected address.';
        manual.value=address;manual.hidden=false;manual.focus();manual.select();
      }
      delete button.dataset.busy;
    });
  }
  document.addEventListener('DOMContentLoaded',bindPage);
  return {get,set,bindPage};
})();
