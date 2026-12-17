/* Wave Lab / stylised parametric sculptures, in model coordinates.
   Positive y points down. No anatomical data, external assets or recordings. */
'use strict';
function makeSculpture(name, count, tracks) {
  const {sin,cos,sqrt,exp,PI,hypot}=Math, TAU=2*PI;
  const sq=x=>x*x, bell=x=>exp(-x*x);
  const unit=([x,y,z])=>{const s=1/(hypot(x,y,z)||1);return [x*s,y*s,z*s]};
  const diff=(a,b)=>a.map((v,i)=>v-b[i]);
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const parts=[];
  // Area weights also control the relative density of the luminous tracks.
  function part(weight,fn,brightness=1,orientation=1){
    parts.push({weight,fn,brightness,orientation});
  }
  function shell(weight,map,brightness){
    part(weight,(u,v)=>{
      const s=2*v-1, r=sqrt(Math.max(0,1-s*s));
      return map(r*cos(TAU*u),s,r*sin(TAU*u));
    },brightness,-1);
  }
  function tube(weight,path,radius,light=1){
    part(weight,(u,t)=>{
      const p=path(t),d=unit(diff(path(t+.0001),path(t-.0001)));
      const b=unit(cross(d,Math.abs(d[2])>.94?[1,0,0]:[0,0,1])),c=cross(d,b);
      const r=radius(t),a=cos(u*TAU)*r,k=sin(u*TAU)*r;
      return [p[0]+a*b[0]+k*c[0],p[1]+a*b[1]+k*c[1],p[2]+a*b[2]+k*c[2]];
    },light);
  }
  function vessel(weight,p,r,light=1.15){
    const curve=t=>p[0].map((_,i)=>p[0][i]*(1-t)**3+3*p[1][i]*t*sq(1-t)+3*p[2][i]*t*t*(1-t)+p[3][i]*t**3);
    tube(weight,curve,t=>r*(1-.14*t+.08*bell((1-t)*25)),light);
  }
  if(name==='brain'){
    // Two hemispheres with a medial cleft, lateral sulcus, folded cortex.
    for(const side of [1,-1]){
      const cortex=(x,y,z)=>{
        const X=x*1.235, Y=y*.84;
        const u=X+.075*sin(8*Y+3*X)+.055*cos(12*Y-3*z)+.045*sin(11*X+7*Y);
        const v=Y+.078*cos(7*X+4*Y)+.041*sin(14*X-3*Y+2*z);
        const folds=sin(14*u+3*z+2*sin(4*v))+cos(16*v-2*u+3*z)+.42*sin(16*z+u*5);
        const groove=bell(folds*3.1);
        const cleft=bell((Y-.23+.24*X+.04*cos(6*X))*24)*bell((X-.14)*1.45);
        const centre=bell((X-.05-.2*Y-.052*sin(11*Y))*23)*bell((Y+.42)*2.3);
        const g=.082*groove+.115*cleft+.073*centre;
        const f=1-g*.63+.014*sin(21*u-7*v);
        const base=.14*bell((X+.47)*3.2)+.18*bell((X-.72)*2.6);
        const depth=.415+.475*z;
        const sulcus=bell((Math.abs(folds)-.43)*5);
        const edge=bell((Math.abs(Y-.23+.24*X+.04*cos(6*X))-.064)*38)*bell((X-.14)*1.45);
        return [X*f, -.215+Y*f+.105*X - base*Math.max(0,y)**3,
          side*(depth-g+.015*sin(16*v+9*z)),z>0 ? .98+.94*sulcus+1.35*edge-.93*groove-.76*cleft : .46,folds];
      };
      shell(side>0?73:10,cortex,side===1?1.32:.55);
      if(side===1){
        // Short paths run on the lateral hemisphere, in its own coordinate system.
        if(tracks){
          const routes=[
            [-.72,-.16,.27,.15], [.18,-.48,.21,.23], [.57,.12,-.27,.14],
            [-.33,-.43,.2,-.18],[-.2,.17,.22,.21],[.61,-.3,-.24,-.14],
            [-.55,.29,.26,-.12],[.08,.04,.22,-.22],[-.15,-.66,.25,.13],
            [.41,.35,-.2,-.14],[-.61,-.49,.18,.21],[.04,-.2,-.23,.12]
          ];
          for(const [x,y,dx,dy] of routes){
            const path=[];
            for(let j=0;j<=64;j++){
              const t=j/64,u=x+t*dx-.09*dy*sin(PI*t),v=y+t*dy+.09*dx*sin(PI*t);
              const [a,b,c]=cortex(u,v,sqrt(1-u*u-v*v));
              path.push([a,b,c+.017]);
            }
            tracks.push(path);
          }
        }
        // Extract the lip of each cortical fold from the actual surface.
        const edges=[];
        const n=176;
        let last=[];
        for(let j=0;j<=n;j++){
          const row=[];
          for(let i=0;i<=n;i++){
            const x=i*2/n-1,y=j*2/n-1,zz=1-x*x-y*y;
            if(zz<.03)continue;
            const p=row[i]=cortex(x,y,sqrt(zz));
            for(const q of [last[i],row[i-1]]){
              if(q && (q[4]-.32)*(p[4]-.32)<0){
                const k=(.32-p[4])/(q[4]-p[4]);
                edges.push([p[0]+k*(q[0]-p[0]),p[1]+k*(q[1]-p[1]),p[2]+k*(q[2]-p[2])]);
              }
            }
          }
          last=row;
        }
        part(16,(u,v)=>edges[Math.min(edges.length-1,Math.floor(v*edges.length))],1.2);
      }
    }
    shell(12,(x,y,z)=>{
      const f=1+.032*sin(43*y+4*x+z*2);
      return [.59+.46*x*f,.473+.326*y*f-.067*x,.08+.47*z*f];
    },.93);
    tube(7,t=>[.07+.14*sin(PI*t*.84)+.05*t,.29+.87*t,-.04-.08*t],
      t=>.105+.14*(1-t)+.05*bell((t-.36)*8),.9);
  }else if(name==='heart'){
    // Tapered ventricular mass, atria, aortic arch and its three branches.
    function ventricle(t,angle){
      const r=.795*sqrt(Math.max(0,1-t*t))*(1-.4*t);
      const stripe=.046*bell((angle-1.42-.27*t)*10);
      return [.066+.27*t+.1*t*t + r*cos(angle),.308+.91*t-.07*cos(angle)*r,
        .82*r*sin(angle)-stripe+.03*sin(angle*4+3*t)*r];
    }
    part(46,(u,v)=>ventricle(2*v-1,TAU*u),1.25,-1);
    shell(7,(x,y,z)=>[-.587+.295*x,-.29+.398*y,.017+.34*z],.94);
    shell(5,(x,y,z)=>[.505+.26*x,-.3+.29*y,.04+.34*z],.84);
    tube(10,t=>[-.035-.35*cos(PI*t),-.409-.565*sin(PI*t),-.02-.26*t],
      t=>.155+.023*sin(PI*t),1.65);
    for(let i=0;i<3;i++){
      const x=-.22+i*.178;
      vessel(1.35,[[x,-.905,-.1],[x,-1.025,-.09],[x+.026*(i-1),-1.19,-.1],[x+.084*(i-1),-1.29+.05*i,-.107]],.061);
    }
    vessel(4,[[-.56,-.11,-.04],[-.65,-.48,-.02],[-.609,-.78,-.11],[-.662,-.967,-.1]],.125);
    vessel(7,[[-.17,-.135,.38],[-.015,-.91,.54],[.26,-.64,.18],[.766,-.765,.11]],.143,1.14);
    vessel(2,[[.246,-.2,-.18],[.45,-.5,-.05],[.71,-.51,0],[.84,-.526,.018]],.085);
    // Coronary tracks follow the ventricular surface and branch toward the apex.
    function branch(weight,start,end,a,b,rad){
      tube(weight,t=>{
        const v=start+(end-start)*t,angle=a+(b-a)*t+.051*sin(8*t+a*3);
        const p=ventricle(v,angle);p[2]+=.042;
        return p;
      },t=>rad*(1-.75*t),1.7);
    }
    branch(5,-.86,.952,1.16,1.72,.035);
    branch(3,-.67,-.39,1.23,2.88,.03);
    branch(2,-.72,-.3,1.19,.08,.029);
    for(let i=0;i<5;i++){
      const s=[-.53,-.31,-.01,.26,.56][i];
      branch(1.12,s,s+[.26,.41,.35,.34,.23][i],1.28+.09*i,[2.27,2.68,2.21,2.38,1.97][i],.02);
      if (i!==2) branch(1.06,s+.1,s+.34,1.28+.09*i,[.5,.18,.7,.62,1.14][i],.018);
    }
  }else if(name==='dna'){
    // Two winding tubes and 20 paired rungs, sampled in local coordinates.
    const height=2.84, radius=.395, pitch=TAU*1.86;
    const theta=t=>pitch*(t-.5)+.57;
    for(const side of [1,-1]){
      tube(34,t=>[side*radius*cos(theta(t)),height*(t-.5),side*radius*sin(theta(t))],
           t=>.049+.008*cos(19*TAU*t),.96);
    }
    for(let i=0;i<20;i++){
      const t=i/19, a=theta(t), cx=cos(a),cz=sin(a), y=height*(t-.5);
      for(const side of [1,-1]){
        tube(.64,u=>{
          const r=side*(.014+.38*u);
          return [r*cx,y,r*cz];
        },u=>.011+.006*sin(PI*u),.65);
        shell(.16,(x,v,z)=>[side*radius*cx+.067*x,y+.067*v,side*radius*cz+.067*z],1.18);
      }
    }
  }else throw Error('Unknown sculpture');
  // Quasi-uniform sampling keeps the distribution stable across frames.
  const sum=parts.reduce((s,p)=>s+p.weight,0);
  const out=[],eps=.00016;
  let start=0,used=0;
  for(const {weight,fn,brightness,orientation} of parts){
    used+=weight;
    const end=Math.round(count*used/sum),n=end-start;
    for(let i=0;i<n;i++){
      const u=(i*.618033988749895)%1,v=(i+.5)/n;
      const p=fn(u,v),dx=diff(fn(u+eps,v),p),dy=diff(fn(u,v+eps),p);
      const normal=unit(cross(dx,dy));
      const nx=normal[0]*orientation,ny=normal[1]*orientation,nz=normal[2]*orientation;
      const light=Math.max(0,-.39*nx-.69*ny+.61*nz);
      const rim=(1-Math.abs(nz))**3;
      const intensity=!nx&&!ny&&!nz?1.08:Math.max(.045,p[3]??1)*brightness*(.19+.72*light+.44*rim)*(.55+.45*Math.max(0,nz));
      out.push([p[0],p[1],p[2],intensity,nx,ny,nz]);
    }
    start=end;
  }
  return out;
}
