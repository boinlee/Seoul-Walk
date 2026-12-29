import {segments,lineDistance,contains} from './geography.js';

// Sample both banks in a common east-west grid. Ignore artificial seams in
// the clipped polygons, and leave the entire width of each crossing clear.
export function spans(f,roads,X,width){
  const result=[],lines=segments(f.p,true);
  for(let i=Math.ceil(X/8);i*8<X+width;i++){
    const x=i*8+3;
    if(x<6956||x>9600)continue;
    const cuts=[];
    for(const s of lines)if((s.x>x)!==(s.x+s.dx>x))cuts.push(s.z+s.dz*(x-s.x)/s.dx);
    if(cuts.length!==2)continue;
    const [a,b]=cuts.sort((a,b)=>a-b);
    if(a<2210||b>2445||b-a<3.36||b-a>24)continue;
    const z=(a+b)*.5;
    if(roads.some(r=>(r.bridge||r.stones)&&r.lines.some(s=>lineDistance(x,z,s)<r.width/2+4.7)))continue;
    if(Math.abs(x-7546)<6)continue;
    result.push({x,z,a,b,i})
  }
  return result
}

export function stonePositions(f){
  const steps=[];
  for(const s of f.lines){
    const n=Math.ceil(s.l/.83);
    for(let j=0;j<n;j++){
      const u=(j+.5)/n;
      steps.push({x:s.x+u*s.dx,z:s.z+u*s.dz,l:s.l/n,angle:Math.atan2(-s.dz,s.dx)})
    }
  }
  return steps
}

// OSM bridge geometry can continue across both bank paths. Fence only
// the span over water so a pedestrian can walk past either end.
export function railSpan(s,features){
  const water=features.filter(f=>f.kind==='a');
  const wet=d=>water.some(f=>contains(f,s.x+s.dx*d/s.l,s.z+s.dz*d/s.l));
  let lo=0,hi=s.l;
  while(lo<s.l&&!wet(lo))lo+=.125;
  while(hi>lo&&!wet(hi))hi-=.125;
  return [Math.max(0,lo-.28),Math.min(s.l,hi+.28)]
}
