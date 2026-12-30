import {foxDetour} from './districts/foxpath.js';
// Short walks on the streets that are already loaded. A weighted A* search
// uses the same blocked() query as a walking character, including furniture,
// bridge rails and islands. Never route across a gap in the loaded map.
const {hypot,min,max,ceil}=Math;
const directions=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
const unit=1.24;
export function validPin(pin){
  return pin&&Number.isFinite(pin.x)&&Number.isFinite(pin.z)&&typeof pin.title==='string'&&
    pin.title.length<=40&&(!pin.aim||Array.isArray(pin.aim)&&pin.aim.length===2&&pin.aim.every(Number.isFinite))&&
    Number.isFinite(pin.range)&&pin.range>=0&&pin.range<=3.45
}
function push(heap,node){
  let i=heap.length;
  while(i>0){
    const j=(i-1)>>1;
    if(heap[j].score<=node.score)break;
    heap[i]=heap[j];i=j
  }
  heap[i]=node
}
function pop(heap){
  const first=heap[0],last=heap.pop();
  if(heap.length){
    let i=0;
    while(true){
      let j=i*2+1;
      if(j>=heap.length)break;
      if(heap[j+1]?.score<heap[j].score)j++;
      if(last.score<=heap[j].score)break;
      heap[i]=heap[j];i=j
    }
    heap[i]=last
  }
  return first
}
export function clearLine(blocked,[a,b],[x,z]){
  const parts=ceil(hypot(a-x,b-z)/.155);
  for(let i=1;i<=parts;i++)if(blocked(a+(x-a)*i/parts,b+(z-b)*i/parts))return false;
  return true
}
export function localRoute(pin,points){
  const remaining=points.map(()=>0);
  for(let i=points.length-2;i>=0;i--){
    const [x,z]=points[i],[a,b]=points[i+1];
    remaining[i]=remaining[i+1]+hypot(x-a,z-b)
  }
  return {local:pin,points,remaining,length:remaining[0],legs:[{end:points.length-1}],title:pin.title}
}
export function localPath(blocked,here,pin){
  if(!validPin(pin))return null;
  const [sx,sz]=here,{x,z,range}=pin;
  const initial=hypot(x-sx,z-sz);
  if(initial>157||initial<=range+.16||!range&&blocked(x,z))return null;
  const across=(a,b)=>clearLine(blocked,a,b);
  // An interaction target may be inside its own stall. Stop in front of
  // it, checking the line of sight on the approach to the counter.
  function approach(at){
    const [a,b]=at,d=hypot(x-a,z-b);
    if(d<.001)return at;
    const t=max(0,1-range/d);
    const end=[a+(x-a)*t,b+(z-b)*t];
    if(range&&blocked(...end))return;
    if(range&&range>2.5){
      for(let m=range-.26;m>1.56;m-=.29)
        if(blocked(x+(a-x)*m/d,z+(b-z)*m/d,true))return
    }
    if(across(at,end))return end
  }
  const branch=foxDetour(here,pin);
  if(branch)return branch.slice(1).every((p,i)=>across(branch[i],p))?localRoute(pin,branch):null;
  const straight=approach(here);
  if(straight)return localRoute(pin,[here,straight]);
  const left=max(-127,min(x-sx,0)-77),right=min(127,max(x-sx,0)+77);
  const top=max(-127,min(z-sz,0)-77),bottom=min(127,max(z-sz,0)+77);
  const root={point:here,i:0,j:0,score:0,cost:0,key:0};
  const heap=[root],costs=new Map([[0,0]]),closed=new Set();
  // Bound work even for a tap across a river with no crossing in view.
  while(heap.length&&closed.size<5400){
    const node=pop(heap);
    if(closed.has(node.key))continue;
    closed.add(node.key);
    const [u,v]=node.point;
    if(hypot(u-x,v-z)<range+3.2){
      const end=approach(node.point);
      if(end){
        const path=[end];
        for(let p=node;p;p=p.parent)path.push(p.point);
        // Remove grid zigzags only if the whole shortcut is walkable.
        const line=[here];
        for(let i=path.length-1;i>0;){
          let j=0;
          while(j<i-1&&!across(path[i],path[j]))j++;
          if(hypot(path[i][0]-path[j][0],path[i][1]-path[j][1])>.001)line.push(path[j]);
          i=j
        }
        if(line.length>1)return localRoute(pin,line)
      }
    }
    for(const [di,dj] of directions){
      const i=node.i+di,j=node.j+dj,key=i*512+j,dx=unit*i,dz=unit*j;
      if(dx<left||dx>right||dz<top||dz>bottom||closed.has(key))continue;
      const cost=node.cost+(di&&dj?Math.SQRT2:1)*unit;
      if((costs.get(key)??Infinity)<=cost)continue;
      const a=sx+dx,b=sz+dz;
      if(blocked(a,b)){closed.add(key);continue}
      if(!across(node.point,[a,b]))continue;
      costs.set(key,cost);
      push(heap,{i,j,key,cost,score:cost+1.23*hypot(a-x,b-z),point:[a,b],parent:node})
    }
  }
  return null
}
