import {face,wood,cream,brass,ink,strand} from './streets.js';

// A temporary outdoor book & craft fair. The lanes on opposite sides of
// the crossing face the mapped pavement, never the passing traffic.
export const fairRows=[
  [6796.015,1917.757,1.604,0,0,'시 한 수','마루','광장에 앉아서 읽기 좋은 짧은 시를 모았어요.',
    ['은행잎 시집','시집 사이에 나뭇잎 한 장이 숨어 있어요.'],['버스 창가 시집','버스가 정류장에 멈출 때마다 시가 한 줄씩 이어져요.']],
  [6796.691,1937.745,1.604,1,1,'빛살 인화소','수안','유리창에 비친 광장을 찍어 봤어요. 어떤 시간이 좋아요?',
    ['오후의 광장','유리창 너머로 길게 누운 햇살을 담았어요.'],['첫눈 내린 광장','눈발 사이로 우산이 꽃처럼 피어나요.']],
  [6797.366,1957.734,1.604,2,2,'자음 그릇','다미','흙이 마르기 전에 자음을 꾹 눌러 새겨요.',
    ['기역 찻잔','잔을 돌리면 손잡이와 글자가 겹쳐져요.'],['미음 접시','네모난 글자 안에 과자 하나가 쏙 들어가요.']],
  [6843.768,2067.234,-1.626,1,2,'청사초롱 엽서','도영','달이 뜨면 엽서 속 등불도 켜지는 것 같아요.',
    ['남빛 등 엽서','남색 한지 사이로 새어 나온 별 하나를 찾았어요.'],['주홍 등 엽서','주홍 불빛을 따라 청계천까지 가 볼까요?']],
  [6841.566,2107.174,-1.626,0,3,'낱말 서림','한결','소리 내어 읽고 싶은 단어를 한 권씩 묶었어요.',
    ['윤슬 낱말책','물 위에 잘게 부서진 햇살, 윤슬을 첫 장에 적었어요.'],['꽃잠 낱말책','꽃잠을 읽다 보니 눈이 살짝 감겨요.']],
  [6839.236,2149.981,-1.625,2,0,'옥빛 도예','진아','청계천 물빛을 담아 천천히 구운 그릇이에요.',
    ['옥빛 꽃병','들꽃 한 송이 들어갈 만큼 작은 병이에요.'],['물결 사발','가장자리의 물결을 손끝으로 따라가 보세요.']],
  [6838.477,2163.96,-1.625,0,1,'작은 사전','소율','골목마다 다르게 들리는 소리를 적어 두었어요.',
    ['새벽 골목 사전','가게 문 열리는 소리 옆에 작은 종이 그려져 있어요.'],['저녁 골목 사전','해가 지면 가게마다 불 켜지는 소리가 달라요.']]
].map(([x,z,angle,type,tint,title,name,intro,a,b],index)=>{
  const c=Math.cos(angle),s=Math.sin(angle),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  const goods={dialog:[title,name,intro,a,b]};
  return {x,z,angle,c,s,at,type,tint,title,goods,index}
});
export function fairSpace(x,z){
  if(x<6788||x>6852||z<1910||z>2172)return false;
  return fairRows.some(f=>{
    const dx=x-f.x,dz=z-f.z;
    return Math.abs(dx*f.c-dz*f.s)<5.75&&Math.abs(dx*f.s+dz*f.c)<5.04
  })
}
export function fairExit(x,z){
  if(fairSpace(x,z))for(const f of fairRows){
    const a=Math.abs(f.c),b=Math.abs(f.s);
    if(Math.abs(x-f.x)<2.435*a+1.27*b+.19&&Math.abs(z-f.z)<2.435*b+1.27*a+.19)return f.at(0,3.61)
  }
  return [x,z]
}
export function letterRoof(p,q){
  const tone=['#215854','#9f4243','#344c77','#98512b'][q.tint];
  const label=q.title.replace(/ /g,''),step=Math.min(.901,4.122/label.length);
  for(let i=0;i<label.length;i++){
    const u=(i-(label.length-1)/2)*step,y=3.952+.093*Math.cos(i*1.81);
    p.box(u,3.488,0,.097,.52,.091,wood);
    p.box(u,y,0,step*.88,.813,.7,brass);
    for(const d of [-1,1])p.sign(label[i],u,y,d*.357,step*.828,.771,i%2?tone:'#ffebbc',i%2?'#ffedc5':tone,true,d<0?Math.PI:0);
    p.ball(u,y+.459,0,.068,.083,.068,0xffd17d,true)
  }
  for(let j=-4;j<=4;j++)for(const d of [-1,1]){
    const u=j*.594;
    p.box(u,2.954,d*.729,.087,.112,1.657,cream,0,.38*d);
    p.box(u,2.566,d*1.547,.125,.147,.024,brass,0,0,Math.PI/4)
  }
}
export function fairLines(k,owns){
  for(const [a,b] of [[0,1],[1,2],[5,6]]){
    const A=fairRows[a],B=fairRows[b];
    if(!owns(A.x,A.z))continue;
    const start=[A.x,4.056,A.z],end=[B.x,4.056,B.z];
    strand(k,start,end,.926,23,[0xffd467,0xffa580,0x8ff8ec,0xffeeca],.086);
    for(let i=0;i<7;i++){
      const t=.203+i*.099,y=4.056-3.704*t*(1-t);
      const p=face(k,A.x+(B.x-A.x)*t,A.z+(B.z-A.z)*t,A.angle);
      p.rod([0,y,0],[0,y-.34,0],.017,ink);
      p.box(0,y-.538,0,.463,.567,.027,wood);
      for(const d of [-1,1])p.sign(['가나다라마바사','아자차카타파하','세종대로책잔치'][a===5?2:a][i],0,y-.538,d*.018,.451,.55,i%2?'#226860':'#ae483a','#fff3cf',true,d<0?Math.PI:0)
    }
  }
}
// Specialise three existing carts without changing their footprints.
const wagons=[
  [6836.85,2093.25,2,0x39705f,9,['나무 활자','이든','손바닥만 한 나무 조각에 글자를 새겨요.',['복 나무 활자','나뭇결 사이로 복이 가득해요.'],['꿈 나무 활자','눈을 감으면 꿈의 모양이 떠오를지도 몰라요.']]],
  [6835.42,2118.32,3,0x405087,6,['먹과 붓','재이','첫 획을 긋기 좋은 붓을 골라 보세요.',['대나무 붓','가벼워서 작은 글씨를 쓸 때 좋아요.'],['매화 붓','손잡이 끝에 조그만 꽃이 피었어요.']]],
  [6845.07,2254.59,3,0xad4149,3,['모란등','해린','꽃잎 사이로 새어 나오는 불빛을 따라가면 달빛배가 보여요.',['연분홍 모란등','연분홍 꽃등이 손바닥 안에서 피어나요.'],['금빛 모란등','황금빛 등불 아래로 그림자가 길어져요.']]]
];
export function wordCart(x,z,n){
  if(x<6834||x>6846||z<2091||z>2256)return;
  const i=wagons.findIndex(([a,b,v])=>v===n%4&&Math.hypot(x-a,z-b)<.06);
  if(i<0)return;
  const [,,,color,skin,dialog]=wagons[i];return {word:i,kind:49+i,color,skin,dialog}
}
export function displayLetters(p,i){
  for(const side of [-1,1]){
    const u=side*.894;
    if(i===0){
      for(let j=-1;j<=1;j++)for(let l=0;l<2;l++){
        const v=u+j*.316,y=1.261+.32*l;
        p.box(v,y,0,.304,.301,.726,wood);
        for(const d of [-1,1])p.sign(['가나다라복꿈','산들바람하늘'][side>0?1:0][j+1+l*3],v,y,d*.369,.29,.294,'#edb371','#502734',true,d<0?Math.PI:0)
      }
    }else if(i===1){
      for(const d of [-1,1]){
        p.cyl(u,1.288,d*.281,.22,.355,0xb0d6ca);
        for(let j=-2;j<=2;j++){
          const x=u+j*.113,y=1.881+.105*Math.cos(j*7+d);
          p.rod([u+j*.043,1.43,d*.281],[x,y,d*.281],.029,brass);
          p.cyl(x,y+.079,d*.281,.061,.171,ink,.008)
        }
      }
    }else{
      for(const d of [-1,1]){
        for(let j=0;j<8;j++)p.ball(u+.156*Math.cos(j*.785),1.342,d*.293+.156*Math.sin(j*.785),.099,.185,.099,d>0?0xff7c85:0xffac44,true);
        p.ball(u,1.472,d*.293,.116,.133,.116,0xffefac,true)
      }
    }
  }
}

