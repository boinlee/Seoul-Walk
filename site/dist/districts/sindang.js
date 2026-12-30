// The display cases were fitted against the existing OSM road, park, water
// and building layers with tools/songpa.places((5,8), range(9,11),
// range(2,4), 2168, 53). Keep the gaps at the crossings open.
import {ddpEnd} from './clothwalk.js';
import {parkWalk} from './forestpath.js';
import {ribbons} from '../ribbons.js';
export const sewingRows=[
  [97624,27393,-3572,60,48,2237,'옷깃 자수','꽃실'],
  [97705,27423,-3572,64,41,2246,'달단추 수예점','리본'],
  [97786,27453,-3572,68,48,2254,'보름 실상회','실패'],
  [98033,27526,-3331,64,41,2280,'혜성 원단','비단'],
  [98109,27571,-3331,68,48,2289,'오후의 보자기','조각보'],
  [98435,27674,-2693,68,48,2323,'무지개 지퍼','지퍼'],
  [99356,27647,1544,64,41,2418,'단풍 뜨개방','털실'],
  [99444,27651,1544,68,48,2427,'고양이 단추','단추'],
  [99614,27624,1544,60,48,2444,'실타래 고양이','수틀'],
  [99958,27586,1314,60,48,2479,'별무늬 양장점','양장'],
  [100299,27537,1464,60,48,2513,'신당 색실','색실'],
  [100378,27482,1464,64,41,2522,'꽃잎 한복','한복'],
  [100464,27470,1464,68,48,2530,'노을 누비','누비'],
  [100641,27487,1464,60,48,2548,'초승달 매듭','매듭'],
  [100726,27474,1464,64,41,2556,'은하수 구슬','구슬']
];
function frame(m){
  const [x,z,r,,,,title]=sewingRows.find(row=>row[5]===m);
  const angle=r/10000,c=Math.cos(angle),s=Math.sin(angle);
  return {title,angle,at:(u,v)=>[x/10+u*c+v*s,z/10-u*s+v*c]}
}
const shop=frame(2246),hoop=frame(2444);
export const pair=ribbons.filter(r=>r.button);
export const needleShop={...shop,key:'moonbutton',door:shop.at(-.859,1.7),kind:45,
  portrait:{offset:.054,fov:54,span:2.04,height:1.86},
  dialog:['단추 리본','다솜','두 골목 너머에 커다란 고양이가 있어요. 이 리본을 달고 찾아가면 고양이도 같은 색 리본을 매요.',
    [pair[0].name,'노란 실로 하늘빛 단추를 꿰매 드렸어요. 고양이와 함께 사진도 남겨 보세요.'],
    [pair[1].name,'산딸기색 천에 자개 단추를 달았어요. 실타래 고양이는 이 색을 특히 좋아해요.']]};
export const spoolCat={...hoop,key:'spoolcat',name:'퇴계로 실타래 고양이',short:hoop.title,
  view:'수틀에 앉은 고양이',spot:hoop.at(0,4.47),target:hoop.at(0,-1.88),radius:8.4,pitch:-.18,button:'고양이와 사진 찍기'};
export const ribbonStops=[needleShop.title,spoolCat.name];
export const pairStamp='퇴계로 짝꿍 리본 · 고양이와 한 컷';
export const sindangGate=[10479.2,2693.2];
const labels=['동대문 DDP',hoop.title,'신당'];
export const stitchStarts=[
  ['ribbonwalk',labels[0]+' → '+labels[2]],['ribbonwalkback',labels[2]+' → '+labels[0]],
  [needleShop.key,shop.title,...shop.at(0,4.5),shop.angle,.019],
  [spoolCat.key,spoolCat.name,...spoolCat.spot,hoop.angle,-.154]
];
export function ribbonWalk(courses,back,unpack){
  const line=courses.find(([a,b])=>a===5&&b===8);
  if(!line)return null;
  const path=unpack(line[3]),index=([u,v])=>path.findIndex(([x,z])=>x===u&&z===v);
  const first=index([9697.2,2702.2]),last=index(sindangGate);
  if(first<1||last<=first||path[first-1][0]!==9683.5||path[first-1][1]!==2704.4)return null;
  // The DDP viewpoint already lies on this edge. Do not add vertices to
  // the city route or change the indices used by previously saved walks.
  return parkWalk([ddpEnd,...path.slice(first,last+1)],labels.slice(),spoolCat.spot,5,'ribbonwalk','퇴계로 수예길',back)
}
export function sewingClear(x,z){
  if(x<9755||x>10090||z<2722||z>2791)return false;
  return Math.hypot(x-needleShop.door[0],z-needleShop.door[1])<9.8||
    Math.hypot(x-spoolCat.spot[0],z-spoolCat.spot[1])<12
}

// Keep the existing cart footprints and walking clearance. Change the
// stock only at three flower stands along the same side of Toegye-ro.
const specials=[
  [9976.11,2762.60,0x985080,['조각보','미림','작은 천 조각을 모아 손바닥만 한 보자기를 만들어요.',
    ['봄빛 조각보','연두와 분홍 천을 나란히 이었어요.'],['남빛 조각보','파란 비단 사이에 하얀 별을 수놓았어요.']]],
  [10017.29,2756.31,0x94443c,['찹쌀떡','찬미','천천히 베어 물면 딸기가 한 알 통째로 보여요.',
    ['딸기 찹쌀떡','하얀 찹쌀 위로 새콤한 과즙이 번져요.'],['쑥 찹쌀떡','고소한 콩가루를 한 번 더 묻혔어요.']]],
  [10427.86,2696.62,0x26546a,['꼬치 어묵','정재','어묵이 국물을 머금었어요. 어떤 꼬치를 드릴까요?',
    ['접은 어묵','종이처럼 접힌 어묵을 한 장씩 풀어 먹었어요.'],['가래떡 꼬치','길쭉한 가래떡에 달콤한 간장을 발랐어요.']]]
];
export function cartGoods(x,z,n){
  if(n%4!==1||x<9975||x>10429||z<2695||z>2764)return;
  const i=specials.findIndex(([a,b])=>Math.hypot(x-a,z-b)<.07);
  if(i>=0)return {i,kind:46+i,color:specials[i][2],dialog:specials[i][3]}
}

// These three stalls have fixed pitches on the north pavement. Keep tour
// pins independent of the streamed models and of other flower carts.
export const snackStamp='퇴계로 노점 · 조각보에 담은 간식';
export const cartPins=specials.map(([x,z,,[title,who]],i)=>({
  x,z,title,range:3.41,maxGap:4.2,
  story:who+'와 '+['비단 조각을 이은 보자기 고르기','딸기와 쑥 찹쌀떡 맛보기','어묵과 가래떡 꼬치 들고 사진 찍기'][i]
}));
export function cartRecord(collection){
  const missing=specials.filter(([,,,dialog])=>!dialog.slice(3).some(([item])=>collection.includes(item)));
  return {stamp:snackStamp,total:specials.length,count:specials.length-missing.length,next:missing[0]?.[3][0]}
}

// Street sampling pairs two of the carts with furniture on the opposite
// curb. Leave room for the portrait lens without moving either stall.
export function cartSight(x,z){
  return z>2760&&z<2770&&x>9975&&x<10020&&
    (Math.hypot(x-9976.56,z-2768.46)<.08||Math.hypot(x-10018.15,z-2762.13)<.08)
}
