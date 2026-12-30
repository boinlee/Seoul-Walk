// Front-edge coordinates are in the game's fitted market rows. Several
// opposite shops have the same walking distance, so use both coordinates.
import {marketRows} from './yongsan-data.js';
export const shopBooks=[
  ['후암동 언덕 수첩','후암동 책방길'],['효창 골목 수첩','효창 골목길'],['원효로 전자 수첩','용산 전자길'],['강변 소풍 수첩','여의도 나들길']
];
const stores=[
 [74628,48838,'stitchcloud','구름실 뜨개방','yarn','뜨개','한결',8,
  '남산에서 내려오는 길에 보인 색으로 실을 감았어요.',
  ['단풍색 털실','노을빛과 단풍빛을 한 올씩 꼬았어요.'],['이끼색 털실','나무 그늘에 번진 초록을 모았어요.']],
 [69895,47609,'hillbook','두텁길 서가','book','책방','초희',6,
  '산책할 때 가볍게 들고 다니는 손바닥 크기 책이에요.',
  ['언덕의 시집','첫 장에 남산으로 가는 돌계단 그림을 끼웠어요.'],['계단 그림책','한 장을 넘길 때마다 한 계단씩 올라가요.']],
 [65436,48883,'sowolfruit','소월 과일집','grocery','과일','규림',7,
  '기차를 타러 가는 손님들이 하나씩 챙기는 간식이에요.',
  ['새벽 사과','껍질에 이른 햇살이 반짝거려요.'],['초록 풋사과','한 입 깨물면 새콤한 향이 퍼져요.']],
 [60104,54634,'hyochangflower','효창 한 송이','flower','꽃집','여진',4,
  '다음 길모퉁이에서 누구를 만나면 이 꽃을 건네 볼래요?',
  ['산호색 꽃다발','붉은 꽃 아래 은빛 잎을 받쳤어요.'],['제비꽃 다발','작은 보라색 꽃을 하얀 종이로 감쌌어요.']],
 [55914,57451,'baekbeomprint','나무판 그림방','print','판화','은오',11,
  '나무판에 새긴 용산 풍경이에요. 어떤 시간을 찍어 드릴까요?',
  ['효창 아침 판화','나무 사이로 빛이 비치는 아침이에요.'],['효창 저녁 판화','가게마다 불이 들어오는 저녁이에요.']],
 [53335,60551,'pixelbox','은하 오락실','game','오락실','윤슬',9,
  '동전 두 개로 놀던 시절, 한 손에 들어오는 게임기가 꿈이었어요.',
  ['살구색 게임기','작은 화면에 별을 모으는 고양이가 나타나요.'],['민트색 게임기','네모난 화면에 한강 물결이 출렁여요.']],
 [51034,62298,'waveband','초저녁 전파사','radio','전파사','태림',10,
  '주파수 눈금을 돌리면 골목에서만 들리는 소리가 있어요.',
  ['주홍 라디오','안테나 옆에 작은 별 스티커를 붙였어요.'],['바다색 라디오','다이얼에 저녁 하늘색을 칠했어요.']],
 [48852,62706,'bitfilm','한강 필름실','camera','필름','시후',5,
  '렌즈에 비친 다리를 거꾸로 보면 물 위에 뜬 무지개 같아요.',
  ['레몬색 사진기','처음 찍을 풍경은 어떤 색인가요?'],['자두색 사진기','노을이 진 뒤에도 선명하게 찍혀요.']],
 [46128,64368,'finlamp','물고기 전구사','light','전구','해나',2,
  '다리 위를 헤엄치는 비단잉어를 보고 만든 작은 등이에요.',
  ['살구 잉어등','용산 쪽 잉어가 물 위로 뛰어오를 때의 색이에요.'],['파랑 잉어등','여의도 쪽 잉어의 꼬리 끝에서 따온 색이에요.']]
];
export const hillShops=stores.map(([a,b,key,title,item,blade,who,skin,intro,first,second],i)=>{
  const index=marketRows.findIndex(([x,z])=>x===a&&z===b);
  const [,,r,w,,m]=marketRows[index],x=a/10,z=b/10,angle=r/10000,c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c],door=at(.11,1.382);
  const book=i<3?0:i<5?1:2;
  return {key,title,item,angle,x,z,at,door,book,index,m,w:w/10,kind:55+i,
    start:[key,title,...at(-.43,4.37),angle+.122,-.094],
    pin:{title,x:door[0],z:door[1],maxGap:7.1,range:3.114,story:who+'의 '+title+' · '+first[0]+' 또는 '+second[0]},
    goods:{skin,dialog:[title,who,intro,first,second]},
    stock:{yongsan:true,name:title,item,n:({book:4,flower:8,print:10})[item],blade,caption:blade+'\n'+who,seed:i+2}}
});
export const supply=new Map(hillShops.map(v=>[v.index,v]));
// Freeze the locations of three existing carts along the mapped riverside
// walk. The original footprints stay put when a different tile loads first.
export const riverStands=[
  ['lemonfloat',3310.0188,7371.5904,5.48072,2,'달빛 과일청','은결',8,'soda','다리까지 다녀오셨죠? 시원한 한 잔 드릴게요.',
   ['자몽 에이드','자몽 한 조각에 해 질 무렵 한강을 담았어요.'],['청포도 에이드','얼음 사이로 청포도 알이 동동 떠요.']],
  ['carpcake',3112.0556,7089.5884,2.27101,0,'한강 붕어빵','호진',7,'pastry','잉어 등을 보고 오셨나요? 여기는 꼬리까지 바삭한 붕어빵이에요.',
   ['단팥 한 마리','첫입에 달콤한 팥이 가득해요.'],['밤크림 한 마리','따끈한 밤크림을 꼬리까지 채웠어요.']],
  ['breezevase',3057.5939,6931.1727,5.60299,1,'여의도 꽃바람','다빈',5,'flower','자전거 바구니에 꽂기 좋은 작은 꽃다발이에요.',
   ['노을 장미','강바람에 꽃잎이 날리지 않게 묶었어요.'],['새벽 라일락','강을 건너와도 향기가 남아 있어요.']]
].map(([key,x,z,angle,cart,title,who,skin,item,intro,a,b],i)=>{
  const c=Math.cos(angle),s=Math.sin(angle),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c],door=at(.18,1.756);
  return {key,x,z,angle,cart,title,item,at,door,kind:64+i,book:3,goods:{skin,dialog:[title,who,intro,a,b]},
    start:[key,title,...at(-.29,4.01),angle+.108,-.09],
    pin:{title,x:door[0],z:door[1],range:3.19,maxGap:5.5,story:who+'의 '+title+'에 들러 소풍 수첩 채우기'}}
});
export const allShops=[...hillShops,...riverStands];
export function shopRecord(book,collection){
  const rows=allShops.filter(v=>v.book===book);
  const missing=rows.filter(v=>!v.goods.dialog.slice(3).some(([s])=>collection.includes(s)));
  return {total:rows.length,count:rows.length-missing.length,next:missing[0]?.title,stamp:shopBooks[book][0]+' 도장'}
}
export function shopClear(x,z){
  if(x>3045&&x<3324&&z>6917&&z<7385)return riverStands.some(v=>{
    const a=x-v.x,b=z-v.z,c=Math.cos(v.angle),s=Math.sin(v.angle),d=a*s+b*c;
    return d> -2.24&&d<9.65&&Math.abs(a*c-b*s)<4.8
  });
  if(x<4596||x>7476||z<4747||z>6449)return false;
  for(const q of hillShops){
    const a=x-q.x,b=z-q.z;if(a*a+b*b>132)continue;
    const s=Math.sin(q.angle),c=Math.cos(q.angle),v=a*s+b*c;
    if(v>0&&v<9.22&&Math.abs(a*c-b*s)<4.35)return true
  }
  return false
}
