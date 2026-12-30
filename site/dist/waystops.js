import {railWork} from './districts/railwork.js';
import {glassShops} from './districts/glasswalk.js';
import {charmShops} from './districts/companionwalk.js';
import {storyShops} from './districts/pildong.js';
import {seaBays} from './districts/seabays.js';
import {allShops} from './districts/yongsanwalk.js';
import {railShops} from './districts/littleline.js';
import {bookStops} from './districts/wordmarket.js';
import {cartPins,needleShop} from './districts/sindang.js';
import {picnicVendors,iceShop} from './districts/sogang.js';
import {inletVendors} from './districts/inletwalk.js';
import {northStop} from './districts/northbank.js';
import {fair} from './districts/redfair.js';
import {eveningVendors} from './districts/sunsetmarket.js';
import {rest} from './districts/wildpath.js';
import {booth} from './districts/filmwalk.js';
import {letterShops} from './districts/poststops.js';
import {offices} from './districts/airmail.js';
import {wheel,teahouse} from './districts/ceramics.js';
import {lanternStudio} from './districts/creekshops.js';
import {bakery} from './districts/wausan.js';
import {signMakers} from './districts/bangsan.js';
import {studios} from './districts/songpa.js';
import {cobbler} from './districts/yeonmu.js';
import {filmStand} from './districts/wangsimni.js';
// Index only fixed, named places. The branch is a point on the original
// polyline, not a new vertex. Existing save steps and leg stamps stay stable.
import {launch,viewpoints} from './districts/views.js';
import {venues} from './districts/downtown.js';
import {bookshop} from './districts/sinchon.js';
import {studio} from './districts/saemunan.js';
import {destinations,eastDoors} from './districts/eastmarket.js';
import {ahyeonRows} from './districts/ahyeon-data.js';
import {mapoRows} from './districts/mapo-data.js';

const shop=(title,[x,z],story)=>({title,x,z,range:2.82,story});
function vendor(rows,m,d,title,story){
  const [x,z,a]=rows.find(r=>r[5]===m);
  return shop(title,[x/10+d*Math.sin(a/10000),z/10+d*Math.cos(a/10000)],story)
}
const sites=[
  ...cartPins,
  ...glassShops.map(b=>b.pin),
  ...charmShops.map(b=>b.pin),
  ...storyShops.map(s=>s.pin),
  ...allShops.map(v=>v.pin),
  ...railWork.map(q=>q.pin),...railShops.map(v=>v.pin),...seaBays.map(v=>v.pin),
  northStop,...bookStops.map(e=>e.pin),
  // From DDP the shop is on the next walk, beyond two crossings.
  // Offer it only on routes that actually pass its side of the street.
  {...shop(needleShop.title,needleShop.door,'다솜의 단추 리본을 달고 실타래 고양이와 짝꿍 사진 찍기'),maxGap:6},
  ...[...picnicVendors,iceShop].map(t=>shop(t.title,t.door,t.story)),
  ...fair.map(f=>f.pin),
  ...inletVendors.map(t=>shop(t.title,t.door,t.story)),
  ...eveningVendors.map(t=>shop(t.title,t.door,t.story)),
  shop(rest.name,rest.door,'솔바람 고개에서 하람과 꽃차를 우리고 숲 도감에 꽃잎 붙이기'),
  shop(booth.name,booth.door,'내 앨범에서 골라 만드는 영화와 시사회 표'),
  ...letterShops.map(q=>({...shop(q.title,q.door,q.story),maxGap:10})),
  ...offices.map(e=>shop(e.title,e.door,'다음 골목의 나에게 편지를 쓰거나 도착한 엽서 받기')),
  shop(wheel.title,wheel.door,'물레에서 모양을 잡고 무늬를 입혀 도자기 굽기'),
  shop(teahouse.title,teahouse.door,'내 작품 옆에 꽃차와 다과를 차려 사진 찍기'),
  shop(lanternStudio.title,lanternStudio.door,'내가 찍은 사진으로 청계천 세 컷 만들기'),
  shop(bakery.title,bakery.door,'소를 넣고 붕어빵을 직접 구워 보기'),
  ...signMakers.map(m=>shop(m.title,m.door,'내 글씨와 색으로 '+m.trade+' 만들기')),
  ...studios.map(d=>shop(d.title,d.door,d.story)),
  ...viewpoints.map(v=>{
    const [x,z]=v.approach||v.spot;
    return {x,z,title:v.name,aim:v.target||v.aim,maxGap:v.maxGap,range:v.approach?0:1.05,story:v.view+' · '+(v.button||'한강 사진 찍기')}
  }),
  shop(cobbler.title,cobbler.door,'가죽과 끈을 골라 직접 만든 구두 신고 걷기'),
  shop(filmStand.name,filmStand.door,'첫차부터 막차까지 필름 한 장 인화하기'),
  shop(bookshop.title,bookshop.door,'신촌 책방에서 이야기의 결말 고르기'),
  ...[...venues,studio].map(d=>shop(d.title,d.door,d.entrance)),
  ...destinations.map((d,i)=>shop(d.title,eastDoors[i],['신당 떡볶이 맛보기','행당동 하늘 판화 고르기','꽃다발 고르기','소풍 도시락 고르기'][i])),
  vendor(ahyeonRows,2531,2,'배꽃 리본 가게','나리가 만든 리본을 머리에 달고 함께 사진 찍기'),
  vendor(ahyeonRows,3664,2,'북아현 그림방','유진의 골목 수채화'),
  vendor(mapoRows,929,1.86,'상수 노을 레코드','윤재의 음반 책갈피'),
  vendor(mapoRows,1473,1.86,'강바람 다실','보라의 독막로 꽃차'),
  {x:launch[0],z:launch[1],title:'청계천 소원등',story:'물길에 소원 띄우기',range:1.1}
];

const cache=new WeakMap();
export function wayStops(route){
  if(!route||route.local||route.bike)return [];
  if(cache.has(route))return cache.get(route);
  const list=[];
  for(const pin of sites){
    if(pin===northStop&&/^dock(street|bridge)(back)?$/.test(route.id))continue;
    let best=null;
    for(let step=1;step<route.points.length;step++){
      const [x,z]=route.points[step-1],[a,b]=route.points[step];
      const dx=a-x,dz=b-z,len=dx*dx+dz*dz;
      if(!len)continue;
      const f=Math.max(0,Math.min(1,((pin.x-x)*dx+(pin.z-z)*dz)/len));
      const anchor=[x+f*dx,z+f*dz],gap=Math.hypot(pin.x-anchor[0],pin.z-anchor[1]);
      if(gap>Math.min(route.maxStopGap??Infinity,pin.maxGap??105)||best&&best.gap<=gap)continue;
      best={pin,step,anchor,gap,remaining:route.remaining[step]+(1-f)*Math.sqrt(len)}
    }
    if(route.interiorStops&&best&&Math.min(best.remaining,route.remaining[0]-best.remaining)<.01)continue;
    // Don't offer another stop right on top of the start or finish.
    if(best&&(best.gap>4||best.remaining>3&&route.remaining[0]-best.remaining>3))list.push(best)
  }
  list.sort((a,b)=>b.remaining-a.remaining);
  cache.set(route,list);
  return list
}
export function upcomingStops(route,step=1,remaining=route?.remaining[0]){
  return wayStops(route).filter(s=>s.step>=step&&s.remaining<=remaining+.25)
}
