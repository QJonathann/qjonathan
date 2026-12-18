'use strict';
const {sin,cos,PI}=Math, tau=2*PI;
const select=selector=>document.querySelector(selector);
const menu=select('#menu'),links=select('#links'),header=select('header');
let hero=select('.hero');
const field=select('.field'),canvas=select('.field canvas');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const compact=matchMedia('(max-width:900px)');
const btn=select('#pause');
function toggle(open){
  links.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>toggle(!links.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&links.classList.contains('open')){toggle(false);menu.focus()}
});
compact.onchange=()=>toggle(false);

// Language links work offline. On the homepage keep the current section.
const language=select('.language');
let target=language.getAttribute('href');
let sections=Array.from(document.querySelectorAll('.block'));
let navItems=Array.from(links.children);
let previousSection,languagePath,requestedSection;
// The language switch follows the selected link even during smooth scrolling.
let pendingSection,scrollTimer;
function clearMenuTarget(){
  pendingSection=undefined;
  clearTimeout(scrollTimer);
}
function releaseMenu(){
  if(!pendingSection)return;
  clearMenuTarget();
  updateLocation();
}
function resetTimer(){
  if(!pendingSection)return;
  clearTimeout(scrollTimer);
  scrollTimer=setTimeout(releaseMenu,180);
}
function followMenu(id){
  pendingSection=id;
  resetTimer();
}
addEventListener('scroll',resetTimer,{passive:true});
addEventListener('wheel',releaseMenu,{passive:true});
addEventListener('touchmove',releaseMenu,{passive:true});
function updateLocation(){
  header.classList.toggle('scrolled',scrollY>20);
  if(!hero)return;
  const section=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.42).pop();
  const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-4;
  // On tall screens the last two sections can share the same scroll offset.
  const requested=atEnd&&requestedSection?.();
  const id=pendingSection||(atEnd?(requested==='wiecej'?'wiecej':'kontakt'):section?.id);
  const next=languagePath?languagePath(id):target+(id?'#'+id:'');
  if(previousSection===next)return;
  previousSection=next;
  language.href=next;
  for(const a of navItems)a.classList.toggle('active',a.dataset.anchor?a.dataset.anchor===id:a.hash==='#'+id);
}
addEventListener('scroll',updateLocation,{passive:true});
addEventListener('resize',updateLocation);
addEventListener('pageshow',updateLocation);
updateLocation();
let observer;
if('IntersectionObserver' in window){
  observer=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.add('entered');
      observer.unobserve(entry.target);
    }
  });
  sections.forEach(section=>observer.observe(section));
}

function surface(canvas,limit=1.8){
  const d=Math.min(devicePixelRatio||1,limit);
  const w=canvas.clientWidth,h=canvas.clientHeight;
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  const ctx=canvas.getContext('2d');
  ctx.scale(d,d);
  return {ctx,w,h};
}
// These illustrations are computed from elementary functions, not recordings.
function renderPlots(entries){
  for(const {target:plot} of entries){
    if(!plot.clientWidth||!plot.clientHeight)continue;
    const {ctx,w,h}=surface(plot);
    const pulse=(x,m,s)=>Math.exp(-(((x-m)/s)**2));
    const ecg=plot.dataset.plot==='ekg';
    for(let n=-24;n<=24;n++){
      ctx.beginPath();
      for(let x=0;x<w;x++){
        const u=x/w,t=(u*2.35+.3)%1;
        const beat=.09*pulse(t,.17,.05)-.15*pulse(t,.32,.022)+.79*pulse(t,.36,.016)-.28*pulse(t,.4,.023)+.2*pulse(t,.65,.085);
        const wave=.42*sin(11*u+n*.045)*sin(PI*u)+.1*cos(28*u);
        ctx.lineTo(x,h*((ecg ? .62 : .5)+n*.0052-.54*(ecg?beat*(1+n*.006):wave)));
      }
      ctx.strokeStyle='rgba(225,235,255,'+(.055+.7*pulse(n,0,2))+')';ctx.stroke();
    }
  }
}
const plotObserver=new ResizeObserver(renderPlots);
document.querySelectorAll('[data-plot]').forEach(plot=>plotObserver.observe(plot));

