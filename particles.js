'use strict';
// A single population of particles moves continuously between all four shapes.
function createSequence(count){
  const {sin,cos,PI,exp,max,min}=Math;
  const lerp=(a,b,t)=>a+(b-a)*t;
  function smooth(n){n=max(0,min(1,n));return n*n*(3-2*n)}
  const base=[],tracks=[],targets={};
  let seed=821531;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const cr=cos(-.43),sr=sin(-.43);
  for(let i=0;i<count;i++){
    const u=random()*2*PI,v=2*PI*(i%136)/136,a=2*u+.38*sin(3*u);
    const p=.47*cos(v),q=.24*sin(v),r=.83+.11*sin(3*u+.2)+p*cos(a)-q*sin(a);
    const x=r*cos(u),y=r*sin(u),z=.28*sin(3*u-.4)+p*sin(a)+q*cos(a);
    const offset=random(),grain=random(),turn=random(),depth=random();
    const phase=u+.28*sin(v)+.15*cos(3*u);
    base.push({x,y,z,offset,grain,depth,phase,spread:offset**3,
      spiral:turn*2*PI,alpha:.52+.48*random(),star:random()>.98});
  }
  const permutation=Array.from({length:count},(_,i)=>i);
  for(let i=count-1;i>0;i--){
    const k=Math.floor(random()*(i+1));
    [permutation[i],permutation[k]]=[permutation[k],permutation[i]];
  }
  function prepare(mode){
    if(targets[mode])return;
    const points=makeSculpture(mode,count,tracks);
    // Pair nearby regions by vertical slice, then by horizontal position.
    // Shared ordering avoids collapsing the entire organ to a single point.
    points.sort((a,b)=>a[1]-b[1]);
    const sorted=[];
    for(let i=0;i<count;i+=320){
      sorted.push(...points.slice(i,i+320).sort((a,b)=>a[0]-b[0]));
    }
    targets[mode]=permutation.map(i=>sorted[i]);
  }
  function phase(clock){
    const t=clock%49;
    const amount=smooth((t-3)/6.5)*smooth((49-t)/6.5);
    const heart=smooth((t-16.5)/6.5);
    const dna=smooth((t-29.5)/6.5);
    return {t,amount,heart,dna,figure:amount<.5?0:heart<.5?1:dna<.5?2:3};
  }

  // At most two impulses overlap. The leading point and its fading trail share
  // the same perspective and rotation as the surrounding cerebral surface.
  const starts=[9.58,10.22,10.99,11.31,12.05,12.61,13.43,14.18,14.44,15.17,15.8,16.3];
  function impulses(ctx,t,scale,co,si,cp,sp,visibility){
    const unit=max(.75,min(1.3,scale/172));
    ctx.fillStyle='#ebf7ff';
    for(let m=0;m<starts.length;m++){
      const progress=(t-starts[m])/(.39+(m%3)*.045);
      if(progress<=0||progress>=1.35)continue;
      const path=tracks[m];
      function point(u){
        const f=min(.99999,u)*64,i=Math.floor(f),p=path[i],q=path[i+1];
        const x=lerp(p[0],q[0],f-i),y=lerp(p[1],q[1],f-i),z=lerp(p[2],q[2],f-i);
        const zz=z*co+x*si,s=scale/(1-.119*(zz*cp+y*sp));
        return [(x*co-z*si)*s,(y*cp-zz*sp)*s];
      }
      for(let j=30;j>=0;j--){
        const v=progress-.35*j/30;
        if(v<0||v>1)continue;
        const [x,y]=point(v);
        const k=1-j/31;
        const brightness=visibility*smooth(v/.14)*smooth((1-v)/.18);
        const d=unit*(.54+1.23*k);
        ctx.globalAlpha=brightness*k*k*.69;
        ctx.fillRect(x-d*.5,y-d*.5,d,d);
        if(j===0){
          // Small luminous core, soft halo and two very short rays.
          for(let a=-7;a<=7;a++)for(let b=-7;b<=7;b++){
            const light=.24*exp(-(a*a+b*b)/15)+.85*exp(-(a*a+b*b)/2.8);
            ctx.globalAlpha=brightness*light;
            ctx.fillRect(x+(a-.5)*unit,y+(b-.5)*unit,unit,unit);
          }
          ctx.globalAlpha=brightness*.53;
          ctx.fillRect(x-unit*3.5,y-.4,7*unit,.8);
          ctx.fillRect(x-.4,y-unit*3.5,.8,7*unit);
        }
      }
    }
  }
  function render(ctx,camera,state,mix,clock,quality=1){
    if(mix<=0)return;
    const {ca,sa,cb,sb,cc,sc,scale,x0,y0}=camera;
    const {heart,dna,t}=state;
    if(heart<1)prepare('brain');
    if(heart>0&&dna<1)prepare('heart');
    if(dna>0)prepare('dna');
    const yaw=.085+.22*sin(.37*clock)+camera.rx*.22;
    const pitch=.115+.082*sin(.28*clock)+camera.ry*.15;
    const co=cos(yaw),si=sin(yaw),cp=cos(pitch),sp=sin(pitch);
    const beat=clock%1.42;
    const bump=(n,w)=>exp(-((n/w)**2));
    const pulse=.05*bump(beat-.35,.145)+.021*bump(beat-.64,.125);
    const opacity=smooth(mix/.27);
    const size=max(.88,min(2.15,scale/104));
    const brain=targets.brain,cardiac=targets.heart,helix=targets.dna;
    const spin=.42*clock,cs=cos(spin),ss=sin(spin);
    const tilt=.64+.075*sin(clock*.32),ct=cos(tilt),st=sin(tilt);
    ctx.save();ctx.translate(x0,y0);ctx.globalCompositeOperation='lighter';
    ctx.fillStyle='#e3edff';
    // The target permutation already distributes any prefix over the full model.
    const visible=Math.round(count*quality);
    const compensation=1/Math.sqrt(quality);
    for(let i=0;i<visible;i++){
      const pt=base[i];
      const P=dna===1?helix[i]:heart===1?cardiac[i]:brain[i];
      let tx=P[0],ty=P[1],tz=P[2],light=P[3],pump=1;
      if(heart>0&&dna<1){
        const Q=cardiac[i];
        const f=heart===1?1:smooth((heart-.22*pt.offset-.13*(ty+1.2)/2.5)/.65);
        if(f>0&&f<1){
          const arc=4*f*(1-f);
          const twist=pt.phase+f*2.35+pt.spiral*.34;
          const radius=arc*(.105+.25*pt.depth+.28*pt.spread);
          tx=lerp(tx,Q[0],f)+radius*cos(twist);
          ty=lerp(ty,Q[1],f)+radius*sin(twist)*.66;
          tz=lerp(tz,Q[2],f)+radius*sin(pt.spiral);
          light=lerp(light,Q[3],f)+arc*.08;
        }else if(f===1){
          tx=Q[0];ty=Q[1];tz=Q[2];light=Q[3];
        }
        pump+=f*pulse*max(.15,.83+ty*.43);
      }
      if(dna>0){
        const Q=helix[i];
        const f=smooth((dna-.19*pt.offset-.13*(Q[1]+1.55)/3.1)/.68);
        const radial=Q[0]*cs-Q[2]*ss;
        const dz=Q[0]*ss+Q[2]*cs;
        const dx=.95*(ct*radial-st*Q[1]),dy=.95*(st*radial+ct*Q[1]);
        const arc=4*f*(1-f),angle=pt.spiral+f*2.7;
        const radius=arc*(.105+.32*pt.depth+.22*pt.spread);
        const gleam=.77+.24*cos(4.4*Q[1]-clock*1.4);
        tx=lerp(tx*pump,dx,f)+radius*cos(angle);
        ty=lerp(ty*(1-.5*(pump-1)),dy,f)+radius*sin(angle)*.64;
        tz=lerp(tz*pump,dz,f)+radius*sin(pt.phase);
        light=lerp(light,Q[3]*gleam*(1.22+.61*dz),f)+.05*arc;
        pump=1;
      }
      const xx=(tx*co-tz*si)*pump,zz=(tz*co+tx*si)*pump;
      const yy=ty*(1-.5*(pump-1));
      let x=xx,y=yy*cp-zz*sp,z=zz*cp+yy*sp;
      let intensity=light*(.67+.49*z);
      if(mix<1){
        const X=pt.x*cc-pt.y*sc,Y=pt.x*sc+pt.y*cc,Z=Y*sa+pt.z*ca;
        const px=X*cb+Z*sb,py=Y*ca-pt.z*sa,pz=Z*cb-X*sb;
        const delay=.17*pt.offset+.09*(pt.y+1.4)/2.8;
        const k=smooth((mix-delay)/.73),lift=4*k*(1-k);
        const twist=pt.phase+.32*pt.spread*sin(pt.spiral)+clock*.16+2.2*k;
        const expansion=(.36+.72*pt.depth)*lift;
        x=lerp(cr*px-sr*py,x,k)+expansion*cos(twist);
        y=lerp(sr*px+cr*py,y,k)+expansion*sin(twist)*.79-.09*lift;
        z=lerp(pz,z,k)+lift*(pt.grain-.5)*1.5;
        intensity=lerp(.25+.18*pz,intensity,k)+.135*lift;
      }
      const s=scale/(1-.119*z);
      const r=size*(pt.star?1.58:.76+.34*pt.grain);
      ctx.globalAlpha=min(1,max(.014,intensity)*compensation*opacity*pt.alpha*(pt.star?1.42:1));
      ctx.fillRect(x*s-r*.5,y*s-r*.5,r,r);
    }
    if(t>=9.5&&t<17&&mix>.95)impulses(ctx,t,scale,co,si,cp,sp,smooth((mix-.95)/.05));
    ctx.restore();
  }
  return {render,prepare,phase};
}
