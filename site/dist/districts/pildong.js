// © OpenStreetMap contributors. Packed building edge and both endpoints
// in the same metre grid as the original 5 → 3 walk. All shops are fiction.
const frontage=[
  [14818500,8241.4,2747.8,8240.4,2734.8,'0|p새벽 명함'],
  [15304700,8273.2,2804,8265,2799.6,'b금요일 소금빵'],
  [15305400,8282.9,2810.5,8275.6,2806,'r오후의 전축'],
  [15305500,8292.8,2816.3,8283.7,2810.2,'l반짝 전구|a열여덟 화실'],
  [15305700,8310.5,2825.7,8301,2821.3,'k초판 서점|p소리 인쇄'],
  [15650000,8315.6,2826.4,8311.4,2840.3,'c옥상 커피|m긴밤 필름'],
  [16767200,8299.9,2866.6,8302.3,2858,'f별송이 화원'],
  [16767100,8306.6,2861.5,8304.1,2872,'a여백 화랑|p하루 제본'],
  [16767300,8298.4,2873.1,8299.8,2867.5,'m모퉁이 사진'],
  [16767400,8304,2872.6,8300.5,2886.3,'p마른내 활자|1'],
  [16768000,8294.7,2881.4,8296.6,2875.2,'l진주 조명'],
  [16768200,8292.3,2889.2,8294.3,2882.4,'t한땀 수선'],
  [15644700,8352.7,2955.4,8356.6,2934.9,'r진공관 수리|2|c낮달 다실'],
  [7985700,8418.5,3078.1,8385.9,3070.5,'m여섯시 현상소|a충무로 화실|l은막 불빛|k영화 책장|p극장 포스터'],
  [7985700,8413.3,3100.3,8418.5,3078.1,'t무대 의상|r극장 음향|c배우의 커피|b시사회 과자'],
  [7985600,8420.4,3101.3,8415.4,3133.4,'k각본 서림|l세트 조명|3|t분장실 옷장|p장면 인쇄'],
  [7985900,8407.8,3140.1,8410.3,3126.7,'a밤의 화가|k골목 잡지'],
  [7985600,8415.4,3133.4,8447.8,3139.4,'a한 컷 전시|m순간 사진|r릴 수리점|b단팥 만주|f꽃다발 상점'],
  [7985600,8447.8,3139.4,8455.6,3131,'p빛과 종이|k낡은 극본'],
  [1063400,8472.6,3170.8,8451.2,3176,'c은행잎 다방|m추억 한 장|a푸른 전시실'],
  [14222400,8486.3,3171,8486.9,3186.4,'b세모 찹쌀떡|c산그늘 라테'],
  [1063400,8473,3203.2,8478.2,3177.4,'k나무 서점|4|p새잎 엽서'],
  [9182300,8481.4,3295.9,8479.8,3282.9,'a모과 그림집|p꽃종이 공방'],
  [9182300,8479.6,3305,8481.4,3295.9,'c고갯길 찻집'],
  [7728200,8501.7,3316.4,8503,3337.6,'t산책자 옷장|b밤식빵|f이끼 정원'],
  [7700200,8505.7,3342.9,8503,3348.3,'l나뭇잎 등방'],
  [7728000,8513.8,3398,8508.9,3408.7,'m풍경 사진관|p오솔길 지도'],
  [7730000,8486.4,3439.7,8487.6,3429.7,'c깊은 숲 원두'],
  [7730000,8485.2,3457.3,8486.4,3439.7,'f들풀 화원|5|b다람쥐 제과']
];
export const bookTitle='보리의 첫 배달',bookStamp=bookTitle+' · 여섯 컷 완성';
const script=[
 ['boriink','을지 잉크방','해솔',10,'p','참새 보리가 첫 편지를 배달한대요. 어떤 색 봉투에 담을까요?',
  ['귤빛 봉투','아침 햇살로 봉투를 접었다.'],['하늘색 봉투','하늘 한 조각을 접어 편지를 넣었다.']],
 ['boripost','마른내 우표점','세진',4,'a','편지에 작은 도장을 꾹! 보리가 길에서 헤매지 않게 표식을 골라 주세요.',
  ['초승달 우표','달이 뜨기 전에 닿을 수 있을까?'],['별꽃 우표','꽃잎이 알려 주는 길로 날아가자.']],
 ['boribun','모락 빵집','윤주',8,'b','보리가 빵 냄새를 맡고 내려앉았어요. 가방에 간식을 넣어 줄까요?',
  ['동그란 팥빵','빨간 팥빵 한 입에 날개가 가벼워졌다.'],['버터 식빵','빵 부스러기를 따라 골목을 빠져나왔다.']],
 ['boricine','충무 필름관','태영',7,'m','보리가 영사기 위에 앉았네요. 편지에 끼울 서울 사진을 한 장 골라 봐요.',
  ['남산 사진','저 멀리 탑이 보이면 거의 다 온 거야.'],['한강 사진','강 위로 저녁이 천천히 번졌다.']],
 ['boriflora','필동 들꽃집','수연',6,'f','편지를 받을 친구에게 꽃도 한 송이 보내면 어때요?',
  ['노란 프리지어','노란 꽃 한 송이를 가방에 꽂았다.'],['분홍 튤립','분홍 튤립을 안고 언덕을 올랐다.']],
 ['boribook','느티 만화책방','이든',9,'k','숲으로 난 창가에 친구가 기다리고 있어요. 편지의 주인공은 누구일까요?',
  ['숲속 다람쥐','“내 생일을 기억했구나!” 다람쥐가 웃었다.'],['책방 고양이','고양이는 편지 옆에 답장을 쓰기 시작했다.']]
];
export const storyShops=[],storyWalls=new Map();
for(const [id,x,z,x1,z1,names] of frontage){
  const dx=x1-x,dz=z1-z,angle=Math.atan2(-dz,dx),c=Math.cos(angle),s=Math.sin(angle);
  const list=names.split('|'),w=Math.hypot(dx,dz)/list.length;
  const bays=list.map((name,j)=>{
    const t=(j+.5)/list.length,a=x+t*dx,b=z+t*dz;
    if(name.length>1)return {trade:name[0],title:name.slice(1),x:a,z:b};
    const scene=Number(name),[key,title,who,skin,trade,intro,first,second]=script[scene];
    const at=(u,v)=>[a+u*c+v*s,b-u*s+v*c],door=at(.31,1.21);
    const pin={title,x:door[0],z:door[1],range:3.06,maxGap:14,story:bookTitle+'  ·  '+(scene+1)+'번째 장면 고르기'};
    const host={portraitRadius:scene===1?5.43:scene===2?5.76:8.1,key,scene,title,trade,angle,at,x:a,z:b,door,pin,kind:71+scene,goods:{skin,dialog:[title,who,intro,first,second]},
      start:[key,title,...at(-.62,4.06),angle+.21,-.089]};
    storyShops[scene]=host;return host
  });
  storyWalls.set([id,x,z].join(':'),{x,z,x1,z1,id,w,angle,bays})
}
export const storyStops=storyShops.map(b=>b.title);
export const storyRoute=id=>id==='pildong'||id==='pildongback';
export function storyClear(x,z){
  if(x<8220||x>8530||z<2720||z>3470)return false;
  // Keep the arc between the bookshop-side pavement and the map shop
  // open. The random lamppost here used to appear in front of the walker.
  if((z>3399&&z<3409&&x>8493&&x<8510)||(z>3322&&z<3332&&x>8491&&x<8503))return true;
  return storyShops.some(b=>{
    const a=x-b.x,d=z-b.z;if(a*a+d*d>196)return false;
    const c=Math.cos(b.angle),s=Math.sin(b.angle),v=a*s+d*c;
    return v>0&&v<11.28&&Math.abs(a*c-d*s)<4.46
  })
}
// An unvisited scene must stay blank, including in a partially restored save.
export const storyPicks=diary=>storyShops.map((_,i)=>{
  const pick=diary.bori?.[i];
  return pick===0||pick===1?pick:null
});
export const inkCount=picks=>picks.filter(n=>n!==null).length;
