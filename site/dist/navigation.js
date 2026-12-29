// Small square navigation mesh around each shop. Nodes are retained only when
// the walker's clearance disk fits; adjacency respects walls and the riverside.
export function walker(p,blocked,height){
  const step=.49,nodes=new Map(),radius=6,anchor=p.obj.position.clone();
  const key=(i,j)=>(i+radius)*32+j+radius;
  for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
    const x=anchor.x+step*i,z=anchor.z+step*j;
    if((i||j)&&blocked(x,z))continue;
    const h=height(x,z);
    if(Math.abs(h-anchor.y)>.45)continue;
    nodes.set(key(i,j),{x,z,h,i,j,neighbors:[]})
  }
  for(const v of nodes.values())for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const b=nodes.get(key(v.i+dx,v.j+dz));
    if(b&&!blocked((v.x+b.x)/2,(v.z+b.z)/2))v.neighbors.push(b)
  }
  const home=nodes.get(key(0,0));let current=home,next=home,route=[],wait=5+p.id,phase=-1,stepNo=0;
  function plan(back,hour){
    const q=[current],prev=new Map([[current,null]]);
    for(const v of q)for(const b of v.neighbors)if(!prev.has(b)){q.push(b);prev.set(b,v)}
    const angle=hour*.287+p.id*2.37+stepNo++*1.73;
    const dist=v=>Math.hypot(v.i-4*Math.sin(angle),v.j-4*Math.cos(angle));
    let v=back?home:q.reduce((a,b)=>dist(a)<dist(b)?a:b);
    route=[];while(v&&v!==current){route.unshift(v);v=prev.get(v)}
  }
  return function(t,dt,hour,paused){
    const pos=p.obj.position;
    if(paused)return 0;
    const schedule=hour<7||hour>=21?0:hour<16?1:2;
    if(schedule!==phase){phase=schedule;wait=t+(phase===0?0:p.id+4)}
    if(!route.length&&t>wait){
      plan(phase===0||(stepNo%2===1),hour);wait=t+(phase===1?12:18)+p.id
    }
    if(!route.length)return 0;
    next=route[0];let x=next.x-pos.x,z=next.z-pos.z,d=Math.hypot(x,z),f=Math.min(1,dt*.83/Math.max(.001,d));
    pos.x+=x*f;pos.z+=z*f;pos.y=height(pos.x,pos.z);p.ry=Math.atan2(x,z);
    if(f>=1){current=route.shift();if(!route.length&&phase===0)p.ry=p.startYaw}
    return .44
  }
}
