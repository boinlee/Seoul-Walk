// The shop numbers are arc lengths on footways, measured before adding
// the rental apron. The displays, characters and shop names are fictional.
import {inletRows} from './inletshops-data.js';

const counters=[
  [0,1178,'fishtail','물비늘 유리공방',41,'유리 물고기','소담','가마가 식기를 기다리며 한강을 걸었어요. 오늘 강물은 무슨 빛이었나요?',
    ['살구빛 유리 물고기','햇빛 한 줄을 가두고 꼬리 끝에 금빛 고리를 달았어요.'],
    ['옥빛 유리 물고기','손바닥 위에서 비늘이 파란색과 초록색 사이를 헤엄쳐요.']],
  [0,1569,'waxbox','노을빛 크레용',42,'크레용','마루','창밖 풍경을 보고 매일 세 가지 색을 녹여요. 오늘은 어떤 서울을 그릴래요?',
    ['뚝섬 노을 크레용','감귤, 장미, 자주. 세 색을 포개니 건물 사이로 노을이 번졌어요.'],
    ['뚝섬 강물 크레용','연두, 옥빛, 남색으로 자전거 뒤에 길게 이어진 강물을 그렸어요.']],
  [1,1113,'moonbun','자양 달빵집',43,'토끼빵','정아','강 건너에 달이 뜰 무렵이면 빵이 다 익어요. 무슨 앙금을 넣어 드릴까요?',
    ['자양 밤 토끼빵','귀 한쪽을 떼어 먹으니 다진 밤이 가득 든 따뜻한 속이 보여요.'],
    ['자양 딸기 토끼빵','딸기 앙금이 든 토끼의 볼이 분홍색이에요. 종이봉투에서도 딸기 향이 나요.']]
];
export const inletVendors=counters.map(([zone,m,key,title,kind,...dialog])=>{
  const [a,b,theta]=inletRows.find(r=>r[6]===zone&&r[5]===m);
  const x=a/10,z=b/10,angle=theta/10000,c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  return {key,title,kind,dialog,zone,m,x,z,c,s,angle,at,door:at(-.77,1.68),spawn:at(0,5.47),
    story:dialog[1]+(kind===41?'과 함께 ':'와 함께 ')+dialog[0]+' 고르고 기념사진 찍기'}
});
export const inletStarts=inletVendors.map(t=>[t.key,t.title,...t.spawn,t.angle,-.063]);
export const spans=[
  {id:101639,x:14031.9,z:6281.1,dx:27.4,dz:-62.3,signs:['건대입구역','뚝섬 나루'],name:'영동대교 보행로',tint:0x70e2e7},
  {id:62119,x:16615.7,z:6805.6,dx:43.9,dz:69.6,signs:['자양 둔치','자양로'],name:'자양 나들목',tint:0xff9860}
].map(t=>({...t,angle:Math.atan2(-t.dx,-t.dz),len:t.dx*t.dx+t.dz*t.dz}));
export function onInlet(x,z,r=1.68){
  if(z<6206||z>6888||x<14019||x>16672)return;
  return spans.find(t=>{
    const a=x-t.x,b=z-t.z,f=Math.min(1,Math.max(0,(a*t.dx+b*t.dz)/t.len));
    return (a-f*t.dx)**2+(b-f*t.dz)**2<r*r
  })
}
export function inletSpace(x,z){
  if(onInlet(x,z,4.52))return true;
  if(x<14103||x>16604||z<5650||z>6820)return false;
  return inletVendors.some(t=>{
    const a=x-t.x,b=z-t.z;
    return Math.abs(a*t.c-b*t.s)<5.3&&Math.abs(a*t.s+b*t.c-3.4)<6.6
  })
}
const craft=['소리','산책','비밀','구름','반달','주홍','조약돌','은행잎','수풀','첫눈','초록','귤빛','보름','참새','골목','두시','하루','언덕','두루','여울'];
const trades=['화방','유리방','과자점','꽃가게','차방','그림책','우유당','빛공방'];
export function inletName(i){
  const r=inletRows[i],vendor=inletVendors.find(t=>t.m===r[5]&&t.zone===r[6]);
  const type=vendor?['waxbox','fishtail','moonbun'].indexOf(vendor.key):(i*3+Math.floor(i/8)*2)%8;
  const title=vendor?.title??craft[(Math.floor(i/8)*3+type*7)%craft.length]+' '+trades[type];
  return {title,type,vendor}
}
