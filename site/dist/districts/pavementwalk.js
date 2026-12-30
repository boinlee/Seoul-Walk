// Positions are decimetres in the same plane as the OSM tiles. Keep a
// small spatial index independent of transient shop and pavement meshes.
const {hypot,min,max,floor,PI}=Math;
export function indexWalks(rows){
  const cells=new Map(),id=(x,z)=>(x>>5)*1024+(z>>5);
  rows.forEach(([a,b,u,v,area],i)=>{
    const x=a/10,z=b/10,dx=u/10,dz=v/10,length=hypot(dx,dz);
    const key=id(x+dx/2,z+dz/2);
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push({x,z,dx,dz,area,i,length,yaw:Math.atan2(dx,dz)})
  });
  return (x,z,range=36)=>{
    const out=[],r=range+10;
    for(let a=(x-r)>>5;a<=(x+r)>>5;a++)for(let b=(z-r)>>5;b<=(z+r)>>5;b++){
      for(const s of cells.get(a*1024+b)??[]){
        const d=hypot(x-s.x-s.dx/2,z-s.z-s.dz/2);
        if(d<range)out.push({s,d})
      }
    }
    return out.sort((a,b)=>a.d-b.d)
  }
}
// Use the longest unobstructed stretch after transient fixtures load.
// Take small steps so a single post splits a walk instead of being skipped.
export function clearStretch(s,blocked){
  const n=Math.ceil(s.length/.238);
  let start=0,l=0,r=0;
  for(let i=0;i<=n;i++){
    const x=s.x+s.dx*i/n,z=s.z+s.dz*i/n;
    if(blocked(x,z)){start=i+1;continue}
    if(i-start>r-l){l=start;r=i}
  }
  if((r-l)*s.length/n<3.5)return null;
  const lo=l/n+.19/s.length,scale=(r-l)/n-.38/s.length;
  return {...s,x:s.x+s.dx*lo,z:s.z+s.dz*lo,dx:s.dx*scale,dz:s.dz*scale,length:s.length*scale}
}
export function pace(s,t){
  const walk=s.length/(.98+.088*(s.i%6)),wait=1.49+(s.i%3)*.48;
  const phase=t+s.i*4.621,half=walk+wait,back=floor(phase/half)%2;
  const local=phase%half;
  // Leave the last half second for an eased turn while the feet rest.
  const turn=min(1,max(0,(local-walk-wait+.64)/.64));
  const f=min(1,local/walk),d=back?1-f:f;
  return {x:s.x+d*s.dx,z:s.z+d*s.dz,yaw:s.yaw+PI*(back+turn*turn*(3-2*turn)),
    strength:min(.784,max(0,(walk-local)*3),local*3)}
}

// Predict the walker's crossing of a neighbour's path. Choose a shoulder
// once, in world coordinates, so a camera drag cannot reverse a sidestep.
// The main walking phase pauses until the neighbour returns to the path.
export function passingRoom(origin,walker,vx,vz,wet,clear,path,step){
  const speed=hypot(vx,vz);
  if(speed<.24||speed>18)return null;
  const x=origin.x-walker.x,z=origin.z-walker.z;
  let nx=vz/speed,nz=-vx/speed,along=z*nx-x*nz,side=x*nx+z*nz;
  const safe=wet?1.47:1.16,reach=max(2.83,.43*speed+.438);
  // In guided mode a turn can be closer than one stride. Resolve the
  // closest point on the next few metres, before the walker turns.
  if(path&&path[step]){
    let a=walker.x,b=walker.z,travel=0,best=Infinity;
    for(let j=step;j<path.length&&travel<reach&&j<step+6;j++){
      const [u,v]=path[j],length=hypot(u-a,v-b);
      if(length>.001){
        const sx=(u-a)/length,sz=(v-b)/length;
        const d=min(reach-travel,length,max(0,(origin.x-a)*sx+(origin.z-b)*sz));
        const dx=origin.x-a-d*sx,dz=origin.z-b-d*sz,gap=hypot(dx,dz);
        if(gap<best){
          best=gap;along=travel+d;nx=sz;nz=-sx;side=dx*nx+dz*nz
        }
        travel+=length
      }
      a=u;b=v
    }
    if(best>=safe-.09)return null
  }
  if(along<.08||along>reach||Math.abs(side)>=safe-.09)return null;
  const sign=side<0?-1:1;
  let best=null,room=Math.abs(side)+.12;
  for(const direction of [sign,-sign]){
    const distance=safe-direction*side;
    if(distance>1.67)continue;
    const count=Math.ceil(distance/.158);
    for(let i=1;i<=count;i++){
      const d=direction*distance*i/count;
      // The far shoulder is only useful if there is still time to cross.
      if(direction!==sign&&Math.abs(d)>along*3.86/speed)break;
      if(!clear(origin.x+nx*d,origin.z+nz*d))break;
      const gap=Math.abs(side+d);
      if(gap>room){
        room=gap;best={x:origin.x,z:origin.z,dx:nx*d,dz:nz*d,distance:Math.abs(d),travel:0,
          reach:max(3.1,along+.39),back:false}
      }
    }
    if(room>=safe-.01)break
  }
  return best
}
export function passStep(step,walker,dt){
  const gap=hypot(walker.x-step.x,walker.z-step.z);
  if(gap>step.reach)step.back=true;
  else if(gap<2.62)step.back=false;
  step.travel=max(0,min(step.distance,step.travel+dt*(step.back?-1.78:3.78)));
  const t=step.travel/step.distance,f=t*t*(3-2*t);
  return {x:step.x+f*step.dx,z:step.z+f*step.dz,walking:t>0&&t<1,done:step.back&&t===0}
}
