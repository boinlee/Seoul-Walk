const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
export function span(path){
  const cache=new WeakMap();
  return (route,step)=>{
    if(!route?.points||!step||route.local)return;
    // Namsan → Euljiro → Seongsu retraces the same corner in both
    // directions. Match the active occurrence, not just the first one.
    if(!cache.has(route)){
      const spans=[];
      route.points.forEach((p,a)=>{
        if(!same(p,path[0]))return;
        for(const dir of [1,-1]){
          if(!path.every((q,j)=>same(route.points[a+j*dir],q)))continue;
          const b=a+(path.length-1)*dir;
          spans.push({a,dir,start:Math.min(a,b),end:Math.max(a,b)})
        }
      });
      cache.set(route,spans)
    }
    return cache.get(route).find(s=>step>s.start&&step<=s.end)
  }
}
export function project(p,[x,z],[u,v]){
  const dx=u-x,dz=v-z,t=Math.max(0,Math.min(1,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz)));
  const a=x+t*dx,b=z+t*dz;
  return {x:a,z:b,t,d:Math.hypot(a-p.x,b-p.z)}
}

// Moved kerbs keep the vertex count. Match the same directed leg so an
// old save at the end of a turn cannot cut diagonally across traffic.
export function onNewEdge(saved,s,old,path,key){
  const j=(saved.step-s.a)*s.dir;
  const {d,t}=project(saved,old[j-s.dir],old[j]);
  if(d>1.45)return saved;
  const [x,z]=path[j-s.dir],[u,v]=path[j];
  return {...saved,x:x+(u-x)*t,z:z+(v-z)*t,yaw:Math.atan2(x-u,z-v),[key]:1}
}
