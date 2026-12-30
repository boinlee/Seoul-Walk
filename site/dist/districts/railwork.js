// Frontage centres measured on the south side of Achasan-ro. Each door
// has a place on the walking map, independent of streamed render cells.
export const craftStamp='뚝섬 고가길 · 세 가게의 하루';
export const railWork=[
  [15516400,13255.2,4869,2.80765,'frogradio','두꺼비 전파사',6,'진우',
   '첫차가 지나가면 두꺼비 눈에 불이 들어와요. 손바닥만 한 라디오도 같은 모양으로 만들었죠. 다이얼은 어떤 색이 좋을까요?',
   ['청록 두꺼비 라디오','초록 눈 사이로 주파수 바늘이 지나가요. 주머니에 쏙 들어갈 거예요.'],
   ['귤빛 두꺼비 라디오','귤빛 손잡이를 돌리면 오래된 골목의 저녁이 떠올라요.']],
  [15515300,13381.4,4914.35,2.77826,'railflorist','기찻길 꽃집',9,'해나',
   '전철에서 내려다봐도 꽃집인 줄 알 수 있게 커다란 꽃을 달았어요. 오늘은 어떤 꽃을 들고 걸어 볼까요?',
   ['노란 달맞이꽃 다발','해가 질 때 꽃잎이 하나씩 펼쳐져요. 돌아가는 길에 한 번 더 들여다봐요.'],
   ['분홍 코스모스 다발','얇은 꽃잎 사이로 빛이 잘 들어요. 역광으로 찍으면 예뻐요.']],
  [4965400,13604.65,4989.08333,2.76551,'alleytape','골목 녹음실',11,'은재',
   '이 동네의 소리를 테이프에 담아 두고 있어요. 오늘 다녀간 기념으로 빈 테이프에 붙일 표지를 골라 봐요.',
   ['첫차 카세트','아직 불이 켜진 전파사와 첫차의 창문을 같은 색으로 칠했어요.'],
   ['노을 카세트','다홍색 하늘에 전깃줄 두 줄을 그었어요. 골목 끝에서 올려다본 풍경이죠.']]
].map(([id,x,z,angle,key,title,skin,who,intro,a,b],craft)=>{
  const c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const door=at(.26,1.35);
  return {id,x,z,angle,at,key,title,craft,kind:184+craft,door,goods:{skin,dialog:[title,who,intro,a,b]},
    start:[key,title,...at(-.51,4.25),angle+.14,-.125],
    pin:{title,x:door[0],z:door[1],range:3.12,maxGap:12,story:who+'와 기념사진을 찍고 앨범에서 고가길 세 컷 만들기'}}
});
export const workByTitle=new Map(railWork.map(q=>[q.title,q]));
export function workClear(x,z){
  if(x<13242||x>13619||z<4852||z>5000)return false;
  return railWork.some(q=>{
    const dx=x-q.x,dz=z-q.z,c=Math.cos(q.angle),s=Math.sin(q.angle),depth=dx*s+dz*c;
    return depth>0&&depth<12.38&&Math.abs(dx*c-dz*s)<5.17
  })
}
export function workRecord(collection){
  const missing=railWork.filter(q=>!q.goods.dialog.slice(3).some(([item])=>collection.includes(item)));
  return {stamp:craftStamp,total:railWork.length,count:railWork.length-missing.length,next:missing[0]?.title}
}
// Prefer the stable shop key. Older album entries can lack an explicit key.
export function workFrames(photos){
  const rows=railWork.map(()=>[]);
  for(const q of photos){
    const i=railWork.findIndex(shop=>q.workshop===shop.key||(!q.workshop&&q.place?.startsWith(shop.title+' · ')));
    if(i>=0)rows[i].push(q)
  }
  return rows
}
export const frameTitle='고가길 세 컷';
export const frameStops=railWork.map(q=>q.title);
export const frameRoute=id=>id==='railframes'||id==='railframesback';
export const frameStarts=[['railframes','고가길 세 컷 · 뚝섬역 → 성수'],['railframesback','고가길 세 컷 · 성수 → 뚝섬역']];
