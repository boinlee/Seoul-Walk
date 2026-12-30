// The new walks are slices of the published Hongdae–Hangang route. The
// original vertices and saved city-course steps must not be renumbered.
import {unpack} from './geography.js';
import {parkWalk} from './forestpath.js';
import {southDocks} from './cyclepath.js';
import {parkPlots} from './parkplots.js';

export const northEnd=[2536.996,5208.141];
export const spanLinks=[
  ['mapowalk',7,'홍대','상수 음반 골목','서강대교 북단','상수 나루길'],
  ['wingwalk',6,'서강대교 북단','종이새 여울','서강 나루 대여소','서강대교 산책길']
];
// Distance along the last 713 m of the mapped bridge sidewalk. Positive
// offsets point out over the river. Supports stand outside the rails.
const x=2266.3,z=5746.3,dx=1932.9-x,dz=6376.5-z,length=Math.hypot(dx,dz);
export const riverAngle=Math.atan2(dx,dz);
export const byWater=(m,across=0)=>[x+(dx*m-dz*across)/length,z+(dz*m+dx*across)/length];
// Preserve the slight bend at the island. The street-level map leaves a
// transverse opening for the bike lane and walkway near the south landing.
export const spanPosts=[];
function runLights(first,count,arches,angle,point,island){
  for(const m of arches){
    const title=island&&m===332?'밤섬 물길':!island&&(m===231||m===279)?'종이새 여울':null;
    spanPosts.push({at:point(m),angle,arch:true,title})
  }
  for(let i=0;i<count;i++){
    const m=first+i*19.5;
    if(arches.some(g=>Math.abs(g-m)<10))continue;
    if(!island&&(Math.abs(m-255)<32||Math.abs(m-604)<10))continue;
    spanPosts.push({at:point(m),angle,i})
  }
}
const bend=Math.atan2(-223.3,431.4);
runLights(118,19,[173,332,435],bend,m=>[2489.6+m*Math.sin(bend),5314.9+m*Math.cos(bend)],true);
runLights(21,32,[47,173,231,279,394,558],riverAngle,byWater,false);
export const flight={
  key:'sogangbird',name:'서강대교 종이새',short:'종이새 여울',spot:byWater(255),target:byWater(264,19),
  view:'한강 위의 첫 비행',button:'종이새 날리기',pitch:-.186,radius:9
};
export const paperColors=[
  ['살구 노을',0xff865e,0xffdc80],['파도 물빛',0x38c6ed,0xb0fff2],['라일락 구름',0xb796ff,0xffb3db]
];
export const flightStart=[flight.key,flight.name,...flight.spot,
  Math.atan2(flight.spot[0]-flight.target[0],flight.spot[1]-flight.target[1]),flight.pitch];
export function sogangWalk(courses,row,back){
  const line=courses.find(([a,b])=>a===7&&b===6);
  if(!line)return null;
  const [key,from,a,b,c,area]=row,pts=unpack(line[3]);
  const find=(u,v)=>pts.findIndex(([x,z])=>u===x&&v===z);
  const start=find(2537.7,5206.5),water=find(x,z),end=find(2034.4,6304.9);
  if(start<1||water<=start||end<=water)return null;
  const path=from===7?[...pts.slice(0,start+1),northEnd]:
    [northEnd,...pts.slice(start+1,water+1),flight.spot,...pts.slice(water+1,end+1),southDocks[0].door];
  const mid=from===7?path.reduce((best,p)=>Math.hypot(p[0]-2317.82,p[1]-4688.22)<
    Math.hypot(best[0]-2317.82,best[1]-4688.22)?p:best):flight.spot;
  return parkWalk(path,[a,b,c],mid,from,key,area,back)
}

// Use the exact foreground positions of the picnic merchants. Reusing the
// coordinates also lets the camera check the sightline to a loaded vendor.
export const picnicVendors=parkPlots.filter(p=>p.m===3796||p.m===3989).map(p=>{
  const food=p.m===3989;
  const at=(u,v)=>[p.x+p.c*u+p.s*v,p.z-p.s*u+p.c*v];
  return {key:food?'ramyeon':'picnic',kind:food?15:14,m:p.m,at,angle:p.a,walker:1.19,door:at(0,1.89),
    title:food?'여의도 한강 라면':'강바람 소풍 바구니',
    story:food?'단우와 달걀 라면 또는 치즈 라면을 끓여 사진 찍기':'하나에게 돗자리나 소풍 바구니를 받고 기념사진 찍기'}
});
// The north-facing wall of building 15657900. The shop and menu are fictional.
const angle=Math.atan2(4.1,-8.8),c=Math.cos(angle),s=Math.sin(angle);
const at=(u,v)=>[2029.2+u*c+v*s,6312.25-u*s+v*c];
export const iceShop={
  key:'riverice',title:'강변 매점',portraitHeight:2.231,angle,at,door:at(-.82,1.65),kind:44,
  story:'해인이가 얼린 수박바와 소다바 중 하나를 골라 함께 사진 찍기',
  dialog:['얼음과자','해인','다리를 걸어오셨어요? 강바람이랑 잘 어울리는 얼음과자가 있어요.',
    ['강변 수박바','한입 베어 무니 초콜릿 씨앗 세 개가 나란히 보여요.'],
    ['나루 소다바','파란 소다 얼음 사이로 흰 우유 구름이 흘러가요.']]
};
export const iceStart=['riverice',iceShop.title,...at(0,5.39),angle,.039];
