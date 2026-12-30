// Packed building ID and zero-based bay along its street-facing edge.
// Measured centres and street-facing normals are checked against the packed
// building polygons. The shop names, owners and collectibles are fictional.
export const seaStamp='아차산로 · 밤바다 네 친구';
export const seaBays=[
  [8393500,0,14338.25,5274.875,2.796348,'rayprint','가오리 화랑',4,'유빈','가오리가 날개를 활짝 펴면 작은 연 같죠? 오늘은 두 가지 잉크로 찍었어요.',
    ['해질녘 가오리 판화','노을을 묻힌 날개에 작은 별도 하나 찍었어요.'],['새벽빛 가오리 판화','첫차가 지나갈 때 하늘에서 본 푸른빛이에요.']],
  [8394100,0,14449.1333,5315,2.740643,'otterbrew','수달 다방',8,'라온','고가 아래서 잠깐 쉬어 가요. 크림 위에 수달 한 마리를 띄워 드릴게요.',
    ['수달 소금라테','한 모금 마시면 소금 크림 아래로 고소한 원두 향이 올라와요.'],['수달 딸기우유','우유 밑에 가라앉은 딸기까지 잘 섞어 드세요.']],
  [8394600,2,14571.8333,5367.2667,2.733961,'jellyglow','해파리 등집',11,'소율','열차가 지나갈 때마다 해파리의 유리 다리가 찰랑여요. 어떤 빛을 담아 갈까요?',
    ['복숭아 해파리 등','손바닥 안에서 분홍빛이 피어올라요.'],['민트 해파리 등','여름밤 물속처럼 시원한 빛이에요.']],
  [1954500,0,14798.0333,5461.05,2.742819,'starbake','불가사리 과자점',6,'유호','건대입구역까지 가는 길에 드실 거예요? 바삭한 별 하나 골라 봐요.',
    ['유자 별쿠키','다섯 모서리에 설탕에 절인 유자 껍질을 얹었어요.'],['산딸기 별쿠키','가운데 산딸기 잼을 한 숟갈 올려 구웠어요.']]
].map(([building,bay,x,z,angle,key,title,skin,who,intro,a,b],sea)=>{
  const c=Math.cos(angle),s=Math.sin(angle),at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const door=at(.21,1.28),start=[key,title,...at(-.54,4.31),angle+.166,-.09];
  const pin={title,x:door[0],z:door[1],range:3.18,maxGap:10,story:who+'와 밤바다 네 친구 기념사진 찍기'};
  const caption=['작은 판화전','소금 크림','빛을 담아요','별쿠키'][sea];
  return {building,bay,x,z,angle,sea,caption,key,title,door,at,start,pin,kind:67+sea,goods:{skin,dialog:[title,who,intro,a,b]}}
});
export const seaByName=new Map(seaBays.map(b=>[b.title,b]));
export function seaClear(x,z){
  if(x<14324||x>14810||z<5261||z>5470)return false;
  return seaBays.some(b=>{
    const dx=x-b.x,dz=z-b.z,c=Math.cos(b.angle),s=Math.sin(b.angle),d=dx*s+dz*c;
    return d>0&&d<10.17&&Math.abs(dx*c-dz*s)<4.29
  })
}
export function seaRecord(collection){
  const missing=seaBays.filter(b=>!b.goods.dialog.slice(3).some(([item])=>collection.includes(item)));
  return {stamp:seaStamp,total:seaBays.length,count:seaBays.length-missing.length,next:missing[0]?.title}
}