// The hero and subdued backdrop share a single 3D mesh and animation loop.
function init(){
  let paused=reduce.matches||preferences.get('paused')==='yes',frame,time=0,last=0,mx=0,my=0,rx=0,ry=0;
  let ctx,w,h,points,dust,originX,originY,diameter,heroHeight;
  let fade=0,scroll=0,weight=1,travel=0;
  const cutoff=.72;
  let sequence=null;
  const quality=adaptiveQuality();
  // Paint the wave immediately. Prepare costly models individually between frames.
  const idle=fn=>window.requestIdleCallback?window.requestIdleCallback(fn,{timeout:850}):setTimeout(fn,100);
  let warming=false,stage=0;
  function ensureSequence(){
    if(!sequence)sequence=createSequence(compact.matches?12300:21800);
  }
  function startModels(){
    if(!hero||paused||document.hidden||warming||stage>=4)return;
    warming=true;
    idle(()=>{
      warming=false;
      if(!hero||paused||document.hidden)return;
      ensureSequence();
      if(stage)sequence.prepare(['brain','heart','dna'][stage-1]);
      stage++;
      startModels();
    });
  }
  let clock=0,figure=-1,returningToWave=false,hasScrolled=false;
  let figureName=select('#figure-name'),figureId=select('#figure-id');
  const labels=()=>document.documentElement.lang==='pl'?['Pole falowe','Mózg','Serce','Helisa DNA']:['Wave field','Brain','Heart','DNA helix'];
  let meshKey='';
  function refresh(){
    if(!ctx||w!==canvas.clientWidth||h!==canvas.clientHeight||canvas.width!==Math.round(w*Math.min(devicePixelRatio||1,1.55)))({ctx,w,h}=surface(canvas,1.55));
    heroHeight=hero?.offsetHeight||h;
    if(hero){
      const box=hero.getBoundingClientRect();
      if(compact.matches){
        const copy=select('.copy');
        const free=heroHeight-copy.offsetHeight-68;
        originX=w*.5;
        originY=copy.offsetHeight+free*.49;
        diameter=Math.min(w*1.14,free*1.08);
      }else{
        originX=box.left+box.width*.76;
        originY=heroHeight*.50;
        diameter=Math.min(box.width*.65,heroHeight*.87);
      }
    }else{
      originX=w*.5;originY=h*.5;diameter=h;
    }
    const count=w<650?86:135,steps=w<650?190:280;

    if(meshKey===count){position();draw();return}
    meshKey=count;
    points=[];dust=[];
    // Sweep an elliptical section around a non-planar ring, twisting its axes.
    const ring=[];
    for(let k=0;k<=steps;k++){
      const u=tau*k/steps,t=sin(3*u),a=2*u+.38*t;
      ring.push([cos(u),sin(u),cos(a),sin(a),.83+.11*sin(3*u+.2),.28*sin(3*u-.4)]);
    }
    for(let j=0;j<count;j++){
      const v=tau*j/count,p=.47*cos(v),q=.24*sin(v),line=[];
      for(let k=0;k<=steps;k++){
        const a=ring[k],r=a[4]+p*a[2]-q*a[3];
        line.push([r*a[0],r*a[1],a[5]+p*a[3]+q*a[2]]);
      }
      points.push(line);
    }
    for(let i=0;i<3200;i++){
      const [x,y,z]=points[i%count][Math.floor(Math.random()*steps)];
      const spread= Math.random()**3*.47;
      dust.push([x+(Math.random()-.5)*spread,y+(Math.random()-.5)*spread,z,Math.random()]);
    }
    position();
    draw();
  }
  // A single clock drives both poses. Cursor influence fades to zero
  // by the time the scene becomes the dim background.
  function schedule(){
    if(frame==null&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function position(){
    const y=Math.max(0,scrollY);
    const progress=hero?Math.min(1,y/(heroHeight*cutoff)):1;
    fade=progress*progress*(3-2*progress);
    scroll=hero?Math.min(1,y/heroHeight):1;
    const dim=Math.min(1,progress*1.6);
    weight=1-dim*dim*(3-2*dim);
    if(!paused)travel=Math.max(0,y-(hero?heroHeight*cutoff:0))/Math.max(h,480);
    field.style.opacity=String(1-.913*dim);
    if(!weight){
      rx=ry=mx=my=0;
      // The particle layer is now completely invisible. Restart only its
      // timeline, keeping the moving wave mesh and its orientation intact.
      if(hero){
        clock=0;
        returningToWave=hasScrolled=true;
      }
    }
    // A slow scroll back must not consume the opening wave's hold time.
    if(returningToWave&&hero&&y<=Math.max(3,heroHeight*.035)){
      returningToWave=false;
    }
    schedule();
  }
  function draw(){
    if(hero&&clock>=3)ensureSequence();
    const state=hero?(sequence?sequence.phase(clock):{figure:0,amount:0}):null;
    const mix=state&&!returningToWave?state.amount*weight:0;
    if(state&&figure!==state.figure){
      figure=state.figure;
      figureName.textContent=labels()[figure];
      figureId.textContent='Fig. 0'+(figure+1);
    }
    const ink=1-Math.min(1,mix/.38);
    const drift=time+2.2*travel;
    const a=.74+.17*sin(drift*.45)+ry*.38*weight+scroll*1.4;
    const b=-.48+rx*.46*weight+.23*sin(drift*.32)+scroll*.85;
    const c=-.38+drift*.065,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cc=cos(c),sc=sin(c);
    const scale=diameter*.315*(1-fade)+Math.max(w,h)*.42*fade;
    const x0=originX*(1-fade)+w*(.52+.16*sin(drift*.086))*fade;
    const y0=(originY-scroll*heroHeight*.7)*(1-fade)+h*.52*fade;
    ctx.clearRect(0,0,w,h);
    ctx.save();ctx.translate(x0,y0);ctx.rotate(-.43);
    ctx.globalCompositeOperation='lighter';
    function project(point,dot){
      const X=point[0]*cc-point[1]*sc,Y=point[0]*sc+point[1]*cc;
      const Z=Y*sa+point[2]*ca, z=Z*cb-X*sb;
      const s=scale/(1-z*.14);
      const x=(X*cb+Z*sb)*s,y=(Y*ca-point[2]*sa)*s;
      if(dot){
        ctx.globalAlpha=ink*point[3]*.68;
        const r=.4+point[3]**5*1.45;
        ctx.fillRect(x,y,r,r);
      }else ctx.lineTo(x,y);
    }
    ctx.lineWidth=.64;ctx.strokeStyle='#e3edff';ctx.fillStyle='#f5f7fa';
    const stride=(fade===1?2:1)*(quality.value<.69?2:1);
    for(let j=0;ink>0&&j<points.length;j+=stride){
      ctx.globalAlpha=ink*(.095+.24*(.5+.5*cos(j*.12+drift*.6))**2)*stride;
      ctx.beginPath();
      for(const pt of points[j])project(pt,false);
      ctx.stroke();
    }
    // Fade the loose accents back in only after the continuous lines arrive.
    const accents=hero?weight*(hasScrolled?Math.min(1,Math.max(0,(clock-3)/1.5)):1):1;
    if(ink>0)for(let i=0;i<dust.length*quality.value*accents;i++)project(dust[i],true);
    ctx.restore();
    if(sequence&&mix>0)sequence.render(ctx,{ca,sa,cb,sb,cc,sc,scale,x0,y0,rx,ry},state,mix,clock,quality.value);
  }
  function tick(now){
    frame=null;
    const running=!paused&&!document.hidden;
    if(!running||now-last>=(weight>0?30:48)){
      const interval=now-last;
      const start=performance.now();
      if(running){
        const dt=Math.min(.1,(now-last)/1000);
        if(hero&&weight>0&&!returningToWave)clock+=dt;
        time+=dt*.8*(1-.62*fade);
        rx+=(mx-rx)*.075;ry+=(my-ry)*.075;
      }
      last=now;
      draw();
      if(running&&weight>0)quality.record(interval,performance.now()-start);
    }
    if(running)schedule();
  }
  function sync(){
    if(frame!=null)cancelAnimationFrame(frame);
    frame=null;
    quality.reset();
    startModels();
    document.documentElement.classList.toggle('motion-off',paused);
    btn.classList.toggle('stopped',paused);
    const label=paused?btn.dataset.play:btn.dataset.pause;
    btn.setAttribute('aria-label',label);
    btn.title=label;
    position();
  }
  btn.onclick=()=>{paused=!paused;preferences.set('paused',paused?'yes':'no');sync()};
  reduce.onchange=()=>{paused=reduce.matches||preferences.get('paused')==='yes';sync()};
  document.addEventListener('visibilitychange',sync);
  addEventListener('pointermove',e=>{
    if(!weight||e.pointerType==='touch'||paused)return;
    mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;
  });
  addEventListener('scroll',position,{passive:true});
  refresh();
  // Render the initial pose even when reduced motion is enabled.
  let lastHeroHeight=heroHeight;
  const resize=new ResizeObserver(()=>{
    if(w===canvas.clientWidth&&h===canvas.clientHeight&&lastHeroHeight===(hero?.offsetHeight||h))return;
    refresh();
    lastHeroHeight=heroHeight;
  });
  resize.observe(field);
  if(hero)resize.observe(hero);
  sync();
  return function attachPage(){
    if(hero)resize.unobserve(hero);
    observer?.disconnect();
    hero=select('.hero');
    sections=Array.from(document.querySelectorAll('.block'));
    sections.forEach(section=>observer?.observe(section));
    navItems=Array.from(links.children);
    previousSection=undefined;
    target=language.getAttribute('href');
    figure=-1;figureName=select('#figure-name');figureId=select('#figure-id');
    if(hero)resize.observe(hero);
    startModels();
    // Keep clock, time, mouse orientation, mesh, motion preference and quality.
    refresh();sync();updateLocation();
  };
}
const attachPage=init();

