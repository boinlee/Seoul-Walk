// The 2–5 leg follows three marked crossings, in walking order. The
// connectors around the two south corners are footways, not crossings.
const old=[[7715.5,2635.2],[7715.6,2640.5],[7730.6,2639.8],[7747.5,2639.5],
  [7745.2,2618.2],[7744.1,2590.2],[7809.6,2584.4]];
export const samil=[old[0],[7716.1,2657.9],[7722.5,2657.9],[7724.3,2667.3],
  [7759,2666.2],[7763.8,2659.1],[7763.3,2636.3],[7750.4,2631.6],
  [7748.8,2589.8],old.at(-1)];
const same=(p,q)=>p&&p[0]===q[0]&&p[1]===q[1];
const cache=new WeakMap(),extra=samil.length-old.length;
function section(r){
  if(!r?.points||r.local)return;
  if(cache.has(r))return cache.get(r);
  const a=r.points.findIndex(p=>same(p,samil[0]));
  const dir=same(r.points[a+1],samil[1])?1:-1,b=a+(samil.length-1)*dir;
  const span=a>=0&&samil.every((q,i)=>same(r.points[a+i*dir],q))?
    {start:Math.min(a,b),end:Math.max(a,b),back:dir<0}:null;
  cache.set(r,span);return span
}
export function samilSpan(route,step){
  const s=section(route);
  if(s&&step>s.start&&step<=s.end)return s
}
export function samilCue(route,step,left){
  const s=samilSpan(route,step);if(!s)return '';
  const i=step-s.start,ends=s.back?[4,6,9]:[1,4,6];
  const index=ends.indexOf(i),d=Math.max(1,Math.round(left-route.remaining[step]));
  if(index!==-1)return '삼일대로 '+(index+1)+'/3 · '+d+' m';
  if(s.back&&i<=3)return i===3?'오른쪽 횡단보도':'삼일대로 건널목 방면';
  if(!s.back&&i>=7)return i===7?'왼쪽 보도로':'인쇄 골목 방면';
  return '다음 횡단보도까지 '+Math.ceil(left-route.remaining[s.start+ends.find(n=>n>i)-1])+' m'
}
function projection({x,z},[a,b],[c,d]){
  const dx=c-a,dz=d-b,t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  const u=a+t*dx,v=b+t*dz;
  return {x:u,z:v,d:Math.hypot(u-x,v-z),yaw:Math.atan2(-dx,-dz)}
}
export function resumeSamil(route,saved){
  if(!saved||saved.samilVersion||!Number.isInteger(saved.step))return saved;
  const s=section(route);
  if(!s||saved.step<=s.start||saved.step>=route.points.length-extra)return saved;
  // All following legs move by exactly three indices, including the paused
  // leg while visiting a shop. Leave the player's own position untouched.
  const now={...saved,samilVersion:1};
  if(saved.step>s.end-extra){now.step+=extra;return now}
  const prev=s.back?old.slice().reverse():old,j=saved.step-s.start;
  const here=projection(saved,prev[j-1],prev[j]);
  let best=Infinity,match;
  for(let step=s.start+1;step<=s.end;step++){
    const p=projection(saved,route.points[step-1],route.points[step]);
    if(p.d<best){best=p.d;match=p;now.step=step}
  }
  if(saved.nearby||here.d>1.5){
    // A detour can be on either side of the intersection. Resume from the
    // corresponding incoming/outgoing kerb instead of moving the shop.
    now.step=s.start+(s.back?[1,2,2,3,9,9]:[1,1,7,8,8,9])[j-1]
  }else Object.assign(now,{x:match.x,z:match.z,yaw:match.yaw});
  return now
}

export const eveningPaper={
  name:'삼일대로 저녁신문',spot:[7760.92,2663.36],target:[7769.7,2666.4],
  angle:-Math.PI/2,at:(u,v)=>[7769.7-v,2666.4+u],radius:6.6,view:'가판대의 마지막 호외',button:'가판대 사진 찍기',pitch:.045
};
export function paperHit(x,z){
  const [a,b]=eveningPaper.target;
  return Math.abs(x-a)<1.32&&Math.abs(z-b)<3.63
}
export function samilSpace(x,z){
  return (x>7754&&x<7775&&z>2657&&z<2673)||(x>7746&&x<7752.6&&z>2587&&z<2635)
}
