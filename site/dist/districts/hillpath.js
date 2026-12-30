// On the Hongdae → Gwanghwamun line. Endpoints are shared exactly with
// sinchon and saemunan, so resuming at either seam needs no position change.
import {guidedThread,threadWalk} from './threadwalk.js';
import {parkWalk} from './forestpath.js';
export const hillScenes=[
  {key:'popbook',name:'북아현 팝업북',short:'팝업북',button:'그림책 펼치기',view:'종이로 접은 서울의 밤',
    spot:[4802.69,3125.97],target:[4797.19,3107.79],pitch:-.13,span:18.5,half:8.34,depth:4.65},
  {key:'catride',name:'충정로 고양이 열기구',short:'고양이 열기구',button:'고양이 열기구 타기',view:'지붕 위로 둥실',
    spot:[5518.74,2832.71],target:[5532.51,2845.8],pitch:-.25,span:14.9,half:5.45,depth:5.45}
].map(v=>{
  const angle=Math.atan2(v.spot[0]-v.target[0],v.spot[1]-v.target[1]);
  return {...v,angle,s:Math.sin(angle),c:Math.cos(angle),radius:8.1}
});
export const hillStarts=[
  ['threadwalk','고양이의 실타래 → 북아현 팝업북'],['threadwalkback','고양이의 실타래 → 이대 옷장길'],
  ['hillwalk','이대 옷장길 → 북아현 → 서대문역'],['hillwalkback','서대문역 → 북아현 → 이대 옷장길'],
  ...hillScenes.map(q=>[q.key,q.name,...q.spot,q.angle,q.pitch])
];
export const hillStamp='북아현에서 충정로까지 · 그림책과 열기구';
export function hillWalk(rows,id,unpack){
  const row=rows.find(([a,b])=>a===7&&b===1);
  if(!row||!guidedThread(id)&&!['hillwalk','hillwalkback'].includes(id))return null;
  const points=unpack(row[3]);
  const first=points.findIndex(([x,z])=>x===4041.1&&z===3465.8);
  const last=points.findIndex(([x,z])=>x===5868.4&&z===2626.9);
  if(first<0||last<=first)return null;
  if(guidedThread(id)){
    // Cut just this shorter trail at the pop-up book's projection on the road.
    // Original vertices (and saved step indices on the longer route) stay intact.
    const end=points.findIndex(([x,z])=>x===4777.8&&z===3133.5);
    if(end<=first||end>=last)return null;
    const [x,z]=points[end],[u,v]=points[end+1],[a,b]=hillScenes[0].spot;
    const dx=u-x,dz=v-z,t=((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz);
    if(!(t>0&&t<1))return null;
    const path=points.slice(first,end+1);path.push([x+t*dx,z+t*dz]);
    return parkWalk(path,['이대 옷장길','초승달 벽화','북아현 팝업북'],threadWalk[2].spot,7,'threadwalk','고양이의 실타래',id==='threadwalkback')
  }
  return parkWalk(points.slice(first,last+1),['이대 옷장길','북아현','서대문역'],hillScenes[0].spot,7,'hillwalk','그림책 언덕',id==='hillwalkback')
}
export function hillRegion(x,z){
  if(x>4758&&x<4842&&z>3068&&z<3150)return hillScenes[0];
  if(x>5483&&x<5574&&z>2798&&z<2889)return hillScenes[1]
}
// The pages occupy a rectangle, while the launch pad is round.
export function hillObstacle(x,z){
  const e=hillRegion(x,z);
  if(!e)return;
  const u=x-e.target[0],v=z-e.target[1];
  if(e===hillScenes[1]?u*u+v*v<e.depth**2:Math.abs(u*e.c-v*e.s)<e.half&&Math.abs(u*e.s+v*e.c)<e.depth)return e
}
// Shared by camera and basket. Only the rendered avatar leaves the ground.
export function altitude(t,launched){
  const s=Math.min(1,Math.max(0,(t-launched)/6.7));
  return .46+.17*Math.sin(t*1.47)+25*s*s*(3-2*s)
}

// Only offer an adjoining walk at its actual first point. The location
// alone suffices after reload, even when there is no longer an active route.
const joins=[
  [[3109.2,3782.4],[[7,'sinchon'],[7,'wausanback']]],
  [[4041.1,3465.8],[[7,'hillwalk'],[7,'sinchonback'],[7,'threadwalk']]],
  [hillScenes[0].spot,[[7,'threadwalkback']]],
  [[5868.4,2626.9],[[1,'saemunan'],[7,'hillwalkback']]]
];
export function nextTrails(x,z){
  return joins.find(([[a,b]])=>Math.hypot(x-a,z-b)<1.66)?.[1]||[]
}
