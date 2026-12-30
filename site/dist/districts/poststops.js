import {bankTrail} from './jungnang-data.js';

// Along the OSM promenade, offset perpendicular to its centreline. Positive
// distance is the east side near the post office. Each shop faces the path.
function beside(m,offset){
  for(let i=18;i<bankTrail.length-1;i++){
    const [x,z]=bankTrail[i],[a,b]=bankTrail[i+1],l=Math.hypot(a-x,b-z);
    if(m>l){m-=l;continue}
    const dx=(a-x)/l,dz=(b-z)/l,side=Math.sign(offset);
    const u=x+dx*m+offset*dz,v=z+dz*m-offset*dx;
    const at=(along,out)=>[u+side*(along*dx-out*dz),v+side*(along*dz+out*dx)];
    return {x:u,z:v,side,angle:Math.atan2(-side*dz,side*dx),at}
  }
  throw RangeError('Past Ttukseom Station')
}
export const letterShops=[
  {key:'hanjistand',title:'숲길 한지점',...beside(97,5.45),skin:7,color:0x245958,
    story:'잎맥이 비치는 편지지에 어울리는 봉투 고르기',
    dialog:['한지 봉투','지안','창가에 비춰 봐요. 뽕나무 껍질을 떠서 종이를 만들 때 잎을 한 장씩 넣었어요. 어떤 봉투에 편지를 넣을까요?',
      ['은행잎 봉투','노란 부채꼴 잎이 편지를 감싸요. 조금 더 걸으면 나오는 우표 정원에서 엽서도 꾸며 보세요.'],
      ['단풍잎 봉투','붉은 잎맥이 작은 길처럼 이어져요. 구름 우표 정원까지 길을 잃지 않겠어요.']]},
  {key:'balloonbake',title:'뚝섬 여행 과자점',...beside(309,-5.75),skin:9,color:0x9c3944,
    story:'열기구 버터 쿠키와 구름 모양 마들렌 포장하기',
    dialog:['여행 과자','채림','전철이 지나갈 때마다 오븐에서 종이 울리는 것 같아요. 기차에서 먹을 과자를 골라 봐요.',
      ['열기구 버터 쿠키','주황색 줄무늬를 낸 버터 쿠키예요. 열기구 우표 옆에 두면 꼭 한 쌍 같아요.'],
      ['구름 마들렌','흰 설탕을 살짝 뿌렸어요. 한입 베어 무니 레몬 향이 코끝까지 올라와요.']]}
].map((q,i)=>({...q,kind:182+i,door:q.at(-.47,.03),halfWidth:3.88,halfHeight:i?4.12:3.58,portraitHeight:i?3.01:2.62,walker:1.08}));
export const kiosks=[beside(23,5.87),beside(180,5.4),beside(367,5.72)];
export const letterSigns=[
  {...beside(50,3.19),ahead:'구름 우표 정원 ↑',back:'숲 우체국 ↑'},
  {...beside(168,-3.9),ahead:'우표 정원 ↑',back:'한지점 ↑'},
  {...beside(285,4.53),ahead:'과자점 ↑',back:'구름 우표 정원 ↑'},
  {...beside(339,-4.28),ahead:'뚝섬역 ↑',back:'여행 과자점 ↑'}
];
export function postSpace(x,z){
  if(x<12742||x>12942||z<4398||z>4704)return false;
  return letterShops.some(m=>Math.hypot(m.x-x,m.z-z)<7.8)||
    kiosks.some(m=>Math.hypot(m.x-x,m.z-z)<5.9)||letterSigns.some(m=>Math.hypot(m.x-x,m.z-z)<2.63)
}
