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
