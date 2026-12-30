// Bay 19, south side of Seongsu station. The stop is the perpendicular
// projection onto the existing walking line, not inside the station.
const spot=[13819.19,5071.64],target=[13820.85,5067.48];
const angle=-Math.atan2(71.8,194.3),s=Math.sin(angle),c=Math.cos(angle);
export const tinyTrain={name:'성수역 작은 기차',key:'littleline',button:'모형 기차 출발시키기',
  view:'유리창 너머 작은 서울',spot,target,angle,radius:5.27,maxGap:4.5,pitch:-.104,
  at:(u,v)=>[target[0]+c*u+s*v,target[1]-s*u+c*v]};
export const littleStart=[tinyTrain.key,tinyTrain.name,...spot,angle,tinyTrain.pitch];
export const tickets=[
  ['서울숲행','꽃잎 사이로',0x3bc694,'#146966','#ffdcb1'],
  ['한강행','노을을 따라',0xff6e44,'#863b51','#ffc55b'],
  ['잠실행','별빛 아래로',0x7599ff,'#2e3565','#f892a8']
];
export const ticketNumber=v=>Number.isInteger(v)&&v>=0&&v<tickets.length?v:0;
export const trainStamp='성수역 작은 기차 · 세 장의 승차권';
export function trainSight(x,z){
  if(x<13807||x>13828||z<5063||z>5080)return false;
  const u=x-target[0],v=z-target[1],d=u*s+v*c;
  return d>0&&d<10.71&&Math.abs(u*c-v*s)<4.91
}

// South of the viaduct. Each host is inside the width of the matching
// shopfront. Keep their introductions out of the cycling lane.
export const railShops=[
  ['watchmaker',13735.3,5046.2,2.80061,52,7,'반달 시계점','솔비','기차를 기다릴 때는 어떤 시계가 좋을까요?',
    ['황동 회중시계','뚜껑을 열면 작은 기차가 초침을 따라 돌아요.'],['하늘색 손목시계','파란 가죽 줄 안쪽에 성수역을 새겼어요.']],
  ['caseshop',13776.9125,5066.1875,2.77905,53,10,'여행자 가방점','태오','가죽을 한 땀씩 꿰매서 만든 여행 가방이에요.',
    ['버찌색 여행 가방','첫 여행의 승차권을 앞주머니에 쏙 넣어요.'],['초록 차표 지갑','작은 창 사이로 오늘의 목적지가 보여요.']],
  ['threeframes',13835.85,5093.65,2.79023,54,6,'세 칸 사진관','채리','성수를 사진 세 장에 담아 봤어요. 어느 쪽이 더 마음에 들어요?',
    ['노을 세 컷','붉은 벽돌과 주황색 차창, 마지막엔 하늘만 담았어요.'],['막차 세 컷','텅 빈 승강장과 불 켜진 가게 사이로 막차가 지나가요.']]
].map(([key,x,z,angle,kind,skin,title,who,intro,first,second])=>{
  const c=Math.cos(angle),s=Math.sin(angle),at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const door=at(.12,1.233);
  const pin={title,x:door[0],z:door[1],range:3.19,maxGap:13,story:who+'의 '+title+'에서 기념품 고르기'};
  return {key,x,z,angle,at,kind,title,door,pin,goods:{skin,dialog:[title,who,intro,first,second]},
    start:[key,title,...at(-.53,4.34),angle+.166,-.09]}
});
export function shopSight(x,z){
  if(x<13725||x>13849||z<5033||z>5102)return false;
  return railShops.some(f=>{
    const dx=x-f.x,dz=z-f.z,c=Math.cos(f.angle),s=Math.sin(f.angle),d=dx*s+dz*c;
    return d>0&&d<10.36&&Math.abs(dx*c-dz*s)<4.15
  })
}