export const bookStops=[
  [0,'poemstand','마루의 시집에서 마음에 드는 계절 찾기',['은행잎','창가']],
  [2,'vowelcup','다미의 자음 그릇에 숨은 글자 고르기',['기억','마음']],
  [4,'wordshop','한결의 낱말책에서 한 단어 가져가기',['윤슬','꽃잠']]
].map(([i,key,story,words])=>{
  const shop=fairRows[i];
  const start=[key,shop.title,...shop.at(-.46,3.955),shop.angle+.237,-.105];
  const pin={title:shop.title,x:shop.x,z:shop.z,range:3.36,maxGap:11,story};
  words.forEach((word,j)=>{
    shop.goods.dialog[j+3][1]+=' 해치 책마당에서 ‘'+word+'’을 골라 보세요.'
  });
  return {shop,start,pin,words}
});
export function foundWords(collection){
  return bookStops.flatMap(({shop,words})=>words.filter((_,i)=>collection.includes(shop.goods.dialog[i+3][0])))
}

// The two souvenirs in the conversation sit on either side of the seller.
// Model both faces of the counter so a walker arriving from behind sees them.
export function bookCounter(p,shop){
  for(const d of [-1,1]){
    const item=shop.goods.dialog[d===-1?3:4][0];
    const x=d*1.45,teal=0x4eb8b1,ivory=0xffedcf,red=0xd85742;
    p.box(x,.666,1.337,1.36,.448,.054,brass);
    p.sign(item,x,.666,1.37,1.309,.401,'#ffebc4','#743831',true);
    if(shop.type===0){
      const cover=d===1?(shop.index?0xa14055:0x315374):shop.index?0x14686e:0xd28829;
      for(let i=0;i<4;i++){
        const y=1.136+.11*i,u=d*(.725+i%2*.044);
        p.box(u,y,.941,.514,.106,.445,i%2?red:teal);
        p.box(u,y,1.169,.458,.063,.012,ivory)
      }
      p.box(x,1.506,.945,.706,.843,.151,cover,0,-.1);
      p.box(x,1.506,1.036,.623,.736,.032,brass);
      const title=item.split(' ')[0];
      p.sign(title,x,1.584,1.059,.569,.493,d===1?'#8e445b':'#205e6d','#ffe5a1',true);
      p.box(x,1.235,1.059,.331,.021,.012,ivory);
      p.box(x-.305,1.499,1.065,.036,.779,.018,ivory)
    }else if(shop.type===2){
      if(shop.index===2){
        if(d<0){
          p.cyl(x,1.37,.881,.251,.578,ivory,.338);
          for(let i=0;i<8;i++){
            const t=i*Math.PI/8-Math.PI/2;
            p.rod([x+.276+.199*Math.cos(t),1.39+.185*Math.sin(t),.908],
              [x+.276+.199*Math.cos(t+.393),1.39+.185*Math.sin(t+.393),.908],.041,ivory)
          }
          p.cyl(x,1.668,.881,.34,.039,teal);
          p.cyl(x,1.691,.881,.309,.015,wood)
        }else{
          p.ball(x,1.48,.921,.393,.394,.068,teal);
          p.ball(x,1.48,.956,.343,.344,.063,ivory)
        }
        p.sign(d===1?'ㅁ':'ㄱ',x,1.439,d===1?1.027:1.208,.394,.37,'#ffedcf','#155770',true);
        for(let i=0;i<3;i++)p.cyl(.694*d,1.153+i*.118,.973,.126,.129,i%2?ivory:teal,.195)
      }else{
        if(d<0){
          p.ball(x,1.365,.933,.286,.311,.286,teal);
          p.cyl(x,1.687,.933,.144,.262,teal,.095);
          p.cyl(x,1.835,.933,.143,.053,brass);
          for(const q of [-1,0,1]){
            const end=[x+.224*q,2.158-.119*Math.abs(q),.974];
            p.rod([x,1.817,.933],end,.018,0x386b54);p.ball(...end,.098,.088,.088,q?red:ivory)
          }
        }else for(let i=0;i<3;i++){
          p.cyl(x,1.243+.141*i,.888,.142,.303,i%2?teal:ivory,.345);
          p.cyl(x,1.392+.141*i,.888,.351,.044,teal)
        }
      }
    }else{
      const bg=shop.index===1?(d>0?0x507095:0xe07656):d<0?0x254568:0xb44631;
      p.box(x,1.51,.936,.857,.866,.097,brass);
      p.box(x,1.51,1.002,.811,.818,.048,ivory);
      p.box(x,1.554,1.037,.725,.632,.032,bg);
      if(shop.index===1){
        p.ball(x+.153,1.68,1.064,.111,.111,.019,0xffe392,true);
        for(let j=-2;j<=2;j++)p.box(x+j*.137,1.35,1.071,.122,.139+.201*Math.cos(j*3.52)**2,.025,j%2?0x23395c:0x49537b);
        if(d>0)for(let i=0;i<9;i++)p.ball(x+.301*Math.sin(5*i),1.59+.24*Math.cos(i*4),1.096,.022,.022,.011,cream,true)
      }else{
        p.box(x,1.578,1.075,.286,.338,.022,d>0?0xff9b6a:0x7cc6f1,0,0,0,true);
        for(const j of [-1,1])p.box(x,1.578+j*.173,1.094,.32,.051,.017,ink);
        p.box(x,1.371,1.109,.039,.107,.019,brass);
        p.ball(x,1.584,1.111,.073,.077,.013,cream,true)
      }
    }
  }
}

// Keep the trees along the rest of Sejong-daero. Only lower the planting in
// the sweep of the portrait lens, including the ends of the camera orbit.
export function fairSight(x,z){
  if(x<6826||x>6848||z<2058||z>2159)return false;
  return [fairRows[3],fairRows[5]].some(f=>{
    const dx=x-f.x,dz=z-f.z,v=dx*f.s+dz*f.c;
    return v>1&&v<10.62&&Math.abs(dx*f.c-dz*f.s)<6.74
  })
}
