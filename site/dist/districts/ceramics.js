// Endpoints on the outer rings of buildings from the OSM pack. All shops,
// makers and the open-air show are fictional. +v points out of each shop.
function facade(key,title,kind,wall,entrance,depth=15.79){
  const [,x,z,a,b]=wall,angle=Math.atan2(z-b,a-x),c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,v)=>[(x+a)/2+u*c+v*s,(z+b)/2-u*s+v*c];
  return {key,title,kind,wall,angle,c,s,at,entrance,door:at(0,1.62),spawn:[...at(-2.58,depth),angle-.381,-.136]}
}
export const wheel=facade('moonjar','북촌 달항아리 공방',32,[12131500,7527.1,931.4,7527,956.6],'도자기 공방에 들어가기',5.18);
export const teahouse=facade('petaltea','익선 달꽃다실',33,[13312900,7887.4,1711.8,7870.7,1714.6],'다실에 들어가기',4.28);
const wall=facade('porcelain','안국 달빛 전시',null,[410900,7739,1285.8,7777.9,1284.8]);
export const exhibition={...wall,name:wall.title,view:'달 아래 나의 도자기',button:'도자기 옆에서 찍기',radius:8.32,
  spot:wall.at(0,15.79),depth:3.49,target:wall.at(0,3.25),pitch:-.153};
const start=d=>[d.key,d.title,...d.spawn];
export const northStarts=[['pottery','도자기 산책 · 북촌 → 안국 → 익선동'],start(wheel),[wall.key,wall.title,...exhibition.spot,wall.angle,exhibition.pitch]];
export const teaStart=start(teahouse);
export function potteryClear(x,z){
  if(x<7510||x>7900||z<928||z>1722)return false;
  return Math.abs(x-wheel.door[0])<9&&Math.abs(z-wheel.door[1])<9||
    Math.abs(x-teahouse.door[0])<7&&Math.abs(z-teahouse.door[1])<6||
    Math.abs(x-7758)<10&&z>1284&&z<1308
}
export const forms=['달항아리','매병','꽃병'];
export const patterns=['매화','비단잉어','산수'];
export const glazes=[
  ['백자','#fff8e5','#103b7a','#3982aa','#dd4a5b'],
  ['청자','#83d7bc','#153d4b','#1f7e77','#fff1c1'],
  ['연분홍','#ffc1be','#652844','#ae5366','#fff2dc'],
  ['쪽빛','#1a3971','#ffce73','#5ea7bf','#fff6cf']
];
// Integer encoding keeps a handmade silhouette portable between the wheel,
// outdoor sculpture and tea tray, without storing textures in localStorage.
export const validPot=n=>Number.isInteger(n)&&n>=0&&n<3*3*4*21;
export const potId=(shape,art,tone,curve)=>((shape*3+art)*4+tone)*21+curve;
export function clay(n){
  if(!validPot(n))n=10;
  const shape=Math.floor(n/252),art=Math.floor(n/84)%3,tone=Math.floor(n/21)%4;
  return {shape,art,tone,curve:n%21,title:glazes[tone][0]+' '+patterns[art]+' '+forms[shape]}
}
export function pots(diary){
  return Array.isArray(diary.pottery)?diary.pottery.filter(validPot).slice(-12):[]
}

const samples=[10,potId(1,1,1,10),potId(2,2,3,10)];
export function galleryPots(diary){
  const mine=pots(diary);
  return mine.length?mine:samples
}
export function galleryId(diary){
  const mine=galleryPots(diary);
  return mine.includes(diary.displayPot)?diary.displayPot:mine.at(-1)
}

export const craftStops=[wheel.title,exhibition.title,teahouse.title];
export function inGallery(x,z){
  if(x<7749||x>7768||z<1283||z>1294)return false;
  const {target,c,s}=exhibition,dx=x-target[0],dz=z-target[1],u=dx*c-dz*s,v=dx*s+dz*c;
  return u*u+v*v<3.49**2||Math.abs(u)<7.934&&v> -3.38&&v< -1.376
}
// Shop sections on quiet or repeated facades, keyed to the measured wall
// origin. Edges shared by two streamed cells still get just one display.
export const fronts=[
  [12735200,7495.6,914.4,['북촌 가죽점','구름 다락']],
  [12719800,7607.2,1001.8,['뜰안 가방','손수건 공방','빨간 열매']],
  [12720100,7635,985.2,['해질녘 필름','은빛 책방']],
  [14517600,7673.2,1010.8,['계동 전통차','꽃비 우산']],
  [10294000,7661.2,1084.8,['동그라미 바느질']],
  [12708400,7659,1288.6,['시월의 편지','마루 옻칠']],
  [13321900,7926.4,1690.7,['수표길 오르골']],
  [13312900,7862.3,1711.2,['익선 모자','자개함','당근 과자','기와집 차방','반달 약과','아침꽃 한복']],
  [14482700,7871.3,1782.6,['새봄 우편','수묵 자수']],
  [12131500,7527.1,931.4,['은실 자수','한옥 우체국',wheel,'마음 책장','소반 가게']],
  [13312900,7887.4,1711.8,['꽃등 공예',teahouse,'장독 반찬']],
  [410900,7739,1285.8,['단풍 공책','매화 마당',exhibition,'비단 주머니','종이와 붓']],
  [12704100,7595.8,1005.6,['골목 화방','나무 수저','산딸기 떡집']],
  [12676400,7667.1,1086.1,['계동 그림집','모시 옷장']],
  [10293900,7656.6,1110.4,['산길 다원','아침 방앗간']],
  [11928600,7672,1201.4,'배꽃 차방|산수화 교실|기와 우체국|다섯 잎새|달빛 재봉실|돌담 떡방|계동 서가|한글 인쇄|쪽빛 그릇|골목 사탕|은비녀|천연 염색|가죽 필갑'.split('|')],
  [1481400,7882.4,1477,['머루 다방','산새 화방','매듭 교실','새벽 창가','유리 정원']],
  [13310300,7875.9,1587.1,['나무 단추','보자기 선물','한낮 차방','하늘 서가','나전 가게']],
  [13312800,7863.4,1751,['모란 부채','노을 쓰개','익선동 사진','뒷골목 책상','선비 붓집','담장 다과']]
];
